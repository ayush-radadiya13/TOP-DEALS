import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function Login() {
  const [name, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');


  const navigate = useNavigate();

  const connectdata = async (e) => {
    e.preventDefault();

    try { 
      let res = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, phone, address, pincode }),

      });

      const result = await res.json();

      if (!res.ok) {
        alert(`Registeration failed : ${result.msg} `);
        return;
      }
     localStorage.setItem("user", JSON.stringify(result.user)); 
      console.log("Saving user to localStorage:", result.user);
      alert("registration successful")
      navigate('/products');

    } catch (error) {
      console.error("Error during login:", error);
      alert("🚨 Server error. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-box" onSubmit={connectdata}>
        <h2>Create Account</h2>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
          title="Please enter a valid email (only letters and numbers before '@')"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            const input = e.target.value;
            if (/^[a-zA-Z0-9]*$/.test(input)) {
              setPassword(input);
            }
          }}
          pattern="[a-zA-Z0-9]+"
          title="Password should contain only letters and digits"
          required
        />

        <input
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => {
            const input = e.target.value;
            if (/^\d{0,10}$/.test(input)) {
              setPhone(input);
            }
          }}
          pattern="\d{10}"
          title="Phone number must be exactly 10 digits"
          required
        />

        <textarea
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Pin Code"
          value={pincode}
          onChange={(e) => {
            const input = e.target.value;
            if (/^\d{0,6}$/.test(input)) {
              setPincode(input);
            }
          }}
          pattern="\d{6}"
          title="Pincode must be exactly 6 digits"
          required
        />



        <button type="submit">Login</button>

        <p className="auth-link">
          Already have an account? <a href="/login">SignIn Account</a>
        </p>

      </form>
    </div>
  );
}

export default Login;
