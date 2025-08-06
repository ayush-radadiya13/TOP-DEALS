const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
 user: {
        name: String,
        email: String,
        phone: String,
        address: String,
        pincode: String,
    },
    items: [
        {
            productId: String,
            name: String,
            image: String,
            qty: Number,
            amount: Number,
        }
    ],
    amount: Number,
    discount: Number,
    sgst: Number,
    cgst: Number,
    totalPayable: Number,
    paymentMethod: String,
    orderNote: String,
    paymentDetails: {
        upiApp: { type: String },
        netBank: { type: String },
        cardInfo: {
            type: mongoose.Schema.Types.Mixed,
            required: false
        }
    }
});
module.exports = mongoose.model('Payment', PaymentSchema);
