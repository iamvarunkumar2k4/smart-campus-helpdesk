const mongoose = require('mongoose');
const Category = require('../models/category');

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

module.exports = {
    getAllCategories: async (req, res) => {
        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const categories = await Category.find({ account: req.account._id })
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit)
            .lean();
        return res.json(categories);
    },

    getCategory: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'category id must be a valid MongoDB ObjectId' } });
        }
        const category = await Category.findOne({ _id: req.params.id, account: req.account._id }).lean();
        if (!category) return res.status(404).json({ error: { code: 'CATEGORY_NOT_FOUND', message: 'Category not found' } });
        return res.json(category);
    },

    addCategory: async (req, res) => {
        const { name, description } = req.body || {};
        const category = await Category.create({
            name,
            description,
            account: req.account._id
        });
        return res.status(201).location(`/api/v1/accounts/${req.account._id}/categories/${category.id}`).json(category);
    }
}