import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Adminpage.css';

function ProductCategoryPage() {
  const navigate = useNavigate();

  return (
    <div className="container">
      <h2>Choose Entry Type</h2>
      <div className="button-row">
        <button onClick={() => navigate('/addproduct')}>Add Product</button>
        <button onClick={() => navigate('/addcategory')}>Add Category</button>
        <button onClick={() => navigate('/user-orderpage')}>Show Order</button>
        <button onClick={() => navigate('/Allregistershow')}>Show Register</button>
        <button onClick={() => navigate('/Reviewsshows')}>Show Reviews</button>
        <button onClick={() => navigate('/Allpaymentrecord')}>Payment Details</button>
      </div>
    </div>
  );
}

export default ProductCategoryPage;
