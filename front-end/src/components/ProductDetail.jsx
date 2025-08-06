import React, { useEffect, useState, useContext } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import '../styles/ProductDetails.css';

function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen } = useContext(CartContext);
  const [groupedReviews, setGroupedReviews] = useState({});

  const passedProduct = location.state?.product;
  const [product, setProduct] = useState(passedProduct || null);



  useEffect(() => {
    if (!passedProduct) {
      axios.get(`http://localhost:5000/api/products/${id}`)
        .then(res => setProduct(res.data))
        .catch(err => console.error("Failed to load product", err));
    }
  }, [id, passedProduct]);

  

  const handleAddToCart = () => {
    const productToAdd = {
      ...product,
      id: product._id || product.productId,
      productId: product.productId || product._id,
      image: `http://localhost:5000${product.imageUrl}`,
    };

    addToCart(productToAdd);
    setIsCartOpen(true);
  };

  const getDeliveryDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 2); // Add 2 days
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };


useEffect(() => {
  const fetchReviews = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/reviews');
      const data = await res.json();

      if (!Array.isArray(data)) {
        console.error("❌ Invalid review data format:", data);
        return;
      }

      const groups = {};

      data.forEach((review) => {
        const { productId, rating, comment } = review;

        if (!productId || typeof rating !== 'number') return;

        if (!groups[productId]) {
          groups[productId] = [];
        }

        groups[productId].push({ rating, comment });
      });

      const filteredGroups = Object.fromEntries(
        Object.entries(groups).filter(([_, reviews]) => reviews.length > 0)
      );

      setGroupedReviews(filteredGroups);
    } catch (error) {
      console.error('🚨 Failed to fetch reviews:', error);
    }
  };

  fetchReviews();
}, []);

if (!product) return <h2>Loading product...</h2>;

  const reviews = groupedReviews[product.productId] || [];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

  return (
    <div className="detail-wrapper">
      <div className="detail-card">
        <img
          className="detail-image"
          src={product.imageUrl ? `http://localhost:5000${product.imageUrl}` : '/default.jpg'}
          alt={product.name || 'Product'}
        />
        <div className="detail-info">
          <h2 className="detail-title">{product.name || 'Unnamed Product'}</h2>
          <p><span className="label">Product ID:</span> {product.productId || product._id}</p>
          <p><span className="label">Category:</span> {product.category || 'N/A'}</p>
          <p><span className="label">Company:</span> {product.company || 'Unknown'}</p>
          <p className="price-line">
            <span className="label">Price:</span> ₹{product.price}
            {product.originalPrice && (
              <span className="original-price"> ₹{product.originalPrice}</span>
            )}
          </p>
          <p><span className="label">Description:</span> {product.description || 'No description'}</p>
          <p><span className="label">Warranty:</span> {product.warranty || 'No Warranty'}</p>
          <p><span className="label">Stock:</span> {product.stock}</p>
          <p><strong>Delivery Date:</strong> {getDeliveryDate(product.createdAt)}</p>
          <p><span className="label">Offer:</span> {product.offer || 'No Offer'}</p>
            
          <div className="product-page-rating">
            <b>Reviews :</b> <b>{avgRating}</b>⭐
          </div>

          <div className="button-group">
            <button className="btn-add" onClick={handleAddToCart}>🛒 Add to Cart</button>
            <button className="btn-back" onClick={() => navigate(-1)}>❌ Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProductDetail;
