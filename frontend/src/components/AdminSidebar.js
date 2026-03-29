import React, { useState ,useEffect} from 'react'
import axios from 'axios';
import '../styles/sidebar.css'
import { Link, useLocation } from 'react-router-dom';
import {
  FaChartBar, FaChevronDown, FaChevronUp, FaEdit, FaPizzaSlice,
  FaReceipt, FaSearch, FaStar, FaThLarge, FaUser, FaClock
} from 'react-icons/fa';

const AdminSidebar = () => {
  const [openMenus, setOpenMenus] = useState({
    category: false,
    food: false,
    orders: false,
  });

  const location = useLocation();

  const toggleMenu = (menu) => {
    setOpenMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  const active = (path) => location.pathname === path ? 'active' : '';



  const [profileImage, setProfileImage] = useState(null);

useEffect(() => {
  fetchProfile();
}, []);

const fetchProfile = async () => {
  try {
    const token = localStorage.getItem('access');
    const res = await axios.get('http://127.0.0.1:8000/api/admin/profile/', {
      headers: { Authorization: `Bearer ${token}` },
    });

    setProfileImage(res.data.profile_image);
  } catch (err) {
    console.error(err);
  }
};


const handleUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('profile_image', file);

  try {
    const token = localStorage.getItem('access');

    const res = await axios.post(
      'http://127.0.0.1:8000/api/admin/profile/',
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    setProfileImage(res.data.profile_image);
  } catch (err) {
    console.error('Upload error:', err);
  }
};

  return (
    <div className="admin-sidebar">
      <div className="sidebar-header">
        <label htmlFor="profileUpload" className="profile-upload-wrapper">
          <img
            src={
              profileImage
                ? profileImage.startsWith('http')
                  ? profileImage
                  : `http://127.0.0.1:8000${profileImage}`
                : '/images/Admin-png.png'
            }
            alt="Admin"
            className="admin-profile-img"
          />

          <div className="profile-overlay">
            <span className="upload-icon">📷</span>
          </div>
        </label>

        <input
          type="file"
          id="profileUpload"
          style={{ display: 'none' }}
          onChange={handleUpload}
        />

        <h6>Admin Panel</h6>
      </div>

      <div className="sidebar-menu">
        <Link to="/admin-dashboard" className={`menu-item ${active('/admin-dashboard')}`}>
          <FaThLarge /> Dashboard
        </Link>

        <Link to="/admin/users" className={`menu-item ${active('/admin/users')}`}>
          <FaUser /> Reg Users
        </Link>

        {/* Category */}
        <button className="menu-item" onClick={() => toggleMenu('category')}>
          <span><FaEdit /> Food Category</span>
          {openMenus.category ? <FaChevronUp /> : <FaChevronDown />}
        </button>
        <div className={`submenu ${openMenus.category ? 'show' : ''}`}>
          <Link to="/admin/add-category" className={active('/admin/add-category')}>Add Category</Link>
          <Link to="/admin/manage-category" className={active('/admin/manage-category')}>Manage Category</Link>
        </div>

        {/* Food */}
        <button className="menu-item" onClick={() => toggleMenu('food')}>
          <span><FaPizzaSlice /> Food Items</span>
          {openMenus.food ? <FaChevronUp /> : <FaChevronDown />}
        </button>
        <div className={`submenu ${openMenus.food ? 'show' : ''}`}>
          <Link to="/admin/add-food" className={active('/admin/add-food')}>Add Food</Link>
          <Link to="/admin/manage-food" className={active('/admin/manage-food')}>Manage Food</Link>
        </div>

        {/* Orders - FIXED WITH ROUTES */}
        <button className="menu-item" onClick={() => toggleMenu('orders')}>
          <span><FaReceipt /> Orders</span>
          {openMenus.orders ? <FaChevronUp /> : <FaChevronDown />}
        </button>
        <div className={`submenu ${openMenus.orders ? 'show' : ''}`}>
          <Link to="/admin/orders/new" className={active('/admin/orders/new')}>New Orders</Link>
          <Link to="/admin/orders/all" className={active('/admin/orders/all')}>All Orders</Link>
          {/* <Link to="/admin/orders/delivered" className={active('/admin/orders/delivered')}>Delivered</Link>
          <Link to="/admin/orders/confirmed" className={active('/admin/orders/confirmed')}>Confirmed</Link>
          <Link to="/admin/orders/cancelled" className={active('/admin/orders/cancelled')}>Cancelled</Link> */}
        </div>

        {/* <Link to="/admin/reports" className={`menu-item ${active('/admin/reports')}`}>
          <FaChartBar /> B/W Date Report
        </Link> */}

        <Link to="/Analytics" className={`menu-item ${active('/admin/analytics')}`}>
          <FaChartBar /> Analytics
        </Link>

        <Link to="/admin/search" className={`menu-item ${active('/admin/search')}`}>
          <FaSearch /> Search
        </Link>

        <Link to="/admin/reviews" className={`menu-item ${active('/admin/reviews')}`}>
          <FaStar /> Reviews
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;
