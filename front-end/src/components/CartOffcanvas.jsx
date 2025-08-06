import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function CartOffcanvas() {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    increaseQty,
    decreaseQty,
  } = useContext(CartContext);

  const navigate = useNavigate();

  const closeCart = () => {
    setIsCartOpen(false);
  };

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = () => {
    const orderId = `ORD-${Date.now()}`;
    const userInfo = JSON.parse(localStorage.getItem('user')) || {};

    const storedUser = localStorage.getItem("user");
    const currentUser = storedUser ? JSON.parse(storedUser) : null;

    const orderData = cartItems.map((item) => ({
      orderId, // optional, only if needed here
      productId: item.productId || item._id || item.id, // ensure consistent productId
      name: item.name,
      image: item.image,
      qty: item.qty,
      price: item.price,
      amount: item.qty * item.price,
    }));

    closeCart();

    navigate('/order-summary', {
      state: {
        orderData,
        userInfo: currentUser || userInfo,
      },
    });
  };


  return (
    <div className={`offcanvas ${isCartOpen ? 'open' : ''}`}>
      <div className="offcanvas-header">
        <h2>Your Cart</h2>
        <button onClick={() => { closeCart(); navigate('/products'); }}>×</button>
      </div>

      <div className="offcanvas-body">
        {cartItems.length === 0 ? (
          <p>No items in cart.</p>
        ) : (
          cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.image} alt={item.name} className="cart-item-img" />
              <div className="cart-details">
                <p>{item.name}</p>
                <p>₹{item.price} x {item.qty} = ₹{item.price * item.qty}</p>
                <div className="qty-controls">
                  <button onClick={() => decreaseQty(item.id)}>-</button>
                  <span>{item.qty}</span>
                  <button onClick={() => increaseQty(item.id)}>+</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="offcanvas-footer">
          <div className="footer-total">
            <p>Total:</p>
            <h3>₹{total}</h3>
          </div>
          <div className="footer-buttons">
            <button className="cancel-btn" onClick={() => { closeCart(); navigate('/products'); }}>
              Cancel
            </button>
            <button className="buy-btn" onClick={handleCheckout}>
              Buy Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartOffcanvas;
