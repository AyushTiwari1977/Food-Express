import React from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaTwitter, FaEnvelope, FaPhone } from "react-icons/fa";
import "../styles/Footer.css";

const Footer = () => {
  return (
    <footer className="footer bg-dark text-white pt-5">
      <div className="container">

        <div className="row">

          {/* Company Info */}
          <div className="col-md-4 mb-4">
            <h5 className="fw-bold logo-footer"><span className="logo-highlight">Food</span>Express</h5>
            <p>Delivering your favorite meals right at your doorstep. Fresh, fast, and delicious!</p>
            <div className="social-icons mt-3">
              <a href="#" className="text-white me-3"><FaFacebookF/></a>
              <a href="#" className="text-white me-3"><FaInstagram/></a>
              <a href="#" className="text-white me-3"><FaTwitter/></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-md-2 mb-4">
            <h6 className="fw-bold mb-3">Quick Links</h6>
            <ul className="list-unstyled">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/menu" className="footer-link">Menu</Link></li>
              <li><Link to="/track-order" className="footer-link">Track</Link></li>
              <li><Link to="/register" className="footer-link">Register</Link></li>
              <li><Link to="/admin" className="footer-link">Admin</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-md-3 mb-4">
            <h6 className="fw-bold mb-3">Contact Us</h6>
            <p><FaEnvelope className="me-2"/> support@foodexpress.com</p>
            <p><FaPhone className="me-2"/> +91 9876543210</p>
          </div>

          {/* Newsletter */}
          <div className="col-md-3 mb-4">
            <h6 className="fw-bold mb-3">Newsletter</h6>
            <p>Subscribe for latest offers and updates</p>
            <div className="d-flex">
              <input type="email" className="form-control me-2" placeholder="Email"/>
              <button className="btn btn-primary">Subscribe</button>
            </div>
          </div>

        </div>

        <hr className="bg-light"/>
        <p className="text-center mb-0 pb-3 d-flex align-items-center justify-content-center">
  &copy; {new Date().getFullYear()} FoodExpress. Created By{" "}
  <a
    href="https://ayush04-x-protfolio.netlify.app/"
    target="_blank"
    rel="noopener noreferrer"
    className="p-1 portfolio-link"
  >
    <span className="name fw-bold">Ayush</span>{" "}
    <span className="title fw-bold">Tiwari</span>
  </a>{" "}
  All rights reserved.
</p>

      </div>
    </footer>
  );
};

export default Footer;
