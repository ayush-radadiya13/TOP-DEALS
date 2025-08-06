import React, { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaHeart } from 'react-icons/fa';
import '../styles/productpage.css';

function ProductsPage() {
  const { addToCart, cartItems, setIsCartOpen } = useContext(CartContext);
  const [orderedProductIds, setOrderedProductIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [orders, setOrders] = useState([]);
  const [deletedOrderId, setDeletedOrderId] = useState(null);
  const [groupedReviews, setGroupedReviews] = useState({});
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedCategoryImage, setSelectedCategoryImage] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupProducts, setPopupProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [showWishlist, setShowWishlist] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const navigate = useNavigate();
  useEffect(() => {
    axios
      .get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error('Failed to load products', err));
  }, []);

  useEffect(() => {
    axios.get('http://localhost:5000/api/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error('Failed to load categories', err));
  }, []);

  useEffect(() => {
    if (showOrderDetails) {
      fetchOrders();
    }
  }, [showOrderDetails]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/orders/all');
      const data = await res.json();
      const filtered = data.filter(order => order.user?.email === user?.email);
      setOrders(filtered);

      const productIds = new Set();
      filtered.forEach(order => {
        order.items.forEach(item => {
          productIds.add(item.productId);
        });
      });
      setOrderedProductIds(productIds);
    } catch (error) {
      console.error("Fetch orders error:", error);
    }
  };

  const handleProductbutton = (product) => {
    navigate(`/product/:id`, { state: { product } });
  };

  const handleAddToCart = (product) => {
    const productId = product._id || product.productId;

    if (orderedProductIds.has(productId)) {
      alert("⚠️ You’ve already ordered this product.");
      return;
    }
    const productToAdd = {
      ...product,
      id: productId,
      image: `http://localhost:5000${product.imageUrl}`,
    };

    addToCart(productToAdd);
    setIsCartOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    alert("👋 Logged out successfully!");
    navigate("/login");
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !activeCategory || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getDeliveryDate = (createdAt) => {
    const date = new Date(createdAt);
    date.setDate(date.getDate() + 2);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok) {
        setOrders(prev => prev.filter(order => order._id !== orderId));
        setDeletedOrderId(orderId);
        setTimeout(() => setDeletedOrderId(null), 3000);
      } else {
        alert(data.message || 'Failed to delete order.');
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Something went wrong while deleting the order.');
    }
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/reviews');
        const data = await res.json();

        const groups = {};

        data.forEach((review) => {
          const { productId, rating, comment } = review;

          if (!rating || !productId) return;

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
        console.error('Failed to fetch reviews:', error);
      }
    };

    fetchReviews();
  }, []);


  useEffect(() => {
    const storedWishlist = localStorage.getItem('wishlist');
    if (storedWishlist) {
      setWishlistItems(JSON.parse(storedWishlist));
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [user, showWishlist]);


  const removeFromWishlist = async (productIdToRemove) => {
    try {
      await fetch(`http://localhost:5000/api/wishlist/${user.email}/${productIdToRemove}`, {
        method: 'DELETE',
      });

      const updatedList = wishlistItems.filter(item => item.productId !== productIdToRemove);
      setWishlistItems(updatedList);
    } catch (err) {
      console.error("Remove from wishlist failed:", err);
      alert("❌ Could not remove from wishlist.");
    }
  };

  const fetchWishlist = async () => {
    if (user?.email) {
      try {
        const res = await fetch(`http://localhost:5000/api/wishlist/${user.email}`);
        const data = await res.json();
        setWishlistItems(data);
      } catch (err) {
        console.error('Failed to fetch wishlist:', err);
      }
    }
  };

  const handleWishlistClick = async (product) => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      alert("Please login to add to wishlist.");
      return;
    }

    let parsedUser;
    try {
      parsedUser = JSON.parse(storedUser);
    } catch (err) {
      console.error("User parse failed:", err);
      alert("User data is corrupted.");
      return;
    }

    const email = parsedUser.email;
    const productId = product?._id || product?.productId || product?.id;
    const productName = product?.name || product?.title;
    const image = `http://localhost:5000${product?.imageUrl || product?.image}`;

    console.log("Debug Info:", { email, productId, productName, image });

    if (!email || !productId || !productName) {
      alert("❌ Invalid product or user data.");
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/wishlist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, productId, productName, image }),
      });

      if (res.ok) {
        alert("✅ Added to wishlist!");
        fetchWishlist(); // <-- Refresh the list after add
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to add to wishlist.');
      }
    } catch (error) {
      console.error('Wishlist error:', error);
      alert('Could not add to wishlist.');
    }
  };
  const calculateTotalAmount = (order) => {
    return (order?.items || []).reduce((sum, item) => sum + (item.amount || 0), 0);
  };

  const calculateDiscount = (order) => {
    const total = calculateTotalAmount(order);
    return Math.round(total * 0.10); // 10% discount
  };

  const calculateSGST = (order) => {
    const total = calculateTotalAmount(order);
    return Math.round(total * 0.09); // 9% SGST
  };

  const calculateCGST = (order) => {
    const total = calculateTotalAmount(order);
    return Math.round(total * 0.09); // 9% CGST
  };

  const calculateFinalTotal = (order) => {
    const base = calculateTotalAmount(order);
    const discount = calculateDiscount(order);
    const sgst = calculateSGST(order);
    const cgst = calculateCGST(order);
    return base - discount + sgst + cgst;
  };

  const handleShip = async (order) => {
    console.log("Ship button clicked for order:", order);
    const trackingId = 'TRK' + Math.floor(Math.random() * 1000000);
    const shipmentData = {
      orderId: order.orderId,
      trackingId,
      from: 'Mumbai Warehouse',
      to: `${order.user.address}, ${order.user.pincode}`,
      courier: 'BlueDart',
      status: 'In Transit',
    };

    try {
      await fetch('http://localhost:5000/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shipmentData),
      });

      navigate('/shipment', { state: { order: { ...order, trackingId } } });
    } catch (err) {
      console.error('Shipment creation failed:', err);
    }
  };


  return (
    <div className="products-page">
      {/* Header */}
      <div className="products-header">
        <div className="header-content">
          <h1 className="header-title">Top Deals</h1>

          <button onClick={() => setShowWishlist(true)} className="wishlist-button">
            ❤️ Wishlist ({wishlistItems.length})
          </button>

          <input
            type="text"
            className="search-bar"
            placeholder="Search for products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="cart-icon" onClick={() => setIsCartOpen(true)}>
            🛒
            {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
          </div>
          <div
            className="cart-icon"
            onClick={() => setShowOrderDetails(!showOrderDetails)}
          >
            📦
          </div>
          {user && (
            <div>
              <span className="login-user-name">👤 {user.name}</span>
              <button className="logout-button" onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>

      <div className="products-page-wrapper">
        <div className="category-galleryy" style={{ display: 'flex', gap: '50px', flexWrap: 'wrap', marginBottom: '10px' }}>
          {categories.map((cat) => (
            <div className='category-cardd'
              key={cat._id}
              onClick={() => {
                const filtered = products.filter(p => p.category === cat.name);
                setPopupProducts(filtered);
                setActiveCategory(cat.name);
                setSelectedCategoryImage(`http://localhost:5000${cat.imageUrl}`);
                setShowPopup(true);
              }}
              style={{ cursor: 'pointer', textAlign: 'center' }}
            >
              <div className='category-imagee'>
                <img
                  src={`http://localhost:5000${cat.imageUrl}`}
                  alt={cat.name}
                  style={{
                    width: '230px',
                    height: '150px',
                    border: activeCategory === cat.name ? '2px solid blue' : '1px solid #ccc',
                    borderRadius: '15px',
                  }}
                />
                <p>{cat.name}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Category Popup */}
        {showPopup && (
          <div className="popup-overlay" onClick={() => setShowPopup(false)}>
            <div className="popup-content" onClick={(e) => e.stopPropagation()}>
              <h2>Products in "{activeCategory}"</h2>
              <button className="popup-content-close" onClick={() => setShowPopup(false)}>❌</button>
              <div className="popup-product-grid">
                {popupProducts.map((product) => {
                  const productId = product.productId || product._id;
                  const reviews = groupedReviews[productId] || [];
                  const avgRating =
                    reviews.length > 0
                      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                      : 0;
                  const alreadyOrdered = orderedProductIds.has(productId);

                  return (
                    <div className="product-page-card" key={productId} style={{ position: 'relative' }}>
                      <span
                        onClick={() => {
                          if (!user) {
                            alert("Please log in first to use wishlist.");
                            return;
                          }
                          handleWishlistClick(product);
                        }}
                        style={{ cursor: user ? 'pointer' : 'not-allowed' }}
                      >
                        <FaHeart />
                      </span>
                      <img
                        src={product.imageUrl ? `http://localhost:5000${product.imageUrl}` : '/default.jpg'}
                        alt={product.name || 'Product'}
                      />
                      <h4>{product.name}</h4>
                      <p><strong>Company:</strong> {product.company || 'Unknown'}</p>
                      <p><strong>Price:</strong> ₹{product.price}</p>
                      <p><strong>Stock:</strong> {product.stock}</p>
                      <p><strong>Offer:</strong> {product.offer || 'No Offer'}</p>
                      <div className="product-page-rating">
                        <b>Reviews:</b> {avgRating} ⭐
                      </div>
                      <div className="product-page-footer">
                        <button onClick={() => handleProductbutton(product)}>View Details</button>
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={alreadyOrdered}
                          className={alreadyOrdered ? 'ordered-button' : 'add-to-cart-button'}
                        >
                          {alreadyOrdered ? 'Already Ordered' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Wishlist Popup */}

        {showWishlist && (
          <div className="wishlist-popup-overlay" onClick={() => setShowWishlist(false)}>
            <div className="wishlist-popup-content" onClick={(e) => e.stopPropagation()}>
              <h3>💖 Your Wishlist</h3>
              <button className="popup-content-close" onClick={() => setShowWishlist(false)}>❌</button>
              <div className="wishlist-items-grid">
                {wishlistItems.length === 0 ? (
                  <p>No items in wishlist.</p>
                ) : (
                  wishlistItems.map((item, index) => (
                    <div key={index} className="wishlist-card">
                      <img src={item.image} alt={item.productName} />
                      <p><strong>{item.productName}</strong></p>
                      <button
                        onClick={() => navigate(`/product/${item.productId}`)}
                        className="view-btn"
                      >
                        View Product
                      </button>
                      <button
                        className="view-btn"
                        onClick={() => removeFromWishlist(item.productId)}
                      >
                        move
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>
      {showOrderDetails && orders.length > 0 && (
        <div className="order-detail-popup" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
          <h3>🧾 All Orders Summary</h3>
          <div className="bill-format">
            <table className="order-bill">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>User Info</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Order Date</th>
                  <th>Delivery Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <React.Fragment key={index}>
                    {deletedOrderId === order._id && (
                      <tr>
                        <td colSpan="8" style={{ backgroundColor: '#d4edda', color: '#155724', textAlign: 'center' }}>
                          ✅ Order {order.orderId} has been successfully deleted!
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td>{order.orderId}</td>
                      <td>
                        <strong>{order.user.name}</strong><br />
                        {order.user.email}<br />
                        {Array.isArray(order.user.phone) ? order.user.phone.join(', ') : order.user.phone}<br />
                        <small>
                          {Array.isArray(order.user.address) ? order.user.address.join(', ') : order.user.address}<br />
                          {order.user.pincode}
                        </small>
                      </td>
                      <td>
                        {order.items.map((item, i) => (
                          <div key={i} className="item-cell">
                            <img src={item.image} alt={item.name} />
                            <div>
                              <strong>{item.name}</strong><br />
                              Id: {item.productId}<br />
                              Qty: {item.qty}<br />
                              ₹{item.amount}
                            </div>
                          </div>
                        ))}
                      </td>
                      <td>
                        <strong>{order.paymentMethod || 'N/A'}</strong><br />
                        {order.paymentMethod === 'Credit/Debit Card' && order.paymentDetails?.cardInfo && (
                          <>
                            Card: {order.paymentDetails.cardInfo.name}<br />
                            Number: {order.paymentDetails.cardInfo.number}<br />
                            Exp: {order.paymentDetails.cardInfo.expiry || 'N/A'}
                          </>
                        )}
                        {order.paymentMethod === 'Net Banking' && (
                          <>Bank: {order.paymentDetails?.netBank || 'N/A'}</>
                        )}
                        {order.paymentMethod === 'UPI Apps' && (
                          <>UPI: {order.paymentDetails?.upiApp || 'N/A'}</>
                        )}
                      </td>
                      <td><strong>₹{calculateFinalTotal(order)}</strong></td>
                      <td>{new Date(order.createdAt).toLocaleString()}</td>
                      <td>{getDeliveryDate(order.createdAt)}</td>
                      <td>
                        <button onClick={() => handleDelete(order._id)} className="delete-btn">
                          Cancel Order
                        </button>
                        <button
                          onClick={() => handleShip(order)}
                          className="ship-btn">
                          Ship
                        </button>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={() => setShowOrderDetails(false)}
            style={{
              marginTop: '10px',
              padding: '6px 12px',
              border: 'none',
              backgroundColor: 'red',
              color: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default ProductsPage;
