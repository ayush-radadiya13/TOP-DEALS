import React, { useState} from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Login.css'; 
function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email,password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.msg || 'Login failed');
    }
    localStorage.setItem('user', JSON.stringify(data));
    alert('Login successful');
    navigate('/products');
  } catch (err) {
    console.error('Login failed:', err);
    alert(err.message || 'Login error');
  }
};

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>
        <h2>Sign-In Account </h2>
        <div className="input-box">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label>Email</label>
        </div>
        <div className="input-box">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label>Password</label>
        </div>
        <button type="submit" className="login-btn">Login</button>

        <p className="auth-link">
          Create Your Account <a href="/register">Create Account</a>
        </p>
      </form>
    </div>
  );
}

export default Login;
