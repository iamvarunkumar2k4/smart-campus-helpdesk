const mongoose = require('mongoose');
const Account = require('../models/account');

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

module.exports = {
    getAllAccounts: async (req, res) => {
        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const accounts = await Account.find().sort({ createdAt: -1, _id: -1 }).limit(limit).lean();
        return res.json(accounts);
    },

    getAccount: async (req, res) => {
        if (!mongoose.isValidObjectId(req.path.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'accountId must be a valid MongoDB ObjectId' } });
        }
        const account = await Account.findById(req.params.accountId).lean();
        if (!account) return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' } });
        return res.json(account);
    },

    addAccount: async (req, res) => {
        const account = await Account.create(pick(req.body || {}, ['name', 'description']));
        return res.status(201).location(`/api/v1/accounts/${account.id}`).json(account);
    },

    patchAccount: async (req, res) => {
        if (!mongoose.isValidObjectId(req.path.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'accountId must be a valid MongoDB ObjectId' } });
        }
        const account = await Account.findByIdAndUpdate(
            req.params.accountId,
            {$set: pick(req.body || {}, ['name', 'description'])},
            {new: true, runValidators: true, lean: true}
        );
        if (!account) return res.status(404).json({error: {code: 'ACCOUNT_NOT_FOUND', message: 'Account not found'}});
        return res.json(account);
    }
}