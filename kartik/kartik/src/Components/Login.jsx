import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  FaEnvelope,
  FaLock,
  FaSignInAlt,
  FaBlog
} from 'react-icons/fa';

import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('user');

    if (isLoggedIn) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const { email, password } = formData;

    if (!email || !password) {
      alert('Please fill all fields!');
      return;
    }

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(`Welcome back, ${data.user.firstName}!`);

        localStorage.setItem(
          'user',
          JSON.stringify(data.user)
        );
        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        navigate('/dashboard');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);

      alert(
        'Something went wrong! Please try again.'
      );
    }
  };

  const handleGoogleSuccess = async (
    credentialResponse
  ) => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/google-login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            token: credentialResponse.credential
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.user) {
        localStorage.setItem(
          'user',
          JSON.stringify(data.user)
        );
        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        alert(
          `Welcome, ${
            data.user.name ||
            data.user.firstName
          }!`
        );

        navigate('/dashboard');
      } else {
        alert(
          data.message ||
          'Google login failed'
        );
      }
    } catch (error) {
      console.error(
        'Google login error:',
        error
      );

      alert('Google login failed');
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* BRAND */}
        <div className="auth-brand">

          <div className="auth-brand-icon">
            <FaBlog />
          </div>

          <div>
            <span className="auth-eyebrow">
              CMS ADMIN PANEL
            </span>

            <h1>Welcome Back</h1>

            <p>
              Sign in to manage your content.
            </p>
          </div>

        </div>


        {/* FORM */}
        <form
          className="login-form"
          onSubmit={handleLogin}
        >

          {/* EMAIL */}
          <div className="auth-field">

            <label htmlFor="email">
              Email Address
            </label>

            <div className="auth-input-wrapper">

              <FaEnvelope />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />

            </div>

          </div>


          {/* PASSWORD */}
          <div className="auth-field">

            <label htmlFor="password">
              Password
            </label>

            <div className="auth-input-wrapper">

              <FaLock />

              <input
                id="password"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />

            </div>

          </div>


          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="submitbtn"
          >
            <FaSignInAlt />

            <span>Login</span>
          </button>


          {/* REGISTER */}
          <p className="fom-switch">
            Don't have an account?{' '}

            <Link
              to="/register"
              className="link-button"
            >
              Register here
            </Link>
          </p>


          {/* DIVIDER */}
          <div className="auth-divider">
            <span></span>
            <p>OR</p>
            <span></span>
          </div>


          {/* GOOGLE */}
          <div className="linkss">

            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => {
                alert('Google login failed');
              }}
              width="360"
            />

          </div>

        </form>

      </div>

    </div>
  );
}

export default Login;