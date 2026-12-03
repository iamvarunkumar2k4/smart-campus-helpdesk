const express = require('express');
const router = express.Router({ mergeParams: true });
const AccountMiddleware = require('../middlewares/accounts');
const authorizeRoles = require('../middlewares/authorizeRoles');
const Issue = require('../controllers/issues');

router
    .get('/', AccountMiddleware.getAccount, Issue.getAllIssues)
    .post('/', authorizeRoles('ROLE_STUDENT', 'ROLE_FACULTY'), AccountMiddleware.getAccount, Issue.addIssue)
    .get('/:id', AccountMiddleware.getAccount, Issue.getIssue)
    .patch('/:id', authorizeRoles('ROLE_ADMIN', 'ROLE_STAFF'), AccountMiddleware.getAccount, Issue.patchIssue);

module.exports = router;