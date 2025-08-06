// src/pages/CategoryPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../axios'; // adjust path
import '../styles/AddProduct.css';


function CategoryPage() {
  const { categoryName } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categoryImage, setCategoryImage] = useState(null);

  useEffect(() => {
    // Fetch category products
    axios.get('/api/products').then((res) => {
      const filtered = res.data.filter((p) => p.category === categoryName);
      setProducts(filtered);
    });

    // Fetch category image
    axios.get('/api/categories').then((res) => {
      const matched = res.data.find((cat) => cat.name === categoryName);
      if (matched) {
        setCategoryImage(`http://localhost:5000${matched.imageUrl}`);
      }
    });
  }, [categoryName]);

  const handleEdit = (prod) => {
    navigate('/addproduct', { state: { selectedProduct: prod } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  return (
    <div className="category-page">
      <h2>{categoryName} Products</h2>

      {categoryImage && (
        <img
          src={categoryImage}
          alt={categoryName}
          style={{ width: '200px', marginBottom: '20px' }}
        />
      )}

      <div className="product-list">
        {products.map((prod, index) => (
          <div key={index} className="product-card">
            {prod.imageUrl && (
              <img
                src={`http://localhost:5000${prod.imageUrl}`}
                alt="Product"
              />
            )}
            <h4>{prod.name}</h4>
            <p><strong>Category:</strong> {prod.category}</p>
            <p><strong>Company:</strong> {prod.company}</p>
            <p><strong>Product ID:</strong> {prod.productId}</p>
            <p><strong>Price:</strong> ₹{prod.price}</p>
            <p><strong>Description:</strong> {prod.description}</p>
            <p><strong>Warranty:</strong> {prod.warranty}</p>
            <p><strong>Stock:</strong> {prod.stock}</p>
            <p><strong>Offer:</strong> {prod.offer}</p>

            <div className="product-footer">
              <button onClick={() => handleEdit(prod)}>Edit</button>
              <button onClick={() => handleDelete(prod._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryPage;
