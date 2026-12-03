const express = require('express');
const router = express.Router({ mergeParams: true });
const User = require('../controllers/users');
const AccountMiddleware = require('../middlewares/accounts');
const authorizeRoles = require('../middlewares/authorizeRoles');

router
    .get('/', authorizeRoles('ROLE_ADMIN'), AccountMiddleware.getAccount, User.getAllUsers)
    .post('/', authorizeRoles('ROLE_ADMIN'), AccountMiddleware.getAccount, User.addUser)
    .get('/:id', AccountMiddleware.getAccount, User.getUser);

module.exports = router;