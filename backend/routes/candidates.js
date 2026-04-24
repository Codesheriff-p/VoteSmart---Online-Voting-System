const express = require('express');
const Candidate = require('../models/Candidate');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ position: 1, name: 1 });
        res.json(candidates);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

router.post('/', async (req, res) => {
    try {
        const { name, department, position, imageUrl, manifesto } = req.body;
        const candidate = new Candidate({ name, department, position, imageUrl, manifesto });
        await candidate.save();
        res.json(candidate);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await Candidate.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Candidate deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;