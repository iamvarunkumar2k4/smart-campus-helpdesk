const Role = require('../models/role');

function authorizeRoles(...allowedRoles) {
    return async (req, res, next) => {
        const role = await Role.findById(req.user.role).select('name').lean();
        if (!role || !allowedRoles.includes(role.name)) {
            return res.status(403).json({
                error: { code: 'FORBIDDEN', message: 'You do not have permission to perform this action' }
            });
        }
        next();
    };
}

module.exports = authorizeRoles;
