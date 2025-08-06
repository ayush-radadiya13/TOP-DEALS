// pages/WishlistPage.js
import React, { useEffect, useState } from 'react';

function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const user = JSON.parse(localStorage.getItem('user')); // Replace with context if needed

  useEffect(() => {
    fetch(`http://localhost:5000/api/wishlist/${user._id}`)
      .then(res => res.json())
      .then(data => setWishlist(data));
  }, [user._id]);

  return (
    <div>
      <h2>My Wishlist</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        {wishlist.map(item => (
          <div key={item.productId} style={{ border: '1px solid #ccc', padding: '10px' }}>
            <img src={item.image} alt={item.productName} width="150" />
            <h4>{item.productName}</h4>
          </div>
        ))}
      </div>
    </div>
  );
}
export default WishlistPage;
