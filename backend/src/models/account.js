const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 }
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Account', accountSchema, 'accounts');