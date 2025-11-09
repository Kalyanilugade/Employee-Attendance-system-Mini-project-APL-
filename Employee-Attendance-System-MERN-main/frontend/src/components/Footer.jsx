import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaTwitter, FaLinkedin, FaFacebook } from "react-icons/fa";
import "./Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <div className="logo-section">
            <Link to={"/"} className="footer-logo">
              <span className="footer-logo-icon">🕒</span>
              <span className="footer-logo-text">Attendify</span>
            </Link>
          </div>
          <p className="footer-description">
            Empowering organizations with smart attendance tracking.<br />
            &copy; {currentYear} Attendify. All rights reserved.
          </p>
        </div>

        <div className="footer-section">
          
          <ul className="footer-links">
            <li><a href="/">Overview</a></li>
            <li><a href="/admin">Admin Dashboard</a></li>
            <li><a href="/login">Sign In</a></li>
            <li><a href="/register">Sign Up</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Connect With Us</h4>
          <div className="social-icons">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer"><FaGithub /></a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
