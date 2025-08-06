const mongoose = require('mongoose');
const Counter = require('./Counter')

const WishlistSchema = new mongoose.Schema({
    email: { type: String, required: true },
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    image: { type: String }
});

module.exports = mongoose.model('Wishlist', WishlistSchema);
