import React, { useState } from 'react';
import {
  FaEnvelope,
  FaPhoneAlt,
  FaUser,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationCircle,
  FaComments
} from 'react-icons/fa';

import './contact.css';

function Contact() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const API_URL = process.env.REACT_APP_API_URL;

  const updateform = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const resetform = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMsg(
          `Thanks ${formData.firstName}, your message has been sent!`
        );

        setFormData({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          message: ''
        });
      } else {
        setErrorMsg(
          data.error ||
          data.message ||
          'Failed to send message'
        );
      }
    } catch (error) {
      setErrorMsg(
        'Server error. Please try again later.'
      );

      console.error(
        'Error submitting form:',
        error
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">

      {/* ================= PAGE HEADER ================= */}

      <div className="contact-page-header">

        <div>
          <p className="contact-eyebrow">
            GET IN TOUCH
          </p>

          <h1>
            Contact Us
          </h1>

          <p className="contact-page-description">
            Have a question or need assistance?
            Send us a message and our team will
            get back to you.
          </p>
        </div>

        <div className="contact-header-icon">
          <FaComments />
        </div>

      </div>


      {/* ================= CONTACT CONTENT ================= */}

      <div className="contact-content">

        {/* ================= LEFT INFORMATION ================= */}

        <div className="contact-info-card">

          <div className="contact-info-top">

            <div className="contact-main-icon">
              <FaPaperPlane />
            </div>

            <h2>
              Let's Talk
            </h2>

            <p>
              We would love to hear from you.
              Fill out the form and share
              your message with us.
            </p>

          </div>


          {/* EMAIL */}

          <div className="contact-info-item">

            <div className="contact-info-icon">
              <FaEnvelope />
            </div>

            <div>
              <span>Email</span>

              <p>
                kartikbrahambhatt08@gmail.com
              </p>
            </div>

          </div>


          {/* PHONE */}

          <div className="contact-info-item">

            <div className="contact-info-icon">
              <FaPhoneAlt />
            </div>

            <div>
              <span>Phone</span>

              <p>
                +91 8949175526
              </p>
            </div>

          </div>


          <div className="contact-info-footer">

            <FaCheckCircle />

            <span>
              We usually respond within 24 hours.
            </span>

          </div>

        </div>


        {/* ================= FORM ================= */}

        <form
          className="contact-form"
          onSubmit={resetform}
        >

          <div className="form-header">

            <div>
              <p className="form-eyebrow">
                MESSAGE
              </p>

              <h2>
                Send us a message
              </h2>
            </div>

            <FaComments className="form-header-icon" />

          </div>


          {/* ================= MESSAGES ================= */}

          {errorMsg && (
            <div className="form-message error-message">

              <FaExclamationCircle />

              <span>
                {errorMsg}
              </span>

            </div>
          )}


          {successMsg && (
            <div className="form-message success-message">

              <FaCheckCircle />

              <span>
                {successMsg}
              </span>

            </div>
          )}


          {/* ================= NAME ================= */}

          <div className="form-row">

            <div className="form-group">

              <label htmlFor="firstName">
                <FaUser />
                First Name
              </label>

              <input
                id="firstName"
                type="text"
                name="firstName"
                placeholder="Enter first name"
                value={formData.firstName}
                onChange={updateform}
                required
              />

            </div>


            <div className="form-group">

              <label htmlFor="lastName">
                <FaUser />
                Last Name
              </label>

              <input
                id="lastName"
                type="text"
                name="lastName"
                placeholder="Enter last name"
                value={formData.lastName}
                onChange={updateform}
                required
              />

            </div>

          </div>


          {/* ================= CONTACT ================= */}

          <div className="form-row">

            <div className="form-group">

              <label htmlFor="phone">
                <FaPhoneAlt />
                Phone Number
              </label>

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


            <div className="form-group">

              <label htmlFor="email">
                <FaEnvelope />
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={updateform}
                required
              />

            </div>

          </div>


          {/* ================= MESSAGE ================= */}

          <div className="form-group message-group">

            <label htmlFor="message">
              <FaComments />
              Your Message
            </label>

            <textarea
              id="message"
              name="message"
              placeholder="Write your message here..."
              value={formData.message}
              onChange={updateform}
              required
            ></textarea>

            <span className="message-hint">
              Please provide as much detail as possible.
            </span>

          </div>


          {/* ================= SUBMIT ================= */}

          <button
            type="submit"
            className="contact-submit"
            disabled={loading}
          >

            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Sending...
              </>
            ) : (
              <>
                Send Message
                <FaPaperPlane />
              </>
            )}

          </button>

        </form>

      </div>

    </div>
  );
}

export default Contact;