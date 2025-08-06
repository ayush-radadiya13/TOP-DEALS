import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import '../styles/AddProduct.css';
import axios from '../axios'; // Make sure this file sets baseURL correctly

function ProductManager({ onClose }) {
  const location = useLocation();
  const selectedProduct = location.state?.selectedProduct;
  const [product, setProduct] = useState({
    name: '',
    category: '',
    company: '',
    productId: '',
    price: '',
    description: '',
    rating: '',
    warranty: '',
    stock: '',
    deliveryDate: '',
    offer: '',
    imageFile: null,
    imagePreview: null,
  });


  const [productList, setProductList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryImage, setSelectedCategoryImage] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/products')
      .then((res) => setProductList(res.data))
      .catch((err) => console.error('Failed to load products', err));

    axios.get('/api/categories')
      .then((res) => {
        setCategories(res.data);
        if (selectedProduct) {
          const matchedCat = res.data.find(cat => cat.name === selectedProduct.category);
          setSelectedCategoryImage(matchedCat ? `http://localhost:5000${matchedCat.imageUrl}` : null);
        }
      })
      .catch((err) => console.error('Failed to load categories', err));
    if (selectedProduct) {
      setProduct({
        ...selectedProduct,
        imageFile: null,
        imagePreview: `http://localhost:5000${selectedProduct.imageUrl}`,
      });
    }

  }, [selectedProduct]);


  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      setProduct((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    } else {
      setProduct((prev) => ({ ...prev, [name]: value }));

      // ✅ If category changed, update selected category image
      if (name === 'category') {
        const selectedCat = categories.find(cat => cat.name === value);
        setSelectedCategoryImage(selectedCat ? `http://localhost:5000${selectedCat.imageUrl}` : null);
      }
    }
  };


  const handleSend = async () => {
    const formData = new FormData();

    Object.entries(product).forEach(([key, value]) => {
      if (key === 'imagePreview') return;
      if (key === 'imageFile') {
        if (value) {
          formData.append('image', value);
        }
      } else if (key === 'deliveryDate') {
        if (value) {
          formData.append('deliveryDate', new Date(value).toISOString()); // ensure valid date format
        }
      } else {
        formData.append(key, value);
      }
    });

    try {
      let response;
      if (product._id) {
        response = await axios.put(`/api/products/${product._id}`, formData);
        // optional: update product list if you maintain it in this component
        setProductList((prev) =>
          prev.map((p) => (p._id === product._id ? response.data : p))
        );
        alert('Product updated successfully!');
      } else {
        response = await axios.post('/api/products', formData);
        setProductList((prev) => [...prev, response.data]);
        alert('Product added successfully!');
      }

      resetForm();
      if (onClose) onClose();
    } catch (err) {
      console.error('Error saving product:', err);
      if (err.response?.data?.message) {
        alert('Error: ' + err.response.data.message);
      } else {
        alert('Unexpected error occurred.');
      }
    }
  };


  const handleEdit = (index) => {
    const prod = productList[index];
    setProduct({
      ...prod,
      imagePreview: `http://localhost:5000${prod.imageUrl}`,
      imageFile: null,
    });
    setEditIndex(index);

    const selectedCat = categories.find(cat => cat.name === prod.category);
    setSelectedCategoryImage(selectedCat ? `http://localhost:5000${selectedCat.imageUrl}` : null);
  };

  const handleDelete = async (index) => {
    const product = productList[index];
    try {
      await axios.delete(`/api/products/${product._id}`);
      const updatedList = productList.filter((_, i) => i !== index);
      setProductList(updatedList);
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const resetForm = () => {
    setProduct({
      name: '',
      category: '',
      company: '',
      productId: '',
      price: '',
      description: '',
      rating: '',
      warranty: '',
      stock: '',
      deliveryDate: '',
      offer: '',
      imageFile: null,
      imagePreview: null,
    });
    setEditIndex(null);
    setSelectedCategoryImage(null);
  };

  return (
    <div className="product-manager">
      <h2>{editIndex !== null ? 'Edit Product' : 'Add Product'}</h2>
      <form className="product-form" onSubmit={(e) => e.preventDefault()}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={product.name}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={product.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          name="company"
          placeholder="Company"
          value={product.company}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="productId"
          placeholder="Product ID"
          value={product.productId}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={product.price}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={product.description}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="warranty"
          placeholder="Warranty"
          value={product.warranty}
          onChange={handleChange}
        />
        <select name="stock" value={product.stock} onChange={handleChange}>
          <option value="">Select Stock Status</option>
          <option value="Available">Available</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
        <input
          type="text"
          name="offer"
          placeholder="Offer"
          value={product.offer}
          onChange={handleChange}
        />
        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleChange}
        />
        {product.imagePreview && (
          <img
            src={product.imagePreview}
            alt="Preview"
            style={{ width: '100px', marginTop: '10px' }}
          />
        )}

        <div className="form-buttons">
          <button type="button" onClick={handleSend}>
            {editIndex !== null ? 'Update Product' : 'Add Product'}
          </button>
          <button type="button" onClick={resetForm}>Reset</button>
        </div>
      </form>

      <hr />

      <div className="category-gallery" style={{ display: 'flex', gap: '50px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {categories.map((cat) => (

          <div className='category-card'  
            key={cat._id}
            onClick={() => {
              navigate(`/category/${cat.name}`);
            }}
            style={{ cursor: 'pointer', textAlign: 'center' }}
          >
             <div className="category-image">
            <img
              src={`http://localhost:5000${cat.imageUrl}`}
              alt={cat.name}
              style={{    
                width: '230px',
                height:'150px',
                border: activeCategory === cat.name ? '2px solid blue' : '1px solid #ccc',
                borderRadius: '10px',
              }}
            />
            <p>{cat.name}</p>
          </div>
          </div>
        ))}
      </div>

      {activeCategory && selectedCategoryImage && (
        <div className="selected-category-image" style={{ textAlign: 'center', margin: '20px 0' }}>
          <h3>Showing Products for "{activeCategory}"</h3>
          <img
            src={selectedCategoryImage}
            alt={activeCategory}
            style={{ width: '300px', marginBottom: '10px' }}
          />
        </div>
      )}

      {activeCategory && (
        <div className="product-list">
          {productList
            .filter((prod) => prod.category === activeCategory)
            .map((prod, index) => (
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
                  <button onClick={() => handleEdit(index)}>Edit</button>
                  <button onClick={() => handleDelete(index)}>Delete</button>
                </div>
              </div>
            ))}
        </div>
      )}

    </div>

  );
}

export default ProductManager;
