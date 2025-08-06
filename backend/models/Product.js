const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  company: String,
  productId: String,
  price: Number,        
  description: String,
  rating: String,
  imageUrl: String,
  warranty: String,
  stock: String,
  offer: String,
  originalPrice: Number,
  companyName: String,
  reviews: Number
}, { timestamps: true });
module.exports = mongoose.model('Product', productSchema);
