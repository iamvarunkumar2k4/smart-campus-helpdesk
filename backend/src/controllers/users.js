const mongoose = require('mongoose');
const User = require('../models/user');
const Role = require('../models/role');
const bcrypt = require("bcrypt");

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

module.exports = {
    getAllUsers: async (req, res) => {
        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const roleName = req.query?.roleName;
        let filters = {
            account: req.account._id,
        };
        if (roleName) {
            const roles = await Role.find({ name: roleName }).select('_id').lean();
            if (roles.length === 0) {
                return res.status(400).json({ error: "Unknown role" });
            }
            filters = {
                ...filters,
                role: { $in: roles.map((role) => role._id) }
            }
        }
        const users = await User.find(filters)
            .populate('role', 'name')
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit)
            .lean();
        return res.json(users);
    },

    getUser: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'user id must be a valid MongoDB ObjectId' } });
        }
        const requesterRole = await Role.findById(req.user.role).select('name').lean();
        if (req.params.id !== req.user._id.toString() && requesterRole?.name !== 'ROLE_ADMIN') {
            return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You cannot view this user' } });
        }
        const user = await User.findOne({ _id: req.params.id, account: req.account._id })
            .populate('role', 'name')
            .lean();
        if (!user) return res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
        return res.json(user);
    },

    addUser: async (req, res) => {
        const { firstName, lastName, email, password, roleName } = req.body || {};
        const allowedRoleNames = ['ROLE_STAFF', 'ROLE_STUDENT', 'ROLE_FACULTY'];
        if (!allowedRoleNames.includes(roleName)) {
            return res.status(400).json({
                error: { code: 'INVALID_ROLE', message: 'Choose staff, student, or faculty as the user role' }
            });
        }
        if (![firstName, lastName, email, password].every((value) => typeof value === 'string' && value.trim())) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'First name, last name, email, and password are required' }
            });
        }
        const passwordBytes = Buffer.byteLength(password, 'utf8');
        if (passwordBytes < 6 || passwordBytes > 72) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Password must be between 6 and 72 UTF-8 bytes' }
            });
        }

        const role = await Role.findOne({ name: roleName }).select("name").lean();

        if (!role) {
            return res.status(400).json({
                error: { code: 'INVALID_ROLE', message: 'The selected role is not available' }
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.create({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            username: normalizedEmail,
            email: normalizedEmail,
            password: await bcrypt.hash(password, 12),
            account: req.account._id,
            role: role._id
        });
        const safeUser = user.toObject();
        delete safeUser.password;
        return res.status(201).location(`/api/v1/accounts/${req.account._id}/users/${user.id}`).json(safeUser);
    }
}