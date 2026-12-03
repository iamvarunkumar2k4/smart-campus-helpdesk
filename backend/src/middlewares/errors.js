function notFound(req, res) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
}

function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    if (err.name === 'CastError') {
        return res.status(400).json({ error: { code: 'INVALID_ID', message: 'A resource ID is invalid' } });
    }
    if (err.name === 'ValidationError') {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
    if (err.code === 11000) {
        const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
        const isUserDuplicate = duplicateFields.some((field) => field === 'username' || field === 'email');
        const message = isUserDuplicate
            ? 'A user with this username or email already exists'
            : duplicateFields.includes('heading')
                ? 'This issue title conflicts with the old unique title index. Run npm run migrate:issue-heading-index to allow repeated titles.'
                : 'A record with a conflicting unique value already exists';
        return res.status(409).json({ error: { code: 'DUPLICATE_RESOURCE', message } });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body must contain valid JSON' } });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' } });
    }
    const status = err.status || 500;
    const message = status >= 500 ? 'Internal server error' : err.message;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: { code: err.code || 'INTERNAL_ERROR', message } });
}

module.exports = { notFound, errorHandler };