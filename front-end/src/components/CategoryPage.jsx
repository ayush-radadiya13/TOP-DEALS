import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/CategoryPage.css';

function CategoryPage() {
    const [categories, setCategories] = useState([]);
    const [editCategoryId, setEditCategoryId] = useState(null);
    
    const [formData, setFormData] = useState({
        categoryId: '',
        name: '',
        description: '',
        image: null,
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = () => {
        axios.get('http://localhost:5000/api/categories')
            .then(res => {
                console.log("Fetched Categories:", res.data);
                setCategories(res.data);
            })
            .catch(err => console.error('Failed to load categories', err));
    };

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            setFormData({ ...formData, image: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        data.append('categoryId', formData.categoryId);
        data.append('name', formData.name);
        data.append('description', formData.description);
        if (formData.image) {
            data.append('image', formData.image);
        }

        try {
            if (editCategoryId) {
                // Update mode
                await axios.put(`http://localhost:5000/api/categories/${editCategoryId}`, data);
                alert('Category updated!');
            } else {
                // Insert mode
                await axios.post('http://localhost:5000/api/categories', data);
                alert('Category added!');
            }

            setFormData({ categoryId: '', name: '', description: '', image: null });
            setEditCategoryId(null);
            fetchCategories();
        } catch (err) {
            console.error('Error saving category:', err);
            if (err.response) {
                alert('Error: ' + err.response.data.message);
            }
        }
    };

    const handleEdit = (cat) => {
        setFormData({
            categoryId: cat.categoryId,
            name: cat.name,
            description: cat.description,
            image: null, 
        });
        setEditCategoryId(cat._id);
    };

    const handleDelete = async (id) => {
  if (!window.confirm('Are you sure you want to delete this category?')) return;

  try {
    await axios.delete(`http://localhost:5000/api/categories/${id}`);
    alert('Category deleted!');
    fetchCategories();
  } catch (err) {
    console.error('Delete failed:', err);
  }
};

    return (
        <div className="category-page">
            <form className="add-category-form" onSubmit={handleSubmit}>
                <h2>Add New Category</h2>

                <div className="form-row">
                    <div className="form-group">
                        <label>Category ID</label>
                        <input
                            type="text"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Category Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="form-group full-width">
                    <label>Category Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-group full-width">
                    <label>Category Image</label>
                    <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleChange}
                    />
                </div>
                <button type="submit">Add Category</button>
            </form>

            <h2>Product Categories</h2>
            <table className="category-table">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Oparation</th>
                    </tr>
                </thead>
                <tbody>
                    {categories.map(cat => (
                        <tr key={cat._id}>
                            <td>
                                <img src={`http://localhost:5000${cat.imageUrl}`} alt={cat.name} className="table-img" />
                            </td>
                            <td>{cat.categoryId}</td>
                            <td>{cat.name}</td>

                            <td>{cat.description}</td>
                            <td>
                                <button className='icon-button' onClick={() => handleEdit(cat)}>Edit</button>
                                <button  className='icon-button'onClick={() => handleDelete(cat._id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

    );
}

export default CategoryPage;
