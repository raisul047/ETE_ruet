import express from 'express';
import Series from '../models/seriesModel.js';

const router = express.Router();

// Get all series
router.get('/', async (req, res) => {
    try {
        const series = await Series.find().sort({ year: 1 });
        res.json(series);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add new series
router.post('/', async (req, res) => {
    const { year } = req.body;
    try {
        // Check for duplicate
        const exists = await Series.findOne({ year });
        if (exists) {
            return res.status(400).json({ error: 'Series already exists' });
        }
        const series = new Series({ year });
        await series.save();
        res.status(201).json(series);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;