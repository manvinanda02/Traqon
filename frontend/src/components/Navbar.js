import React from 'react';
import './Navbar.css';
import { NavLink, Link } from "react-router-dom";


function Navbar() {
  return (
    <nav className="navbar">
      <div className="left-group">
        <div className="logo">
          <a
            href="/"
            onClick={e => {
              e.preventDefault();
              window.location.href = '/';
              window.location.reload();
            }}
            style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}
          >
            <img src="/img/traqon-logo.png" alt="Traqon Logo" className="logo-img" />
            <span className="brand-name">Traqon</span>
          </a>
        </div>
        <div className="nav-links">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
            <NavLink className="nav-link" to="/" end>Home</NavLink>
            </li>
            <li className="nav-item">
            <NavLink className="nav-link" to="/contact">Contact</NavLink>
            </li>
            <li className="nav-item">
            <NavLink className="nav-link" to="/apply">Apply</NavLink>
            </li>
          </ul>

        </div>
      </div>
      <button type="button" className="btn btn-primary"><Link to="/login">Login</Link></button>
    </nav>

  );
}

export default Navbar;
