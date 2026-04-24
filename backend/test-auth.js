const mongoose = require('mongoose');

// Update this with your actual password
const MONGODB_URI = 'mongodb+srv://voting_user:Voting2026@voting.qeubqw5.mongodb.net/voting_system';

async function test() {
    console.log('🔐 Testing authentication...\n');
    console.log('Connecting with:', MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('\n✅ SUCCESS! Authentication worked!\n');
        console.log('🎉 Your password is correct!');
        console.log('📊 Database:', mongoose.connection.db.databaseName);

        await mongoose.disconnect();
        console.log('\n✨ Ready to use!');

    } catch (error) {
        console.error('\n❌ Still failing:', error.message);
        console.log('\n💡 Try these:');
        console.log('1. Make sure you clicked "Update User" after changing password');
        console.log('2. Wait 30 seconds for changes to propagate');
        console.log('3. Try password without any special characters');
        console.log('4. Create a NEW user instead (see Option 2 above)');
    }
}

test();