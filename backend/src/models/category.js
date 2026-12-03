const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 255, unique: true },
    description: { type: String, required: true, trim: true, maxlength: 2550 },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true }
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Category', categorySchema, 'categories');