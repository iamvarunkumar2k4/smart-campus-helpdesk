const express = require('express');
const router = express.Router({ mergeParams: true });
const AccountMiddleware = require('../middlewares/accounts');
const Building = require('../controllers/buildings');
const authorizeRoles = require('../middlewares/authorizeRoles');

router
    .get('/', AccountMiddleware.getAccount, Building.getAllBuildings)
    .post('/', authorizeRoles('ROLE_ADMIN'), AccountMiddleware.getAccount, Building.addBuilding)
    .get('/:id', AccountMiddleware.getAccount, Building.getBuilding);

module.exports = router;