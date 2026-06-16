const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/authMiddleware');
const checkRole = require('../utils/checkRole');

const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
};

// ======================================
// REGISTER USER
// ======================================
router.post('/register', async (req, res) => {
    try {
        const {
            Name, Email, Password, Role,
            EmployeeID, HRID, ManagerID, CEOID, AdminID,
            DOB, Salary, Address
        } = req.body;

        const userExists = await User.findOne({ Email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            Name, Email, Password, Role,
            EmployeeID, HRID, ManagerID, CEOID, AdminID,
            DOB, Salary, Address
        });

        res.status(201).json({
            _id: user._id,
            Name: user.Name,
            Email: user.Email,
            Role: user.Role,
            EmployeeID: user.EmployeeID,
            HRID: user.HRID,
            ManagerID: user.ManagerID,
            CEOID: user.CEOID,
            AdminID: user.AdminID,
            DOB: user.DOB,
            Address: user.Address,
            JoinDate: user.JoinDate,
            Salary: user.Salary,
            token: generateToken(user._id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// LOGIN USER
// ======================================
router.post('/login', async (req, res) => {
    try {
        const { UserID, Password } = req.body;

        const user = await User.findOne({
            $or: [
                { EmployeeID: UserID },
                { HRID: UserID },
                { ManagerID: UserID },
                { CEOID: UserID },
                { AdminID: UserID }
            ]
        });

        if (user && user.Password === Password) {
            return res.json({
                _id: user._id,
                Name: user.Name,
                Email: user.Email,
                Role: user.Role,
                EmployeeID: user.EmployeeID,
                HRID: user.HRID,
                ManagerID: user.ManagerID,
                CEOID: user.CEOID,
                AdminID: user.AdminID,
                DOB: user.DOB,
                Address: user.Address,
                JoinDate: user.JoinDate,
                Salary: user.Salary,
                token: generateToken(user._id)
            });
        }

        res.status(401).json({ message: 'Invalid ID or Password' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// GET RECIPIENTS BASED ON ROLE
// ======================================
router.get('/recipients', protect, async (req, res) => {
    try {
        let roles = [];

        if (req.user.Role === 'Employee') {
            roles = ['HR', 'Manager'];
        } else if (req.user.Role === 'Manager') {
            roles = ['HR', 'CEO', 'Manager', 'Employee'];
        } else if (req.user.Role === 'HR') {
            roles = ['Employee', 'Manager'];
        } else if (req.user.Role === 'CEO') {
            roles = ['HR', 'Manager'];
        }

        const users = await User.find({
            Role: { $in: roles },
            _id: { $ne: req.user._id }
        }).select('Name Role EmployeeID ManagerID HRID CEOID');

        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// GET MANAGERS AND HR
// ======================================
router.get('/managers', protect, async (req, res) => {
    try {
        const users = await User.find({
            Role: { $in: ['HR', 'Manager'] }
        }).select('Name Role ManagerID HRID');

        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ======================================
// PROFILE
// ======================================
router.get('/profile', protect, async (req, res) => {
    res.json(req.user);
});

// ======================================
// HR DASHBOARD
// ======================================
router.get('/hr-dashboard', protect, (req, res) => {
    if (!checkRole(req.user, 'HR')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ message: 'Welcome HR' });
});

// ======================================
// MANAGER DASHBOARD
// ======================================
router.get('/manager-dashboard', protect, (req, res) => {
    if (!checkRole(req.user, 'Manager')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ message: 'Welcome Manager' });
});

// ======================================
// CEO DASHBOARD
// ======================================
router.get('/ceo-dashboard', protect, (req, res) => {
    if (!checkRole(req.user, 'CEO')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ message: 'Welcome CEO' });
});

// ======================================
// ADMIN DASHBOARD
// ======================================
router.get('/admin-dashboard', protect, (req, res) => {
    if (!checkRole(req.user, 'Admin')) {
        return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ message: 'Welcome Admin' });
});

module.exports = router;