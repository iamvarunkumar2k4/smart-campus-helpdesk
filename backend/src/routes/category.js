const express = require('express');
const router = express.Router({ mergeParams: true });
const AccountMiddleware = require('../middlewares/accounts');
const Category = require('../controllers/categories');
const authorizeRoles = require('../middlewares/authorizeRoles');

router
    .get('/', AccountMiddleware.getAccount, Category.getAllCategories)
    .post('/', authorizeRoles('ROLE_ADMIN'), AccountMiddleware.getAccount, Category.addCategory)
    .get('/:id', AccountMiddleware.getAccount, Category.getCategory);

module.exports = router;