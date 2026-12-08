import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cards from './cards';  
import './dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('user');
    if (!isLoggedIn) {
      navigate('/'); 
    }
  }, [navigate]);

  return (
    <div className="dashboard-container">
      <Cards />
    </div>
  );
}

export default Dashboard;
