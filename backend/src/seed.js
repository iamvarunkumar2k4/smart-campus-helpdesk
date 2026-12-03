require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Account = require('./models/account');
const User = require('./models/user');
const Role = require('./models/role');

async function seed() {
    const { MONGODB_URI, BOOTSTRAP_USERNAME , BOOTSTRAP_PASSWORD, BOOTSTRAP_EMAIL } = process.env;
    if (!MONGODB_URI || !BOOTSTRAP_USERNAME || !BOOTSTRAP_PASSWORD || !BOOTSTRAP_EMAIL) {
        throw new Error('Set MONGODB_URI, BOOTSTRAP_USERNAME, BOOTSTRAP_PASSWORD, and BOOTSTRAP_EMAIL');
    }
    if (Buffer.byteLength(BOOTSTRAP_PASSWORD, 'utf8') < 6 || Buffer.byteLength(BOOTSTRAP_PASSWORD, 'utf8') > 72) {
        throw new Error('BOOTSTRAP_PASSWORD must be between 6 and 72 UTF-8 bytes');
    }
    await mongoose.connect(MONGODB_URI);

    await Role.create({
        name: 'ROLE_STAFF'
    });

    await Role.create({
        name: 'ROLE_STUDENT'
    });

    await Role.create({
        name: 'ROLE_FACULTY'
    });

    const existingUser = await User.findOne({ username: BOOTSTRAP_USERNAME.toLowerCase() }).lean();
    if (existingUser) {
        console.log(`Bootstrap user ${BOOTSTRAP_USERNAME} already exists; nothing to seed`);
        return;
    }

    const account = await Account.create({
        name: 'Default account'
    });

    const adminRole = await Role.create({
        name: 'ROLE_ADMIN'
    });

    const user = await User.create({
        account: account._id,
        first_name: 'Administrator',
        last_name: 'User',
        username: BOOTSTRAP_USERNAME,
        email: BOOTSTRAP_EMAIL,
        role: adminRole._id,
        password: await bcrypt.hash(BOOTSTRAP_PASSWORD, 12)
    });
    console.log(`Created account ${account.id} and user ${user.id}`);
}

seed().catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
}).finally(async () => {
    await mongoose.disconnect();
});