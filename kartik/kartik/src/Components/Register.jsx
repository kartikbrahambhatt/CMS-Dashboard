import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaLock,
  FaUserPlus,
  FaBlog
} from 'react-icons/fa';

import './Register.css';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: ''
  });

  const updateform = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const resetform = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/register`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (response.ok) {
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        alert(
          `Thanks ${formData.firstName}, your registration has been completed`
        );

        setFormData({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          password: ''
        });

        navigate(data.user ? '/dashboard' : '/');
      } else {
        alert(
          data.message ||
          'Something went wrong while registering!'
        );
      }

    } catch (err) {
      console.error('Error:', err);

      alert(
        'Something went wrong. Please try again!'
      );
    }
  };

  return (
    <div className="auth-page register-page">

      <div className="auth-card register-card">

        {/* BRAND */}
        <div className="auth-brand">

          <div className="auth-brand-icon">
            <FaBlog />
          </div>

          <div>
            <span className="auth-eyebrow">
              CMS ADMIN PANEL
            </span>

            <h1>Create Account</h1>

            <p>
              Register to access the dashboard.
            </p>
          </div>

        </div>


        {/* FORM */}
        <form
          className="register-form"
          onSubmit={resetform}
        >

          {/* NAME ROW */}
          <div className="register-row">

            <div className="auth-field">

              <label htmlFor="firstName">
                First Name
              </label>

              <div className="auth-input-wrapper">

                <FaUser />

                <input
                  id="firstName"
                  type="text"
                  name="firstName"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={updateform}
                  required
                />

              </div>

            </div>


            <div className="auth-field">

              <label htmlFor="lastName">
                Last Name
              </label>

              <div className="auth-input-wrapper">

                <FaUser />

                <input
                  id="lastName"
                  type="text"
                  name="lastName"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={updateform}
                  required
                />

              </div>

            </div>

          </div>


          {/* PHONE */}
          <div className="auth-field">

            <label htmlFor="phone">
              Phone Number
            </label>

            <div className="auth-input-wrapper">

              <FaPhoneAlt />

              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={updateform}
                required
              />

            </div>

          </div>


          {/* EMAIL */}
          <div className="auth-field">

            <label htmlFor="register-email">
              Email Address
            </label>

            <div className="auth-input-wrapper">

              <FaEnvelope />

              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={updateform}
                required
              />

            </div>

          </div>


          {/* PASSWORD */}
          <div className="auth-field">

            <label htmlFor="register-password">
              Password
            </label>

            <div className="auth-input-wrapper">

              <FaLock />

              <input
                id="register-password"
                type="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={updateform}
                required
              />

            </div>

          </div>


          {/* SUBMIT */}
          <button
            type="submit"
            className="register-submit"
          >
            <FaUserPlus />

            <span>Create Account</span>
          </button>


          {/* LOGIN */}
          <p className="form-switch">
            Already have an account?{' '}

            <Link
              to="/"
              className="link-button"
            >
              Login here
            </Link>
          </p>

        </form>

      </div>

    </div>
  );
}

export default Register;