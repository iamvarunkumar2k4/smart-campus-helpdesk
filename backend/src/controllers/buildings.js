const mongoose = require('mongoose');
const Building = require('../models/building');

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

module.exports = {
    getAllBuildings: async (req, res) => {
        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const buildings = await Building.find({ account: req.account._id })
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit)
            .lean();
        return res.json(buildings);
    },

    getBuilding: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'building id must be a valid MongoDB ObjectId' } });
        }
        const building = await Building.findOne({ _id: req.params.id, account: req.account._id }).lean();
        if (!building) return res.status(404).json({ error: { code: 'BUILDING_NOT_FOUND', message: 'Building not found' } });
        return res.json(building);
    },

    addBuilding: async (req, res) => {
        const { name, description, floors } = req.body || {};
        const building = await Building.create({
            name,
            description,
            floors,
            account: req.account._id
        });
        return res.status(201).location(`/api/v1/accounts/${req.account._id}/buildings/${building.id}`).json(building);
    }
}