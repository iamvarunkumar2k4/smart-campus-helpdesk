const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 255, unique: true },
    description: { type: String, trim: true, required: true, maxlength: 2550 },
    floor: { type: Number, required: true, min: 0, validate: Number.isInteger },
    priority: { type: Number, required: true, min: 0, validate: Number.isInteger },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    building: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Device', deviceSchema, 'devices');