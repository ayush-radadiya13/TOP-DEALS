const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: String,
  category: String,
  company: String,
  productId: String,
  price: Number,
  description: String,
  rating: Number,
  warranty: String,
  stock: String,
  deliveryDate: String,
  offer: String,
  imageUrl: String,
});

module.exports = mongoose.model('Product', ProductSchema);
