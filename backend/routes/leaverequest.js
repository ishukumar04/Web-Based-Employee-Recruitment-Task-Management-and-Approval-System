const express = require("express");
const router = express.Router();
const RequestLeave = require("../models/RequestLeave");
const protect = require('../middleware/authMiddleware');
const checkRole = require('../utils/checkRole');

router.post("/create", protect, async (req, res) => {
    if (!checkRole(req.user, 'Employee', 'Manager', 'HR', 'CEO')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const { reason, fromDate, toDate, sendTo } = req.body;

        const leaveRequest = await RequestLeave.create({
            employee: req.user._id,
            reason,
            fromDate,
            toDate,
            sendTo,
            status: 'pending'
        });

        res.status(201).json({
            message: 'Leave request created successfully',
            leaveRequest
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/all', protect, async (req, res) => {
    if (!checkRole(req.user, 'HR', 'Manager', 'CEO')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const requests = await RequestLeave.find({ sendTo: req.user._id })
            .populate('employee', 'Name Role EmployeeID ManagerID HRID')
            .populate('sendTo', 'Name Role')
            .populate('approvedBy', 'Name Role')
            .sort({ createdAt: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/my', protect, async (req, res) => {
    try {
        const requests = await RequestLeave.find({ employee: req.user._id })
            .populate('sendTo', 'Name Role')
            .sort({ createdAt: -1 });

        res.json(requests);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/update/:id', protect, async (req, res) => {
    if (!checkRole(req.user, 'HR', 'Manager')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const request = await RequestLeave.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Request already processed' });
        }

        request.status = status;
        request.approvedBy = req.user._id;
        await request.save();

        res.json({ message: `Leave request ${status}`, request });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;