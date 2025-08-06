const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');

// Login Route
router.post('/', async (req, res) => {
  const { email, password, roles } = req.body;

  try {
    const admin = await Admin.findOne({ email,password,roles });

    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }
    const isMatch = password == admin.password;
    if (!isMatch) {
      return res.status(401).json({ msg: 'Incorrect Password' })  
    }
    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ msg: 'Server error', error });
  }
});

module.exports = router;
  