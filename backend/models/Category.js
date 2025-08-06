const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  categoryId: String,
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  imageUrl: {
    type: String,
    required: true  // optional: only if every category has an image
  },

});

module.exports = mongoose.model('Category', categorySchema);
