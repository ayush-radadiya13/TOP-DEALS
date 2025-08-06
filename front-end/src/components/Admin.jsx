      import React, { useState, useEffect } from 'react';
      import { useNavigate } from 'react-router-dom';
      import '../styles/Admin.css';

      function Admin() {
        const [adminData, setAdminData] = useState({
          email: '',
          password: '',
          roles: '',
        });

        const navigate = useNavigate();

        useEffect(() => {
          const savedAdmin = JSON.parse(localStorage.getItem('admin'));

          if (savedAdmin?.email && savedAdmin?.password && savedAdmin?.roles) {
            console.log('Auto-login with saved data:', savedAdmin);
            navigate('/adminpage');
          }
        }, [navigate]);

        const handleChange = (e) => {
          const { name, value } = e.target;
          setAdminData((prev) => ({ ...prev, [name]: value }));
        };

        const handleSubmit = async (e) => {
          e.preventDefault();

          try {
            const res = await fetch('http://localhost:5000/api/admin', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(adminData),
            });

            const data = await res.json();

            if (!res.ok) {
              return alert(data.msg || "Login Failed");
            }

            localStorage.setItem('admin', JSON.stringify(data));
            alert("Login successful!");
            navigate('/adminpage');

          } catch (error) {
            console.error('Login error:', error);
            alert('Server error');
          }
        };

        return (
          <div className="admin-form-container">
            <h2>Admin Login</h2>
            <form onSubmit={handleSubmit} className="admin-form">
              <label>Email:
                <input
                  type="email"
                  name="email"
                  value={adminData.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>Password:
                <input
                  type="password"
                  name="password"
                  value={adminData.password}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>Roles:
                <select
                  name="roles"
                  value={adminData.roles}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Role</option>
                  <option value="superadmin">Super Admin</option>
                  <option value="editor">Editor</option>
                  <option value="moderator">Moderator</option>
                </select>
              </label>

              <button type="submit">Login</button>
            </form>
          </div>
        );
      }

      export default Admin;
