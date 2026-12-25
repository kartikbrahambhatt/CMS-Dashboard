import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaPhoneAlt,
  FaPencilAlt,
  FaFileContract,
  FaBell,
  FaUserTie,
  FaSignInAlt,
  FaPlusCircle,
  FaListAlt,
  FaAngleDown,
  FaAngleRight,
  FaLightbulb,
  FaTags,
  FaUsersCog
} from 'react-icons/fa';

import './dashboard.css';
import ProfileDropdown from './profile';
import './Sidebar.css';
import { getAuthHeaders, getAuthToken } from '../utils/rbac';

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isDashboard = location.pathname === '/dashboard';

  const [showLogout, setShowLogout] = useState(false);
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const [isInsightsOpen, setInsightsOpen] = useState(false);

  useEffect(() => {
    const syncProfile = async () => {
      const token = getAuthToken();
      if (!token) return;
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/me`, {
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          const freshUser = await res.json();
          localStorage.setItem('user', JSON.stringify(freshUser));
        } else if (res.status === 401) {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          navigate('/');
        }
      } catch (err) {
        console.error('Failed to sync profile role:', err);
      }
    };
    syncProfile();
  }, [navigate]);

  // Close both dropdowns
  const closeDropdowns = () => {
    setIsInterviewOpen(false);
    setInsightsOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/');
  };

  const toggleLogoutDropdown = () => {
    setShowLogout(prev => !prev);
  };

  // Navigate to another page and close dropdowns
  const handleNavigation = (path) => {
    closeDropdowns();
    navigate(path);
  };

  // Toggle Interview dropdown
  const toggleInterview = () => {
    setIsInterviewOpen(prev => !prev);
    setInsightsOpen(false);
  };

  // Toggle Insights dropdown
  const toggleInsights = () => {
    setInsightsOpen(prev => !prev);
    setIsInterviewOpen(false);
  };

  return (
    <div className="app-container">

      {/* ================= SIDEBAR ================= */}

      <div className="sideBar">

        <img
          src="/logo.jpg"
          alt="Sidebar Logo"
          className="logoo"
        />

        {/* ================= DASHBOARD ================= */}

        <div
          className={`content-list ${
            location.pathname === '/dashboard' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/dashboard')}
        >
          <li className="menu-item">
            <NavLink
              to="/dashboard"
              onClick={(e) => e.preventDefault()}
            >
              <FaHome className="icon" />
              <span className="list">Dashboard</span>
            </NavLink>
          </li>
        </div>

        {/* ================= CONTACT ================= */}

        <div
          className={`content-list ${
            location.pathname === '/contact' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/contact')}
        >
          <li className="menu-item">
            <NavLink
              to="/contact"
              onClick={(e) => e.preventDefault()}
            >
              <FaPhoneAlt className="icon" />
              <span className="list">Contact Us</span>
            </NavLink>
          </li>
        </div>

        {/* ================= BLOGS ================= */}

        <div
          className={`content-list ${
            location.pathname === '/blogs' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/blogs')}
        >
          <li className="menu-item">
            <NavLink
              to="/blogs"
              onClick={(e) => e.preventDefault()}
            >
              <FaPencilAlt className="icon" />
              <span className="list">Blogs</span>
            </NavLink>
          </li>
        </div>

        {/* ================= CATEGORYS ================= */}

        <div
          className={`content-list ${
            location.pathname === '/categorys' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/categorys')}
        >
          <li className="menu-item">
            <NavLink
              to="/categorys"
              onClick={(e) => e.preventDefault()}
            >
              <FaTags className="icon" />
              <span className="list">Categorys</span>
            </NavLink>
          </li>
        </div>

        {/* ================= INTERVIEWS ================= */}

        <div
          className={`content-list ${
            ['/AddInterview', '/AllInterviews'].includes(location.pathname)
              ? 'active'
              : ''
          }`}
          onClick={toggleInterview}
        >
          <li className="menu-item">

            <FaUserTie className="icon" />

            <span className="list">
              Interviews
            </span>

            <span className="text-sm">
              {isInterviewOpen ? (
                <FaAngleDown
                  style={{
                    position: 'absolute',
                    right: '80px',
                    top: '30px'
                  }}
                />
              ) : (
                <FaAngleRight
                  style={{
                    position: 'absolute',
                    right: '80px',
                    top: '30px'
                  }}
                />
              )}
            </span>

          </li>
        </div>

        {/* ================= INTERVIEW DROPDOWN ================= */}

        {isInterviewOpen && (
          <>
            {/* Add Interview */}

            <div
              className={`content-list ${
                location.pathname === '/AddInterview'
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleNavigation('/AddInterview')}
            >
              <li className="menu-item">
                <NavLink
                  to="/AddInterview"
                  onClick={(e) => e.preventDefault()}
                >
                  <FaPlusCircle className="icon" />

                  <span className="list">
                    Add Interview
                  </span>
                </NavLink>
              </li>
            </div>

            {/* All Interviews */}

            <div
              className={`content-list ${
                location.pathname === '/AllInterviews'
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleNavigation('/AllInterviews')}
            >
              <li className="menu-item">
                <NavLink
                  to="/AllInterviews"
                  onClick={(e) => e.preventDefault()}
                >
                  <FaListAlt className="icon" />

                  <span className="list">
                    All Interviews
                  </span>
                </NavLink>
              </li>
            </div>
          </>
        )}

        {/* ================= INSIGHTS ================= */}

        <div
          className={`content-list ${
            ['/AddInsight', '/AllInsights'].includes(location.pathname)
              ? 'active'
              : ''
          }`}
          onClick={toggleInsights}
        >
          <li className="menu-item">

            <FaLightbulb className="icon" />

            <span className="list">
              Insights
            </span>

            <span className="text-sm">
              {isInsightsOpen ? (
                <FaAngleDown
                  style={{
                    position: 'absolute',
                    right: '80px',
                    top: '30px'
                  }}
                />
              ) : (
                <FaAngleRight
                  style={{
                    position: 'absolute',
                    right: '80px',
                    top: '30px'
                  }}
                />
              )}
            </span>

          </li>
        </div>

        {/* ================= INSIGHTS DROPDOWN ================= */}

        {isInsightsOpen && (
          <>
            {/* Add Insight */}

            <div
              className={`content-list ${
                location.pathname === '/AddInsight'
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleNavigation('/AddInsight')}
            >
              <li className="menu-item">
                <NavLink
                  to="/AddInsight"
                  onClick={(e) => e.preventDefault()}
                >
                  <FaPlusCircle className="icon" />

                  <span className="list">
                    Add Insights
                  </span>
                </NavLink>
              </li>
            </div>

            {/* All Insights */}

            <div
              className={`content-list ${
                location.pathname === '/AllInsights'
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleNavigation('/AllInsights')}
            >
              <li className="menu-item">
                <NavLink
                  to="/AllInsights"
                  onClick={(e) => e.preventDefault()}
                >
                  <FaListAlt className="icon" />

                  <span className="list">
                    All Insights
                  </span>
                </NavLink>
              </li>
            </div>
          </>
        )}

        {/* ================= USER ROLES ================= */}

        <div
          className={`content-list ${
            location.pathname === '/users' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/users')}
        >
          <li className="menu-item">
            <NavLink
              to="/users"
              onClick={(e) => e.preventDefault()}
            >
              <FaUsersCog className="icon" />
              <span className="list">User Roles</span>
            </NavLink>
          </li>
        </div>

        {/* ================= TERMS ================= */}

        <div
          className={`content-list ${
            location.pathname === '/terms' ? 'active' : ''
          }`}
          onClick={() => handleNavigation('/terms')}
        >
          <li className="menu-item">
            <NavLink
              to="/terms"
              onClick={(e) => e.preventDefault()}
            >
              <FaFileContract className="icon" />

              <span className="list">
                Terms & Conditions
              </span>
            </NavLink>
          </li>
        </div>

      </div>

      {/* ================= MAIN CONTENT ================= */}

      <div className="main-content">

        <div className="header-container">

          {isDashboard && (
            <h1>
              Welcome to our Blog website!
            </h1>
          )}

          <div className="icon-group">

            <FaBell className="left-icon" />

            <ProfileDropdown />

            <div className="logout-wrapper">

              <FaSignInAlt
                className="left-icon"
                onClick={toggleLogoutDropdown}
              />

              {showLogout && (
                <div className="logout-dropdown">
                  <button onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}

            </div>

          </div>

        </div>

        <Outlet />

      </div>

    </div>
  );
}

export default Sidebar;