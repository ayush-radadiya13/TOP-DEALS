const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');

router.post('/add', async (req, res) => {
    try {
        const { email, productId, productName, image } = req.body;

        if (!email || !productId || !productName) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const item = new Wishlist({ email, productId, productName, image });
        await item.save();

        res.status(201).json({ message: 'Added to wishlist' });
    } catch (error) {
        console.error('Add to wishlist failed:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/:email', async (req, res) => {
    try {
        const wishlist = await Wishlist.find({ email: req.params.email });
        res.json(wishlist);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/:email/:productId', async (req, res) => {
    try {
        const deleted = await Wishlist.findOneAndDelete({
            email: req.params.email,
            productId: req.params.productId
        });

        if (!deleted) return res.status(404).json({ message: 'Wishlist item not found' });

        res.json({ message: 'Removed from wishlist' });
    } catch (err) {
        console.error("Delete wishlist error:", err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
