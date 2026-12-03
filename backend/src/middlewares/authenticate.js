const User = require('../models/user');
const verifyAccessToken = require('../auth/verifyAccessToken');

async function authenticate(req, res, next) {
    const [scheme, token, extra] = (req.get('authorization') || '').split(' ');
    if (scheme !== 'Bearer' || !token || extra) {
        return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'A Bearer access token is required' } });
    }

    let claims;
    try {
        claims = verifyAccessToken(token);
    } catch {
        return res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'The access token is invalid or expired' } });
    }

    const user = await User.findById(claims.sub).select('name username email account role').lean();
    if (!user || user.account.toString() !== claims.accountId) {
        return res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'The access token is invalid or expired' } });
    }
    req.user = user;
    // {
    //     id: user._id.toString(),
    //     accountId: user.account.toString(),
    //     name: user.name,
    //     username: user.username,
    //     email: user.email,
    //     role: user.role
    // };
    next();
}

module.exports = authenticate;