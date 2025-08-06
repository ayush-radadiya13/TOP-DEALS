const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const multer = require('multer');
const path = require('path');


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });


router.get('/', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});


router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { categoryId, name, description } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const newCategory = new Category({ categoryId, name, description, imageUrl });
    await newCategory.save();

    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update existing category
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { categoryId, name, description } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const updatedData = {
      categoryId,
      name,
      description,
    };

    if (imageUrl) {
      updatedData.imageUrl = imageUrl;
    }

    const category = await Category.findByIdAndUpdate(req.params.id, updatedData, { new: true });

    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting category' });
  }
});

module.exports = router;
