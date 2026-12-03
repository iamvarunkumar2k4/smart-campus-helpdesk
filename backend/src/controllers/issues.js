const mongoose = require('mongoose');
const Issue = require('../models/issue');
const Role = require('../models/role');
const User = require('../models/user');
const Device = require('../models/device');

function pick(body, allowed) {
    const result = {};
    for (const key of allowed) if (body[key] !== undefined) result[key] = body[key];
    return result;
}

async function getIssueScope(req) {
    const role = await Role.findById(req.user.role).select('name').lean();
    if (!role) return null;

    const scope = { account: req.account._id };
    if (role.name === 'ROLE_ADMIN') return { roleName: role.name, scope };
    if (role.name === 'ROLE_STAFF') {
        return { roleName: role.name, scope: { ...scope, assignedTo: req.user._id } };
    }
    if (role.name === 'ROLE_STUDENT' || role.name === 'ROLE_FACULTY') {
        return { roleName: role.name, scope: { ...scope, createdBy: req.user._id } };
    }
    return null;
}

function statusHistory(status) {
    return {
        status,
        updatedAt: Math.floor(Date.now() / 1000)
    };
}

function emitIssueChange(req) {
    const io = req.app.get('io');
    if (io) io.to(`account:${req.account._id}`).emit('issues:changed');
}

module.exports = {
    getAllIssues: async (req, res) => {
        const access = await getIssueScope(req);
        if (!access) {
            return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You cannot view issues' } });
        }

        const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
        const issues = await Issue.find(access.scope)
            .populate({
                path: 'device',
                select: 'name category',
                populate: { path: 'category', select: 'name' }
            })
            .populate('createdBy', 'first_name last_name email')
            .populate('assignedTo', 'first_name last_name email')
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit)
            .lean();
        return res.json(issues);
    },

    getIssue: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'issue id must be a valid MongoDB ObjectId' } });
        }
        const access = await getIssueScope(req);
        if (!access) {
            return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You cannot view issues' } });
        }

        const issue = await Issue.findOne({ ...access.scope, _id: req.params.id })
            .populate({
                path: 'device',
                select: 'name category',
                populate: { path: 'category', select: 'name' }
            })
            .populate('createdBy', 'first_name last_name email')
            .populate('assignedTo', 'first_name last_name email')
            .lean();
        if (!issue) return res.status(404).json({ error: { code: 'ISSUE_NOT_FOUND', message: 'Issue not found' } });
        return res.json(issue);
    },

    addIssue: async (req, res) => {
        const { heading, details, deviceId } = req.body || {};
        if (!mongoose.isValidObjectId(deviceId)) {
            return res.status(400).json({ error: { code: 'INVALID_DEVICE', message: 'Choose a valid device' } });
        }
        const deviceExists = await Device.exists({ _id: deviceId, account: req.account._id });
        if (!deviceExists) {
            return res.status(400).json({ error: { code: 'INVALID_DEVICE', message: 'Choose a device in your account' } });
        }
        const initialStatus = 'CREATED';
        const issue = await Issue.create({
            heading,
            details,
            status: initialStatus,
            meta: [statusHistory(initialStatus)],
            device: deviceId,
            createdBy: req.user._id,
            account: req.account._id
        });
        emitIssueChange(req);
        return res.status(201).location(`/api/v1/accounts/${req.account._id}/issues/${issue.id}`).json(issue);
    },

    patchIssue: async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: { code: 'INVALID_ID', message: 'id must be a valid MongoDB ObjectId' } });
        }

        const access = await getIssueScope(req);
        if (!access || !['ROLE_ADMIN', 'ROLE_STAFF'].includes(access.roleName)) {
            return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You cannot update issues' } });
        }

        const issueFilter = { ...access.scope, _id: req.params.id };
        const issue = await Issue.findOne(issueFilter);
        if (!issue) {
            return res.status(404).json({ error: { code: 'ISSUE_NOT_FOUND', message: 'Issue not found' } });
        }

        const requestedStatus = String(req.body?.status || '').toUpperCase();
        let update;
        let history = [];

        if (access.roleName === 'ROLE_ADMIN') {
            if (req.body?.assignedTo === undefined) {
                return res.status(400).json({ error: { code: 'ASSIGNEE_REQUIRED', message: 'Choose a staff member to assign this issue' } });
            }
            if (!['CREATED', 'REASSIGNED', 'ASSIGNED', 'NEW'].includes(String(issue.status).toUpperCase())) {
                return res.status(409).json({ error: { code: 'INVALID_ISSUE_STATE', message: 'Only raised or assigned issues can be reassigned' } });
            }

            if (req.body.assignedTo === null) {
                update = { assignedTo: null, status: 'REASSIGNED' };
                history = [statusHistory('REASSIGNED')];
            } else {
                const staffRoles = await Role.find({ name: 'ROLE_STAFF' }).select('_id').lean();
                const staff = staffRoles.length && await User.exists({
                    _id: req.body.assignedTo,
                    account: req.account._id,
                    role: { $in: staffRoles.map((role) => role._id) }
                });
                if (!staff) {
                    return res.status(400).json({
                        error: { code: 'INVALID_ASSIGNEE', message: 'The assignee must be staff in this account' }
                    });
                }
                update = { assignedTo: req.body.assignedTo, status: 'ASSIGNED' };
                history = [statusHistory('ASSIGNED')];
            }
        } else {
            const currentStatus = String(issue.status).toUpperCase();
            if (requestedStatus === 'REJECTED') {
                if (!['ASSIGNED', 'NEW'].includes(currentStatus)) {
                    return res.status(409).json({ error: { code: 'INVALID_ISSUE_STATE', message: 'This issue is not awaiting staff action' } });
                }
                const staffRoles = await Role.find({ name: 'ROLE_STAFF' }).select('_id').lean();
                const staff = staffRoles.length
                    ? await User.find({ account: req.account._id, role: { $in: staffRoles.map((role) => role._id) } })
                        .select('_id')
                        .sort({ _id: 1 })
                        .lean()
                    : [];
                const currentIndex = staff.findIndex((member) => member._id.toString() === req.user._id.toString());
                const nextStaff = staff.length > 1
                    ? staff[(currentIndex + 1 + staff.length) % staff.length]
                    : null;

                if (nextStaff) {
                    update = { assignedTo: nextStaff._id, status: 'ASSIGNED' };
                    history = [statusHistory('REJECTED'), statusHistory('ASSIGNED')];
                } else {
                    update = { assignedTo: null, status: 'REASSIGNED' };
                    history = [statusHistory('REJECTED'), statusHistory('REASSIGNED')];
                }
            } else if (requestedStatus === 'PROCESSING' && ['ASSIGNED', 'NEW'].includes(currentStatus)) {
                update = { status: 'PROCESSING' };
                history = [statusHistory('PROCESSING')];
            } else if (requestedStatus === 'RESOLVED' && currentStatus === 'PROCESSING') {
                update = { status: 'RESOLVED' };
                history = [statusHistory('RESOLVED')];
            } else {
                return res.status(409).json({ error: { code: 'INVALID_ISSUE_STATE', message: 'That issue status transition is not allowed' } });
            }
        }

        const updatedIssue = await Issue.findOneAndUpdate(
            issueFilter,
            { $set: update, $push: { meta: { $each: history } } },
            { new: true, runValidators: true, lean: true }
        );
        if (!updatedIssue) {
            return res.status(404).json({ error: { code: 'ISSUE_NOT_FOUND', message: 'Issue not found' } });
        }
        emitIssueChange(req);
        return res.json(updatedIssue);
    }
};
