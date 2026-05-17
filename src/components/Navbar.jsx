import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSignOut() {
    signOut();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-text">Issue Tracker</span>
        </Link>

        <nav className="navbar-nav">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Reports
          </Link>

          {user ? (
            <>
              <Link
                to="/new"
                className={`nav-link nav-link-cta ${location.pathname === '/new' ? 'active' : ''}`}
              >
                + New Report
              </Link>
              <button className="nav-btn-signout" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className={`nav-link nav-link-cta ${location.pathname === '/auth' ? 'active' : ''}`}
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
