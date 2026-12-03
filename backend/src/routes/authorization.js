const express = require('express');
const router = express.Router({ mergeParams: true });
const Authorization = require('../controllers/authorization');
const authenticate = require('../middlewares/authenticate');
const authorizeRoles = require('../middlewares/authorizeRoles');

router
    .post('/login', Authorization.login)
    .post(
        '/password',
        authenticate,
        authorizeRoles('ROLE_ADMIN', 'ROLE_STAFF', 'ROLE_FACULTY', 'ROLE_STUDENT'),
        Authorization.changePassword
    );

module.exports = router;