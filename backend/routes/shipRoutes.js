    const express = require('express');
const router = express.Router();
const Shipment = require('../models/Shipment');

// Create a new shipment
router.post('/', async (req, res) => {
  try {
    const shipment = new Shipment(req.body);
    await shipment.save();
    res.status(201).json({ message: 'Shipment created successfully', shipment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create shipment' });
  }
});

// Get all shipments
router.get('/', async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });
    res.json(shipments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch shipments' });
  }
});

// Get shipment by ID
router.get('/:id', async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json(shipment);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching shipment' });
  }
});

// Update shipment status or info
router.put('/:id', async (req, res) => {
  try {
    const updated = await Shipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Shipment not found' });
    res.json({ message: 'Shipment updated', shipment: updated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating shipment' });
  }
});

// Delete a shipment
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Shipment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Shipment not found' });
    res.json({ message: 'Shipment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting shipment' });
  }
});

module.exports = router;
            