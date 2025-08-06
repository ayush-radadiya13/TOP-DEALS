const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');

const Product = require('./models/Product');
const User = require('./models/User');

const ShipmentERoutes  =require('./routes/shipRoutes')
const wishlistRoutes = require('./routes/wishlistRoutes')
const paymentSummary =require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());  
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/shipments',ShipmentERoutes)
app.use('/api/wishlist',wishlistRoutes)
app.use('/api/payments', paymentSummary);
app.use('/api/login', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);


mongoose.connect('mongodb://localhost:27017/amazon', {
  useNewUrlParser: true,  
  useUnifiedTopology: true,
}).then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

app.post('/api/register', async (req, res) => {
  const { name, email, password, phone, address, pincode } = req.body;
  if (!email || !password) {
    return res.status(400).json({ msg: "Email and password are required" });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ msg: 'Email already registered' });
    }

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      address,
      pincode
    });

    await newUser.save();

    res.status(201).json({
      msg: 'User registered successfully',
      user: {
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        address: newUser.address,
        password: newUser.password,
        pincode: newUser.pincode,
      },
    });
  } catch (err) {
    res.status(500).json({ msg: 'Registration failed', error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
