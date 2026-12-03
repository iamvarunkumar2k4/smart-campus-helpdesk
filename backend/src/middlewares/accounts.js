const Account = require('../models/account');

module.exports = {
    checkAccount: async (req, res, next) => {
        const exists = await Account.exists({ _id: req.params.accountId });
        if (!exists) return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' } });
        next();
    },

    getAccount: async (req, res, next) => {
        const account = await Account.findById(req.params.accountId).lean();
        if (!account) return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Account not found' } });
        if (account._id.toString() !== req.user.account.toString()) {
            return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You cannot access this account' } });
        }
        req.account = account;
        next();
    }
}