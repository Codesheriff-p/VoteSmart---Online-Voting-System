const mongoose = require('mongoose');
require('dotenv').config();

async function test() {
    console.log('Testing connection...');

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected successfully!');
        console.log('Database:', mongoose.connection.db.databaseName);
        await mongoose.disconnect();
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

test();