const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    heading: { type: String, required: true, trim: true, maxlength: 255 },
    details: { type: String, trim: true, maxlength: 255 },
    status: { type: String, trim: true, maxlength: 255 },
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    meta: [{
        status: { type: String, required: true },
        updatedAt: { type: Number, required: true } 
    }]
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Issue', issueSchema, 'issues');