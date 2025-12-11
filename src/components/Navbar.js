import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Time Tracking
        </Link>
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">Dashboard</Link>
          <Link to="/time-reports" className="navbar-link">Time Reports</Link>
          <Link to="/projects" className="navbar-link">Projects</Link>
          {isAdmin() && (
            <>
              <Link to="/users" className="navbar-link">Users</Link>
              <Link to="/reports" className="navbar-link">All Reports</Link>
            </>
          )}
        </div>
        <div className="navbar-user">
          <span className="user-info">
            {user.firstName} {user.lastName} ({user.role})
          </span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
