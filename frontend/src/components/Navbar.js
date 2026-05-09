import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath = user?.role === 'author' ? '/author/dashboard' : '/editor/dashboard';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={dashboardPath} className="navbar-brand">
          <span className="brand-icon">✦</span>
          ContentFlow
        </Link>

        <div className="navbar-right">
          <div className="user-info">
            <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
