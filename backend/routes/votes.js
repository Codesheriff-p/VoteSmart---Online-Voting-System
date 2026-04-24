const express = require('express');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const auth = require('../middleware/auth');

const router = express.Router();

// Cast multiple votes (one per position)
router.post('/cast-multiple', auth, async (req, res) => {
    const { votes } = req.body;

    try {
        const user = await User.findById(req.user.id);

        if (user.hasVoted) {
            return res.status(400).json({ msg: 'You have already voted' });
        }

        // Check for duplicate positions
        const positions = votes.map(v => v.position);
        const hasDuplicate = positions.some((pos, index) => positions.indexOf(pos) !== index);
        if (hasDuplicate) {
            return res.status(400).json({ msg: 'Cannot vote twice for the same position' });
        }

        // Process each vote
        for (const vote of votes) {
            const { position, candidateId } = vote;

            const candidate = await Candidate.findById(candidateId);
            if (!candidate) {
                return res.status(404).json({ msg: `Candidate not found for position: ${position}` });
            }

            if (candidate.position !== position) {
                return res.status(400).json({ msg: `${candidate.name} is not running for ${position}` });
            }

            // Increment candidate votes
            candidate.votes += 1;
            await candidate.save();

            // Record vote
            user.votes.push({
                position,
                candidateId,
                votedAt: new Date()
            });
        }

        user.hasVoted = true;
        await user.save();

        // Get updated candidates
        const updatedCandidates = await Candidate.find().sort({ position: 1, name: 1 });
        const totalVotes = updatedCandidates.reduce((sum, c) => sum + c.votes, 0);

        // Emit real-time update
        const io = req.app.get('io');
        io.emit('voteUpdate', { candidates: updatedCandidates, totalVotes });

        res.json({
            msg: 'Votes cast successfully!',
            votesCast: votes.length,
            totalVotes
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get user's voting status
router.get('/status', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('hasVoted votes')
            .populate('votes.candidateId', 'name position department');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Legacy single vote route (keep for compatibility)
router.post('/cast', auth, async (req, res) => {
    res.status(400).json({ msg: 'Please use /cast-multiple endpoint' });
});

module.exports = router;