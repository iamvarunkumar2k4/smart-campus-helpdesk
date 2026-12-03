const jwt = require('jsonwebtoken');

function verifyAccessToken(token) {
    if (typeof token !== 'string' || !token) {
        throw new Error('A token is required');
    }

    const claims = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ['HS256'],
        issuer: 'accounts-api',
        audience: 'accounts-api'
    });
    if (!claims || typeof claims !== 'object' ||
        typeof claims.sub !== 'string' ||
        typeof claims.accountId !== 'string') {
        throw new Error('Required token claims are missing');
    }
    return claims;
}

module.exports = verifyAccessToken;
