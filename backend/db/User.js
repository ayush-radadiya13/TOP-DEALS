const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  company: String,
  productId: String,
  price: Number,
  description: String,
  rating: Number,
  image: String,
  originalPrice: Number,
  companyName: String,
  reviews: Number
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
