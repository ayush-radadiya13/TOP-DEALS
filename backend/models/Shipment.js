const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  orderId: String,
  trackingId: String,
  from: String,
  to: String,
  courier: String,
  status: {
    type: String,
    enum: ['Pending', 'Dispatched', 'In Transit', 'Delivered'],
    default: 'Pending'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Shipment', shipmentSchema);
