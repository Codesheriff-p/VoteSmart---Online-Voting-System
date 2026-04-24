const mongoose = require('mongoose');
require('dotenv').config();

async function clearUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const result = await mongoose.connection.db.collection('users').deleteMany({});
        console.log(`✅ Cleared ${result.deletedCount} existing users`);
        console.log('📝 You can now register new users with the multi-vote system');
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

clearUsers();