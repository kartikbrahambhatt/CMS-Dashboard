import React, { useState, useEffect, useRef } from 'react';
import {
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaUserShield,
  FaCircle
} from 'react-icons/fa';
import './profile.css';
import { formatRoleLabel, getUserRole } from '../utils/rbac';

const ProfileDropdown = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [userData, setUserData] = useState({});
  const profileRef = useRef(null);

  const togglePopup = () => {
    setShowPopup(prev => !prev);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');

    if (storedUser) {
      try {
        setUserData(JSON.parse(storedUser));
      } catch (e) {
        console.error(
          'Failed to parse user from localStorage:',
          e
        );

        localStorage.removeItem('user');
      }
    }
  }, []);

  // Close profile popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowPopup(false);
      }
    };

    document.addEventListener(
      'mousedown',
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  const fullName =
    `${userData.firstName || ''} ${userData.lastName || ''}`.trim();

  return (
    <div
      className="profile-wrapper"
      ref={profileRef}
    >

      {/* Profile Button */}

      <button
        className={`profile-button ${
          showPopup ? 'profile-button-active' : ''
        }`}
        onClick={togglePopup}
        type="button"
        aria-label="Open profile"
      >
        {userData.picture ? (
          <img
            src={userData.picture}
            alt="User Profile"
            className="profile-icon-image"
            referrerPolicy="no-referrer"
          />
        ) : (
          <FaUser className="profile-icon" />
        )}
      </button>


      {/* Profile Dropdown */}

      {showPopup && (
        <div className="profile-popup">

          {/* Profile Header */}

          <div className="profile-header">

            <div className="profile-avatar">

              {userData.picture ? (
                <img
                  src={userData.picture}
                  alt="User Profile"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <FaUser />
              )}

            </div>

            <div className="profile-header-info">

              <h3>
                {fullName || 'Admin User'}
              </h3>

              <div className="profile-role">
                <FaUserShield />
                <span>{formatRoleLabel(getUserRole(userData))}</span>
              </div>

            </div>

          </div>


          {/* Divider */}

          <div className="profile-divider"></div>


          {/* User Information */}

          <div className="profile-details">

            {userData.email && (
              <div className="profile-detail">

                <div className="detail-icon">
                  <FaEnvelope />
                </div>

                <div className="detail-content">
                  <span>Email</span>
                  <p>{userData.email}</p>
                </div>

              </div>
            )}


            {userData.phone && (
              <div className="profile-detail">

                <div className="detail-icon">
                  <FaPhoneAlt />
                </div>

                <div className="detail-content">
                  <span>Phone</span>
                  <p>{userData.phone}</p>
                </div>

              </div>
            )}

          </div>


          {/* Account Status */}

          <div className="profile-status">

            <div className="status-left">

              <FaCircle className="profile-status-dot" />

              <span>
                Account Active
              </span>

            </div>

            <span className="status-text">
              ACTIVE
            </span>

          </div>

        </div>
      )}

    </div>
  );
};

export default ProfileDropdown;