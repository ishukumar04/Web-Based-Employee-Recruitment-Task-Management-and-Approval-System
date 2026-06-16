const express = require('express');
const router = express.Router();
const User = require('../models/User');
const RequestLeave = require('../models/RequestLeave');
const RequestProject = require('../models/RequestProject');
const Announcement = require('../models/Announcement');
const protect = require('../middleware/authMiddleware');
const checkRole = require('../utils/checkRole');

// ======================================
// VIEW ALL USERS
// ======================================
router.get('/users', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const users = await User.find()
            .select('-Password')
            .sort({ createdAt: -1 });

        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// UPDATE USER
// ======================================
router.put('/users/:id', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const {
            Name, Email, Role,
            EmployeeID, HRID, ManagerID, CEOID,
            DOB, Salary, Address
        } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                Name, Email, Role,
                EmployeeID, HRID, ManagerID, CEOID,
                DOB, Salary, Address
            },
            { new: true }
        ).select('-Password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User updated', user });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// DELETE USER
// ======================================
router.delete('/users/:id', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// VIEW REPORTS
// ======================================
router.get('/reports', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const totalUsers = await User.countDocuments();
        const totalEmployees = await User.countDocuments({ Role: 'Employee' });
        const totalManagers = await User.countDocuments({ Role: 'Manager' });
        const totalHR = await User.countDocuments({ Role: 'HR' });
        const totalCEO = await User.countDocuments({ Role: 'CEO' });

        const totalLeaves = await RequestLeave.countDocuments();
        const pendingLeaves = await RequestLeave.countDocuments({ status: 'pending' });
        const approvedLeaves = await RequestLeave.countDocuments({ status: 'approved' });
        const rejectedLeaves = await RequestLeave.countDocuments({ status: 'rejected' });

        const totalProjects = await RequestProject.countDocuments();
        const pendingProjects = await RequestProject.countDocuments({ status: 'pending' });
        const approvedProjects = await RequestProject.countDocuments({ status: 'approved' });
        const rejectedProjects = await RequestProject.countDocuments({ status: 'rejected' });

        res.json({
            users: {
                total: totalUsers,
                employees: totalEmployees,
                managers: totalManagers,
                hr: totalHR,
                ceo: totalCEO
            },
            leaves: {
                total: totalLeaves,
                pending: pendingLeaves,
                approved: approvedLeaves,
                rejected: rejectedLeaves
            },
            projects: {
                total: totalProjects,
                pending: pendingProjects,
                approved: approvedProjects,
                rejected: rejectedProjects
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// SEND ANNOUNCEMENT
// ======================================
router.post('/announcements', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const { title, message, targetRole } = req.body;

        const announcement = await Announcement.create({
            title,
            message,
            sentBy: req.user._id,
            targetRole: targetRole || 'All'
        });

        res.status(201).json({
            message: 'Announcement sent successfully',
            announcement
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// GET ANNOUNCEMENTS
// ======================================
router.get('/announcements', protect, async (req, res) => {
    try {
        const announcements = await Announcement.find({
            $or: [
                { targetRole: 'All' },
                { targetRole: req.user.Role }
            ]
        })
            .populate('sentBy', 'Name Role')
            .sort({ createdAt: -1 });

        res.json(announcements);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// DELETE ANNOUNCEMENT
// ======================================
router.delete('/announcements/:id', protect, async (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        await Announcement.findByIdAndDelete(req.params.id);
        res.json({ message: 'Announcement deleted' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;