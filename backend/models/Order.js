const mongoose = require('mongoose');
const Counter = require('./Counter'); // <-- This fixes your error

const orderSchema = new mongoose.Schema({
    orderId: { type: Number, unique: true },
    user: {
        name: String,
        email: String,
        phone: String,
        address: String,
        pincode: String,
    },
    items: [
        {
            orderId: String,
            productId: String,
            name: String,
            image: String,
            qty: Number,
            amount: Number,
        }
    ],
    paymentMethod: String,
    orderNote: String,
    totalAmount: Number,
    paymentDetails: {
        upiApp: String,
        netBank: String,
        cardInfo: {
            name: String,
            number: String,
            expiry: String
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);
