const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');


router.get('/users/all', async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) { 
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get('/orders/all', async (req, res) => {
  try {
    const allOrders = await Order.find({});

    const populatedOrders = await Promise.all(
      allOrders.map(async (order) => {
        const itemsWithProduct = await Promise.all(
          order.items.map(async (item) => {
            const product = await Product.findById(item.productId).lean();

            if (!product) {
              console.warn(`⚠️ Product not found for ID: ${item.productId}`);
            }
            return {
              ...item,
              name: product?.name || 'Unknown',
              image: product?.image || '',
              price: product?.price || 0
            };
          })
        );

        return {
          ...order._doc,
          items: itemsWithProduct
        };
      })
    );

    res.json(populatedOrders);
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post('/create', async (req, res) => {
  try {
    const {
      user,
      items,
      paymentMethod,
      orderNote,
      totalAmount,
      paymentDetails,
    } = req.body;

    const latestOrder = await Order.findOne().sort({ orderId: -1 }).limit(1);

    let newOrderId = 1000;
    if (latestOrder && typeof latestOrder.orderId === 'number') {
      newOrderId = latestOrder.orderId + 1;
    }

    const newOrder = new Order({
      orderId: newOrderId,
      user,
      items,
      paymentMethod,
      orderNote,
      totalAmount,
      paymentDetails,
      createdAt: new Date(),
    });

    await newOrder.save();  

    res.status(201).json({
      message: 'Order placed successfully',
      orderId: newOrder._id,
      customOrderId: newOrderId
    });

  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const orders = await Order.find({});
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

router.delete('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const deletedOrder = await Order.findByIdAndDelete(orderId);

    if (!deletedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}); 

module.exports = router;
