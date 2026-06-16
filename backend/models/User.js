const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    Name: {
        type: String,
        required: true
    },
    Email: {
        type: String,
        required: true,
        unique: true,
        match: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        lowercase: true
    },
    Password: {
        type: String,
        required: true
    },
    Role: {
        type: String,
        enum: ['Employee', 'Manager', 'HR', 'CEO', 'Admin'],
        required: true
    },

    EmployeeID: {
        type: String,
        required: function () { return this.Role === 'Employee'; },
        unique: true,
        sparse: true
    },
    HRID: {
        type: String,
        required: function () { return this.Role === 'HR'; },
        unique: true,
        sparse: true
    },
    ManagerID: {
        type: String,
        required: function () { return this.Role === 'Manager'; },
        unique: true,
        sparse: true
    },
    CEOID: {
        type: String,
        required: function () { return this.Role === 'CEO'; },
        unique: true,
        sparse: true
    },
    AdminID: {
        type: String,
        required: function () { return this.Role === 'Admin'; },
        unique: true,
        sparse: true
    },

    DOB: { type: Date },
    Salary: { type: Number },
    Address: { type: String },
    JoinDate: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);