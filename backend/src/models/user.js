const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    first_name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    last_name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    username: { type: String, required: false, trim: true, lowercase: true, minlength: 3, maxlength: 64, unique: true },
    password: { type: String, required: true, select: false },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true, index: true }
}, { timestamps: true, strict: 'throw' });
userSchema.index({ account: 1, email: 1 }, { unique: true });
module.exports = mongoose.model('User', userSchema, 'users');