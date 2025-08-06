const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = './uploads/';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });


router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findOne({
      $or: [{ _id: id }, { productId: id }]
    });

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});


router.post('/', upload.single('image'), async (req, res) => {
  try {
    console.log('Received body:', req.body);
    console.log('File:', req.file);

    const {
      name, category, company, productId,
      price, description, rating, warranty,
      stock, deliveryDate, offer
    } = req.body;

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const newProduct = new Product({
      name, category, company, productId,
      price, description, rating, warranty,
      stock, deliveryDate, offer, imageUrl,
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error('❌ Error saving product:', err);
    res.status(500).json({ error: 'Failed to add product', message: err.message });
  }
});


router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    console.log('Incoming PUT request body:', req.body);
    console.log('Incoming PUT request file:', req.file);

    const updates = req.body;
    if (req.file) {
      updates.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    console.error('❌ Error in PUT /api/products/:id:', err);
    res.status(500).json({ error: 'Failed to update product', message: err.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
