const mongoose = require('mongoose');
require('dotenv').config();

async function resetConnection() {
    console.log('🔄 Resetting MongoDB connection...\n');

    // Disconnect if already connected
    if (mongoose.connection.readyState === 1) {
        await mongoose.disconnect();
        console.log('Disconnected from current connection');
    }

    const uri = process.env.MONGODB_URI;
    console.log('Connection URI:', uri?.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 30000,
            connectTimeoutMS: 30000,
        });

        console.log('\n✅ Successfully connected!');
        console.log('Database:', mongoose.connection.db.databaseName);

        // Test a simple operation
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        await mongoose.disconnect();
        console.log('\n✨ Connection is working! You can now start your server.');

    } catch (error) {
        console.error('\n❌ Connection failed:', error.message);
        console.log('\n🔧 Please check:');
        console.log('1. Your .env file has the correct MONGODB_URI');
        console.log('2. MongoDB Atlas cluster is active (not paused)');
        console.log('3. IP address is whitelisted (0.0.0.0/0) in Network Access');
        console.log('4. Username and password are correct');
    }
}

resetConnection();