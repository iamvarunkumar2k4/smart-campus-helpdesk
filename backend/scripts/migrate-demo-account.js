require('dotenv').config();
const mongoose = require('mongoose');

const sourceAccountId = new mongoose.Types.ObjectId('66f100000000000000000002');
const targetAccountId = new mongoose.Types.ObjectId('66f100000000000000000001');
const collections = ['users', 'buildings', 'categories', 'devices', 'issues'];

async function migrate() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    const accounts = mongoose.connection.db.collection('accounts');
    const [sourceAccount, targetAccount] = await Promise.all([
        accounts.findOne({ _id: sourceAccountId }),
        accounts.findOne({ _id: targetAccountId })
    ]);
    if (!sourceAccount || !targetAccount) {
        throw new Error('Import dummy-data/accounts.json before migrating the sample account');
    }

    for (const collectionName of collections) {
        const result = await mongoose.connection.db.collection(collectionName).updateMany(
            { account: sourceAccountId },
            { $set: { account: targetAccountId } }
        );
        console.log(`${collectionName}: moved ${result.modifiedCount} record(s)`);
    }
}

migrate()
    .catch((error) => {
        console.error('Demo account migration failed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
