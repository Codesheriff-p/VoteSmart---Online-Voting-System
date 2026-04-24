const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    department: { type: String, required: true },
    position: { type: String, required: true, enum: ['President', 'Vice President', 'Secretary', 'Treasurer'] },
    votes: { type: Number, default: 0 },
    imageUrl: { type: String, default: '' },
    manifesto: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Candidate', CandidateSchema);