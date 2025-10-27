import React from 'react';
import './Footer.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebookF, faTwitter, faWhatsapp, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { faMapMarkerAlt, faPhone, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-col">
          <h2 className="brand">
            <img src="/img/traqon-logo.png" alt="Traqon Logo" className="logo-img" /> Traqon
          </h2>
          <p>We provide advanced fleet management solutions with GPS, SIM-based tracking, FASTag monitoring, and AI-powered route optimization. Designed for logistics companies and fleet managers, our platform boosts efficiency, security, and cost-effectiveness with real-time insights and intelligent automation for seamless operations.</p>
        </div>

        <div className="footer-col">
          <h4>Services & Resources</h4>
          <ul>
            <li><Link to="/login">Vehicle Tracking</Link></li>
            <li><Link to="/login">FASTag Monitoring</Link></li>
            <li><Link to="/login">Shipment Management</Link></li>
            <li><Link to="/login">History & Reports</Link></li>
            <li><Link to="/contact">Support & Help</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/apply">Apply Now</Link></li>
            <li><Link to="/login">User Login</Link></li>
            <li><Link to="/login/admin">Admin Login</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact Info</h4>
          <div className="contact-info">
            <p><FontAwesomeIcon icon={faMapMarkerAlt} /> Unit 3B, 4 Bakul Bagan Row, Kolkata - 700025</p>
            <p><FontAwesomeIcon icon={faPhone} /> +91-1234567899</p>
            <p><FontAwesomeIcon icon={faEnvelope} /> traqon@gmail.com</p>
          </div>
          <div className="socials">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faFacebookF} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faTwitter} />
            </a>
            <a href="https://wa.me/919555900700" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faWhatsapp} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faInstagram} />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>Copyright © {new Date().getFullYear()} Traqon | All Rights Reserved</p>
        <div className="bottom-links">
        <span>Sustainability</span>
          <span>Privacy Policy</span>
          <span>Cookies Policy</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
