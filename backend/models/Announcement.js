const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        message: { type: String, required: true },
        sentBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        targetRole: {
            type: String,
            enum: ['All', 'Employee', 'Manager', 'HR', 'CEO'],
            default: 'All'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Announcement', announcementSchema);