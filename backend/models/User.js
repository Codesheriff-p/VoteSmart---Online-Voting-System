const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    hasVoted: { type: Boolean, default: false },
    votes: [{
        position: { type: String, enum: ['President', 'Vice President', 'Secretary', 'Treasurer'] },
        candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate' },
        votedAt: { type: Date, default: Date.now }
    }],
    role: { type: String, enum: ['voter', 'admin'], default: 'voter' },
    createdAt: { type: Date, default: Date.now },
});

UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

UserSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', UserSchema);