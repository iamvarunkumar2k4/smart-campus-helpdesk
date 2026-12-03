const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 }
}, { timestamps: true, strict: 'throw' });

module.exports = mongoose.model('Role', roleSchema, 'roles');