const assert = require('node:assert/strict');
const test = require('node:test');
const bcrypt = require('bcrypt');
const User = require('../models/user');
const { changePassword } = require('./authorization');

function createResponse() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

test('changing a password requires the current password and stores the new hash', async () => {
    const originalFindById = User.findById;
    const user = {
        password: await bcrypt.hash('current-password', 4),
        async save() {}
    };
    User.findById = () => ({ select: async () => user });

    try {
        const invalidResponse = createResponse();
        await changePassword({
            user: { _id: 'student-id' },
            body: {
                currentPassword: 'incorrect-password',
                newPassword: 'new-password',
                confirmPassword: 'new-password'
            }
        }, invalidResponse);
        assert.equal(invalidResponse.statusCode, 401);
        assert.equal(invalidResponse.body.error.code, 'INCORRECT_CURRENT_PASSWORD');

        const successResponse = createResponse();
        await changePassword({
            user: { _id: 'student-id' },
            body: {
                currentPassword: 'current-password',
                newPassword: 'new-password',
                confirmPassword: 'new-password'
            }
        }, successResponse);
        assert.equal(successResponse.statusCode, 200);
        assert.equal(await bcrypt.compare('new-password', user.password), true);
    } finally {
        User.findById = originalFindById;
    }
});
