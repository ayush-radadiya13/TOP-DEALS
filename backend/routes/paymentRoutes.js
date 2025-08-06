const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');

router.post('/', async (req, res) => {
    try {
        console.log("📥 Received payment data:", JSON.stringify(req.body, null, 2));

        const payment = new Payment(req.body);
        const saved = await payment.save();
        res.status(201).json(saved);
    } catch (error) {
        console.error("❌ Payment save error:", error); // LOG FULL ERROR STACK
        res.status(500).json({
            message: 'Error saving payment',
            error: error.message,
            stack: error.stack // This helps during debugging
        });
    }
});


router.get('/all', async (req, res) => {
    try {
        const payments = await Payment.find();
        res.status(200).json(payments);
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payments', error });
    }
});

// Get payment by ID
router.get('/:id', async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) return res.status(404).json({ message: 'Not found' });
        res.status(200).json(payment);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payment', error });
    }
});

// Delete payment by ID
router.delete('/:id', async (req, res) => {
    try {
        await Payment.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting payment', error });
    }
});

module.exports = router;
    