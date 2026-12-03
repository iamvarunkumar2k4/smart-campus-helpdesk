const express = require('express');
const router = express.Router();
const Account = require('../controllers/accounts');

router
    .get('/', Account.getAllAccounts)
    .post('/', Account.addAccount)
    .get('/:id', Account.getAccount)
    .patch('/:id', Account.patchAccount);

module.exports = router;