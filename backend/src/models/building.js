const mongoose = require('mongoose');

const buildingSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 255, unique: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    description: { type: String, trim: true, maxlength: 255 },
    floors: { type: Number, required: true, min: 0, validate: Number.isInteger }
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Building', buildingSchema, 'buildings');