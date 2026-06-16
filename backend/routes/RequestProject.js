const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const RequestProject = require('../models/RequestProject');
const User = require('../models/User');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (path.extname(file.originalname) !== '.zip') {
            return cb(new Error('Only .zip files allowed'));
        }
        cb(null, true);
    }
});

// Employee sends to HR or Manager
router.post('/create', protect, authorizeRoles('Employee'), upload.single('file'), async (req, res) => {
    try {
        const { title, description, sendTo } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a .zip file' });
        }

        const receiver = await User.findById(sendTo);
        if (!receiver || !['HR', 'Manager'].includes(receiver.Role)) {
            return res.status(400).json({ message: 'Employee can only send to HR or Manager' });
        }

        const project = await RequestProject.create({
            employee: req.user._id,
            sentFrom: req.user._id,
            title,
            description,
            file: req.file.path,
            sendTo,
            status: 'pending'
        });

        res.status(201).json({ message: 'Project sent successfully', project });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Manager sends to HR, CEO, Manager or Employee
router.post('/forward', protect, authorizeRoles('Manager'), upload.single('file'), async (req, res) => {
    try {
        const { title, description, sendTo, comment } = req.body;

        const receiver = await User.findById(sendTo);
        if (!receiver || !['HR', 'CEO', 'Manager', 'Employee'].includes(receiver.Role)) {
            return res.status(400).json({ message: 'Invalid recipient' });
        }

        const project = await RequestProject.create({
            employee: req.user._id,
            sentFrom: req.user._id,
            title,
            description,
            file: req.file?.path || '',
            sendTo,
            comment,
            status: 'pending'
        });

        res.status(201).json({ message: 'Project forwarded successfully', project });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// HR sends to Employee or Manager
router.post('/hr-forward', protect, authorizeRoles('HR'), upload.single('file'), async (req, res) => {
    try {
        const { title, description, sendTo, comment } = req.body;

        const receiver = await User.findById(sendTo);
        if (!receiver || !['Employee', 'Manager'].includes(receiver.Role)) {
            return res.status(400).json({ message: 'HR can only send to Employee or Manager' });
        }

        const project = await RequestProject.create({
            employee: req.user._id,
            sentFrom: req.user._id,
            title,
            description,
            file: req.file?.path || '',
            sendTo,
            comment,
            status: 'pending'
        });

        res.status(201).json({ message: 'Project sent successfully', project });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET INBOX
router.get('/inbox', protect, async (req, res) => {
    try {
        const projects = await RequestProject.find({ sendTo: req.user._id })
            .populate('sentFrom', 'Name Role EmployeeID ManagerID HRID')
            .populate('employee', 'Name Role EmployeeID')
            .sort({ createdAt: -1 });

        res.json(projects);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET MY SENT
router.get('/my', protect, async (req, res) => {
    try {
        const projects = await RequestProject.find({ sentFrom: req.user._id })
            .populate('sendTo', 'Name Role EmployeeID ManagerID HRID')
            .sort({ createdAt: -1 });

        res.json(projects);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE STATUS
router.put('/update/:id', protect, authorizeRoles('HR', 'Manager', 'CEO'), async (req, res) => {
    try {
        const { status, comment } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const project = await RequestProject.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.status !== 'pending') {
            return res.status(400).json({ message: 'Project already processed' });
        }

        project.status = status;
        project.comment = comment || '';
        project.approvedBy = req.user._id;
        await project.save();

        res.json({ message: `Project ${status}`, project });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;