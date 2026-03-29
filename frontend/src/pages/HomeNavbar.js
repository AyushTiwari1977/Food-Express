import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaShoppingCart,
  FaUser,
  FaUserShield,
  FaMapMarkedAlt,
  FaUtensils,
  FaHome,
  FaSignOutAlt,
  FaTags
} from "react-icons/fa";
import "../styles/HomeNavbar.css";
import Register from "../pages/Register"; // adjust path if needed



const HomeNavbar = () => {
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showProfileMenu, setShowProfileMenu] = useState(false); // profile popup visibility
  const navigate = useNavigate();

  useEffect(() => {
  const token = localStorage.getItem("access_token");
  if (token) setIsLoggedIn(true);
}, []);


  // 🔥 Fetch suggestions
  useEffect(() => {
    if (search.trim().length < 1) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      fetch(`http://127.0.0.1:8000/api/suggestions/?q=${search}`)
        .then(res => res.json())
        .then(data => setSuggestions(data))
        .catch(() => setSuggestions([]));
    }, 300); // debounce

    return () => clearTimeout(timer);
  }, [search]);

  // 🔍 Submit search
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!search.trim()) return;

    navigate(`/search?q=${search}`);
    setSuggestions([]);
  };

  // 👉 Click suggestion
  const handleSuggestionClick = (name) => {
    navigate(`/search?q=${name}`);
    setSearch("");
    setSuggestions([]);
  };

  // login
   const [showAuth, setShowAuth] = useState(false);

   const [isLoggedIn, setIsLoggedIn] = useState(false);

// Check login status on mount
useEffect(() => {
  const token = localStorage.getItem("access_token");
  setIsLoggedIn(!!token); // true if token exists
}, []);
  return (
  
    <nav className="home-navbar navbar navbar-expand-lg">
      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand fw-bold" to="/">
          <span className="logo-highlight">Food</span>Express
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">

          {/* Left Menu */}
          <ul className="navbar-nav me-auto gap-3">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                <FaHome /> Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/menu">
                <FaUtensils /> Menu
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/offers">
                <FaTags /> Offers
              </Link>
          </li>
          </ul>

          {/* 🔍 Search Box */}
          <div className="search-wrapper mx-auto">
            <form className="d-flex search-box" onSubmit={handleSubmit}>
              <input
                className="form-control"
                type="search"
                placeholder="Search food..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn search-btn" type="submit">
                <FaSearch />
              </button>
            </form>

            {/* 🔥 Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <ul className="search-suggestions">
                {suggestions.map((item) => (
                  <li
                    key={item.id}
                    onClick={() => handleSuggestionClick(item.item_name)}
                  >
                    <img
                      src={`http://127.0.0.1:8000${item.item_image}`}
                      alt={item.item_name}
                    />
                    <span>{item.item_name}</span>
                    <small>₹{item.item_price}</small>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Right Menu */}
          <ul className="navbar-nav ms-auto align-items-center gap-3">
            {!isLoggedIn && (
    <li className="nav-item">
      <button
        className="nav-link btn auth-trigger"
        onClick={() => setShowAuth(true)}
      >
        <FaUser /> Login / Register
      </button>
    </li>
  )}

  {isLoggedIn && (
    <li className="nav-item position-relative">
      <button
        className="nav-link btn profile-btn"
        onClick={() => setShowProfileMenu(!showProfileMenu)}
      >
        <FaUser /> Profile
      </button>

      {showProfileMenu && (
        <div className="profile-popup">
  <ul className="profile-menu">
    <li className="list">
      <Link to="/profile" onClick={() => setShowProfileMenu(false)}>
        👤 Manage Profile
      </Link>
    </li>

    

    <li>
      <Link className="list" to="/my-orders" onClick={() => setShowProfileMenu(false)}>
        📦 My Orders
      </Link>
    </li>

    <li className="divider"></li>

    

    <li className="list">
      <button
        className="logout-btn"
        onClick={() => {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("first_name");

           window.dispatchEvent(new CustomEvent('userLoggedOut'));
  
  setIsLoggedIn(false);
  setShowProfileMenu(false);
        }}
      >
        <FaSignOutAlt className="ms-1"/> Logout
      </button>
    </li>
  </ul>
</div>

      )}
    </li>
)}


            <li className="nav-item">
              <Link className="btn btn-outline-danger admin-btn" to="/admin">
                <FaUserShield /> Admin
              </Link>
            </li>

            <li className="nav-item">
              <Link  className="cart-icon" to="/cart">
                <FaShoppingCart />
                <span className="cart-badge">0</span>
              </Link>
            </li>
          </ul>

        </div>
      </div>
     {showAuth && (
  <Register
    isOpen={showAuth}
    onClose={() => setShowAuth(false)}
    setIsLoggedIn={setIsLoggedIn} // pass this
  />
)}


    </nav>
  );
};

export default HomeNavbar;
