const mongoose = require('mongoose');
const Device = require('../models/device');
const Building = require('../models/building');
const Category = require('../models/category');

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

module.exports = {
    getAllDevices: async (req, res) => {
        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const buildingId = req.query.buildingId || null;
        const floor = req.query.floor || null;
        let filters = {
            account: req.account._id
        }
        if (buildingId) {
            filters = {
                ...filters,
                building: buildingId
            }
        }
        if (floor) {
            filters = {
                ...filters,
                floor: floor
            }
        }
        console.log(filters);
        const devices = await Device.find(filters)
            .populate('category', '_id name')
            .populate('building', '_id name')
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit)
            .lean();
        return res.json(devices);
    },

    getDevice: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'device id must be a valid MongoDB ObjectId' } });
        }
        const device = await Device.findOne({ _id: req.params.id, account: req.account._id })
            .populate('category', 'name')
            .populate('building', 'name')
            .lean();

        if (!device) return res.status(404).json({ error: { code: 'DEVICE_NOT_FOUND', message: 'Device not found' } });
        return res.json(device);
    },

    addDevice: async (req, res) => {
        const { name, description, floor, buildingId, categoryId } = req.body || {};
        if (!mongoose.isValidObjectId(buildingId) || !mongoose.isValidObjectId(categoryId)) {
            return res.status(400).json({ error: { code: 'INVALID_REFERENCE', message: 'Choose a valid building and category' } });
        }
        const [buildingExists, categoryExists] = await Promise.all([
            Building.exists({ _id: buildingId, account: req.account._id }),
            Category.exists({ _id: categoryId, account: req.account._id })
        ]);
        if (!buildingExists || !categoryExists) {
            return res.status(400).json({
                error: { code: 'INVALID_REFERENCE', message: 'The building and category must belong to this account' }
            });
        }
        const device = await Device.create({
            name: name,
            description: description,
            floor: floor,
            building: buildingId,
            category: categoryId,
            priority: 0,
            account: req.account._id
        });
        return res.status(201).location(`/api/v1/accounts/${req.account._id}/devices/${device.id}`).json(device);
    }
}