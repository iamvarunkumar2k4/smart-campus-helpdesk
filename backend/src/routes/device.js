const express = require('express');
const router = express.Router({ mergeParams: true });
const Device = require('../controllers/devices');
const AccountMiddleware = require('../middlewares/accounts');
const authorizeRoles = require('../middlewares/authorizeRoles');


router
    .get('/', AccountMiddleware.getAccount, Device.getAllDevices)
    .post('/', authorizeRoles('ROLE_ADMIN'), AccountMiddleware.getAccount, Device.addDevice)
    .get('/:id', AccountMiddleware.getAccount, Device.getDevice);

module.exports = router;