require('dotenv').config();
const mongoose = require('mongoose');
const Issue = require('../src/models/issue');

async function migrate() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    const collectionName = Issue.collection.name;
    const [collection] = await mongoose.connection.db
        .listCollections({ name: collectionName }, { nameOnly: true })
        .toArray();
    if (!collection) {
        console.log(`Collection ${collectionName} does not exist; no index to remove`);
        return;
    }

    const indexes = await Issue.collection.indexes();
    const headingIndex = indexes.find((index) =>
        index.unique &&
        Object.keys(index.key).length === 1 &&
        index.key.heading === 1
    );
    if (!headingIndex) {
        console.log('No unique issue heading index found');
        return;
    }

    await Issue.collection.dropIndex(headingIndex.name);
    console.log(`Removed obsolete unique index ${headingIndex.name}`);
}

migrate()
    .catch((error) => {
        console.error('Issue index migration failed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
