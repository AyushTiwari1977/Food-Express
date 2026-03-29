import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';  // ✅ ADDED
import axios from 'axios';
import { toast } from 'react-toastify';          // ✅ ADDED
import AdminLayout from '../components/AdminLayout';
import '../styles/adminDashboard.css';
import {
  FaUsers, FaShoppingCart, FaUtensils, FaDollarSign, FaChartLine,
  FaBox, FaClock, FaStar, FaEye, FaFileInvoiceDollar, FaChartBar, FaUserCheck,
} from 'react-icons/fa';



const AdminDashboard = () => {
  const navigate = useNavigate();  // ✅ NAVIGATION

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalFoods: 0,
    pendingOrders: 0,
    newUsersToday: 0,
    topFood: null,
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adminProfile, setAdminProfile] = useState(null);

  useEffect(() => {
  fetchDashboardStats();
  fetchAdminProfile();
}, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('access');
      if (!token) {
        setError('Access token not found. Please login first.');
        return;
      }

      const [usersRes, ordersRes, foodsRes, revenueRes] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/admin/users/', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://127.0.0.1:8000/api/admin/orders/', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://127.0.0.1:8000/api/admin/foods/', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://127.0.0.1:8000/api/admin/revenue/', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const users = usersRes.data;
      const orders = ordersRes.data;
      const foods = foodsRes.data;
      const revenueData = revenueRes.data;
      
      setStats({
        totalUsers: users.length,
        totalOrders: revenueData.total_orders || orders.length,
        totalRevenue: revenueData.total_revenue || 0,
        totalFoods: foods.length,
        pendingOrders: revenueData.pending_orders_count || 0,
        newUsersToday: users.filter(u => 
          new Date(u.date_joined).toDateString() === new Date().toDateString()
        ).length,
        topFood: foods[0],
        recentOrders: orders
      });

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.response?.data?.detail || 'Failed to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };


const fetchAdminProfile = async () => {
  try {
    const token = localStorage.getItem('access');
    console.log('Access token:', token);

    const { data } = await axios.get('http://127.0.0.1:8000/api/admin/profile/', {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('Admin profile data:', data);
    setAdminProfile(data);
  } catch (err) {
    console.error('Profile fetch error:', err);
    console.log('Backend response:', err.response?.data);
  }
};

  // ✅ QUICK ACTIONS - FULLY FUNCTIONAL
  const handleQuickAction = (action) => {
    switch(action) {
      case 'users':
        navigate('/admin/users');
        toast.success('👥 Navigating to Users...');
        break;
      case 'orders':
        navigate('/admin/orders/all');
        toast.success('📋 Navigating to Orders...');
        break;
      case 'foods':
        navigate('/manage-food');
        toast.success('🍕 Navigating to Menu Items...');
        break;
      case 'analytics':
        navigate('/Analytics');
        toast.info('📊 Analytics coming soon!');
        break;
      default:
        toast.error('Action not configured');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="dashboard-loading">
          <div className="loader"></div>
          <p>Loading dashboard...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        {/* Header */}
        {/* Header */}
<div className="dashboard-header">
  <div>
    <p className="dashboard-label">Welcome back, Admin</p>
    <h1 className="dashboard-title">Dashboard Overview</h1>
    <p className="dashboard-subtitle">
      Monitor your restaurant's performance and manage operations in real-time.
    </p>
  </div>
  <button className="refresh-dashboard-btn" onClick={fetchDashboardStats}>
    <FaChartLine /> Refresh Stats
  </button>
</div>

{/* Admin Profile Card */}
<div className="admin-profile-card">
  <div className="admin-profile-left">
    <img
  src={
    adminProfile?.profile_image
      ? adminProfile.profile_image.startsWith('http')
        ? adminProfile.profile_image
        : `http://127.0.0.1:8000${adminProfile.profile_image}`
      : '/images/Admin-png.png'
  }
  alt="Admin"
  className="admin-dashboard-profile-img"
/>

    <div>
      <h3>
        {adminProfile?.first_name || adminProfile?.last_name
          ? `${adminProfile?.first_name || ''} ${adminProfile?.last_name || ''}`.trim()
          : adminProfile?.username || 'Admin'}
      </h3>
      <p>{adminProfile?.email || 'No email added'}</p>
      <p>{adminProfile?.phone_number ? adminProfile.phone_number : 'Add phone number'}</p>
    </div>
  </div>

  <button
    className="edit-admin-btn"
    onClick={() => navigate('/admin/profile')}
  >
    Edit Profile
  </button>
</div>



        {/* Main Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card revenue-card">
            <div className="stat-icon revenue-icon">
              <FaDollarSign />
            </div>
            <div>
              <h3>₹{stats.totalRevenue.toLocaleString()}</h3>
              <p>Total Revenue</p>
            </div>
          </div>

          <div className="stat-card orders-card">
            <div className="stat-icon orders-icon">
              <FaShoppingCart />
            </div>
            <div>
              <h3>{stats.totalOrders}</h3>
              <p>Total Orders</p>
            </div>
          </div>

          <div className="stat-card users-card">
            <div className="stat-icon users-icon">
              <FaUsers />
            </div>
            <div>
              <h3>{stats.totalUsers}</h3>
              <p>Total Customers</p>
            </div>
          </div>

          <div className="stat-card foods-card">
            <div className="stat-icon foods-icon">
              <FaUtensils />
            </div>
            <div>
              <h3>{stats.totalFoods}</h3>
              <p>Menu Items</p>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="secondary-stats">
          <div className="stat-card pending-orders">
            <div className="stat-icon pending-icon">
              <FaClock />
            </div>
            <div>
              <h3>{stats.pendingOrders}</h3>
              <p>Pending Orders</p>
            </div>
          </div>

          <div className="stat-card new-users">
            <div className="stat-icon new-users-icon">
              <FaUserCheck />
            </div>
            <div>
              <h3>{stats.newUsersToday}</h3>
              <p>New Today</p>
            </div>
          </div>

          {stats.topFood && (
            <div className="stat-card top-food">
              <div className="stat-icon top-food-icon">
                <FaStar />
              </div>
              <div>
                <h3>{stats.topFood.item_name || stats.topFood.name}</h3>
                <p>Top Selling</p>
              </div>
            </div>
          )}
        </div>

        {/* ✅ QUICK ACTIONS - NOW FULLY FUNCTIONAL */}
        <div className="quick-actions">
          <h3>⚡ Quick Actions</h3>
          <div className="actions-grid">
            <button 
              className="action-card users-action"
              onClick={() => handleQuickAction('users')}
            >
              <FaUsers />
              <span>Manage Users</span>
            </button>
            
            <button 
              className="action-card orders-action"
              onClick={() => handleQuickAction('orders')}
            >
              <FaFileInvoiceDollar />
              <span>View Orders</span>
            </button>
            
            <button 
              className="action-card foods-action"
              onClick={() => handleQuickAction('foods')}
            >
              <FaUtensils />
              <span>Menu Items</span>
            </button>
            
            <button 
              className="action-card analytics-action"
              onClick={() => handleQuickAction('analytics')}
            >
              <FaChartBar />
              <span>Analytics</span>
            </button>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="recent-orders-section">
          <h3>Recent Orders</h3>
          <div className="orders-table-wrapper">
            <table className="recent-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer_name || order.user?.username || 'N/A'}</td>
                    <td>₹{(order.total_amount || order.total || 0).toLocaleString()}</td>
                    <td>
                      <span className={`status-badge ${order.status?.toLowerCase()}`}>
                        {order.status || 'Unknown'}
                      </span>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {error && (
          <div className="error-box">
            <p>{error}</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
