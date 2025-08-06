import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../styles/review.css';

function ShippingSummaryWithReview() {
  const location = useLocation();
  const navigate = useNavigate();
  const deliveryDate = location.state?.deliveryDate || 'TBD';
  const orderDetails = location.state?.orderDetails || {};
  const userInfo = location.state?.userInfo || {};
  const allOrdersArray = orderDetails ? [orderDetails] : [];

  const [reviews, setReviews] = useState({});

  const handleSubmitReview = async (productId) => {
    const currentReview = reviews[productId];

    if (!currentReview?.rating || !currentReview?.text?.trim()) {
      alert('⚠️ Please provide both a rating and a review comment.');
      return;
    }

    const reviewData = {
      productId,
      rating: currentReview.rating,
      comment: currentReview.text.trim(),
    };

    try {
      const res = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
      });

      if (!res.ok) throw new Error('Review submission failed');

      alert('✅ Review submitted!');

      // Clear the review for that product
      setReviews(prev => ({
        ...prev,
        [productId]: { rating: 0, text: '' },
      }));
    } catch (err) {
      console.error('Review error:', err);
      alert('❌ Error submitting review');
    }
  };

  const handleRatingChange = (productId, value) => {
    setReviews(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        rating: value,
      },
    }));
  };

  const handleTextChange = (productId, text) => {
    setReviews(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        text,
      },
    }));
  };

  const calculateTotalAmount = () => {
    return (orderDetails?.items || []).reduce((sum, item) => sum + (item.amount || 0), 0);
  };

  const calculateDiscount = () => {
    const total = calculateTotalAmount();
    return Math.round(total * 0.10); // 10% discount
  };

  const calculateSGST = () => {
    const total = calculateTotalAmount();
    return Math.round(total * 0.09);
  };

  const calculateCGST = () => {
    const total = calculateTotalAmount();
    return Math.round(total * 0.09);
  };

  const calculateFinalTotal = () => {
    const base = calculateTotalAmount();
    const discount = calculateDiscount();
    const sgst = calculateSGST();
    const cgst = calculateCGST();
    return base - discount + sgst + cgst;
  };


  return (
    <div className="shipping-summary-wrapper">
      <div className="confirmation-banner">
        ✅ Your Order has been Successfully Placed!
      </div>

      <div className="order-summary-box">
        <h2>🧾 Order Summary</h2>

        <h3>🚚 Shipping Details</h3>
        <div className="user-info-split">
          <div className="user-info-left">
            <p><strong>Name:</strong> {userInfo?.name || 'N/A'}</p>
            <p><strong>Email:</strong> {userInfo?.email || 'N/A'}</p>
            <p><strong>Mobile:</strong> {userInfo?.phone || 'N/A'}</p>
            <p><strong>Address:</strong> {Array.isArray(userInfo?.address) ? userInfo.address[0] : userInfo.address}</p>
            <p><strong>Pincode:</strong> {userInfo?.pincode || 'N/A'}</p>
          </div>
          <div className="user-info-right">
            <p><strong>Order Date:</strong> {new Date(orderDetails?.createdAt || Date.now()).toLocaleString()}</p>
            <p><strong>Total Payent:</strong> ₹{calculateFinalTotal()}</p>
          <p><strong>Expected Delivery:</strong> {deliveryDate}</p>
        </div>
      </div>

      <h3>🛍️ Ordered Items & Reviews</h3>
      <div className="product-grid">
        {(orderDetails?.items || []).map((item, idx) => {
          const productId = item.productId || item.id || item._id || `item-${idx}`;
          const review = reviews[productId] || { rating: 0, text: '' };

          return (
            <div key={idx} className="product-review-block">
              <div className="product-info">
                <img
                  src={item.image || 'https://via.placeholder.com/80'}
                  alt={item.name}
                  className="product-image"
                />
                <div>
                  <p><strong>ID:</strong> {productId}</p>
                  <p><strong>Name:</strong> {item.name}</p>
                  <p><strong>Qty:</strong> {item.qty}</p>
                  <p><strong>₹:</strong> {item.amount}</p>
                </div>
              </div>

              <div className="review-section">
                <h4>📝 Write a Review</h4>
                <div className="star-rating">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      onClick={() => handleRatingChange(productId, i + 1)}
                      className={`star ${i + 1 <= review.rating ? 'filled' : ''}`}
                    >
                      ★
                    </span>
                  ))}
                </div>

                <textarea
                  placeholder="Write your review..."
                  value={review.text}
                  onChange={(e) => handleTextChange(productId, e.target.value)}
                />

                <button onClick={() => handleSubmitReview(productId)}>
                  Submit Review
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="back-button-container">
        <button
          onClick={() => navigate('/products', { state: { orderList: allOrdersArray } })}
          className="back-button"
        >
          🔙 Back to Products
        </button>
      </div>
    </div>
    </div >
  );
}

export default ShippingSummaryWithReview;
