const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product'); 
  
router.post('/', async (req, res) => {  
  const { productId, rating, comment } = req.body;  
  try {
    const newReview = new Review({ productId, rating, comment });
    await newReview.save();
    res.status(201).json({ message: 'Review saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save review' });
  }
});


// GET all reviews with product data
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find();

    // Get unique productIds from reviews
    const productIds = [...new Set(reviews.map(r => r.productId))];

    // Find existing products
    const products = await Product.find({ productId: { $in: productIds } });

    // Create a map of existing productIds
    const validProductMap = {};
    products.forEach(p => {
      validProductMap[p.productId] = p;
    });

    // Filter reviews to keep only those with existing products
    const validReviews = reviews.filter(r => validProductMap[r.productId]);

    // Delete reviews with invalid productIds
    const invalidProductIds = productIds.filter(id => !validProductMap[id]);
    if (invalidProductIds.length > 0) {
      await Review.deleteMany({ productId: { $in: invalidProductIds } });
      console.log(`Deleted reviews for missing products:`, invalidProductIds);
    }

    // Return combined valid review + product data
    const combinedData = validReviews.map(r => ({
      productId: r.productId,
      imageUrl: validProductMap[r.productId]?.imageUrl || '',
      name: validProductMap[r.productId]?.name || 'Unknown',
      rating: r.rating,
      comment: r.comment,
    }));

    res.json(combinedData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

    module.exports = router;
