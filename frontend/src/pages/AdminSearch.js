import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import '../styles/AdminSearch.css';
import {
  FaSearch,
  FaReceipt,
  FaUser,
  FaUtensils,
  FaEye,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';

const ITEMS_PER_PAGE = 6;

const AdminSearch = () => {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');

      const { data } = await axios.get('http://127.0.0.1:8000/api/admin/orders/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('Orders API data:', data);
      setOrders(data || []);
    } catch (error) {
      console.error('Search fetch error:', error);
      console.log('Backend response:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const getFoodText = (order) => {
    const foods = order.food_names || order.food_name || [];
    if (Array.isArray(foods)) return foods.join(', ');
    return foods || 'No items';
  };

  const highlightText = (text, search) => {
    if (!search?.trim()) return text;
    if (!text) return '';

    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = String(text).split(new RegExp(`(${escaped})`, 'gi'));

    return parts.map((part, index) =>
      part.toLowerCase() === search.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        <React.Fragment key={index}>{part}</React.Fragment>
      )
    );
  };

  const filteredResults = useMemo(() => {
    const search = query.trim().toLowerCase();

    return orders.filter((order) => {
      const orderId = String(order.id || '');
      const customerName = (
        order.customer_name ||
        order.name ||
        order.user_name ||
        order.user?.username ||
        ''
      ).toLowerCase();

      const customerEmail = (
        order.customer_email ||
        order.email ||
        order.user?.email ||
        order.customer?.email ||
        ''
      ).toLowerCase();

      const status = (order.status || '').toLowerCase();
      const itemNames = getFoodText(order).toLowerCase();

      const matchesStatus =
        statusFilter === 'all' || status === statusFilter.toLowerCase();

      const matchesSearch =
        !search ||
        orderId.includes(search) ||
        customerName.includes(search) ||
        customerEmail.includes(search) ||
        status.includes(search) ||
        itemNames.includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [orders, query, statusFilter]);

  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredResults.slice(start, end);
  }, [filteredResults, currentPage]);

  return (
    <AdminLayout>
      <div className="admin-search-page">
        <div className="search-header">
          <h1>Admin Search</h1>
          <p>Search orders by order ID, customer, email, food item, or status.</p>
        </div>

        <div className="search-controls">
          <div className="search-box-wrap">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="status-filter-dropdown"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="placed">Placed</option>
            <option value="preparing">Preparing</option>
            <option value="out for delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="search-stats">
          <div className="search-stat-card">
            <FaReceipt />
            <span>Total Results: {filteredResults.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="search-empty">Loading search data...</div>
        ) : filteredResults.length === 0 ? (
          <div className="search-empty">No matching records found.</div>
        ) : (
          <>
            <div className="search-results-grid">
              {paginatedResults.map((order) => {
                const customerName =
                  order.customer_name ||
                  order.name ||
                  order.user_name ||
                  order.user?.username ||
                  'N/A';

                const customerEmail =
                  order.customer_email ||
                  order.email ||
                  order.user?.email ||
                  order.customer?.email ||
                  'No email';

                const foodText = getFoodText(order);

                return (
                  <div className="search-result-card" key={order.id}>
                    <div className="result-top">
                      <h3>{highlightText(`#ORD-${order.id}`, query)}</h3>
                      <span className={`status-badge ${(order.status || '').toLowerCase()}`}>
                        {highlightText(order.status || 'Pending', query)}
                      </span>
                    </div>

                    <div className="result-row">
                      <FaUser />
                      <span>{highlightText(customerName, query)}</span>
                    </div>

                    <div className="result-row">
                      <FaSearch />
                      <span>{highlightText(customerEmail, query)}</span>
                    </div>

                    <div className="result-row">
                      <FaUtensils />
                      <span>{highlightText(foodText, query)}</span>
                    </div>

                    <div className="result-footer">
                      <strong>₹{parseFloat(order.total_amount || 0).toLocaleString()}</strong>
                      <small>{new Date(order.created_at).toLocaleDateString()}</small>
                    </div>

                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <FaEye /> View Details
                    </button>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="pagination-wrap">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  <FaChevronLeft /> Prev
                </button>

                <span className="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next <FaChevronRight />
                </button>
              </div>
            )}
          </>
        )}

        {selectedOrder && (
          <div className="order-modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="order-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Order Details</h2>
                <button className="modal-close-btn" onClick={() => setSelectedOrder(null)}>
                  ×
                </button>
              </div>

              <div className="modal-body">
                <p><strong>Order ID:</strong> #ORD-{selectedOrder.id}</p>
                <p><strong>Customer:</strong> {selectedOrder.customer_name || 'N/A'}</p>
                <p><strong>Email:</strong> {selectedOrder.customer_email || 'No email'}</p>
                <p><strong>Status:</strong> {selectedOrder.status || 'Pending'}</p>
                <p><strong>Payment Status:</strong> {selectedOrder.payment_status || 'Pending'}</p>
                <p><strong>Total Amount:</strong> ₹{parseFloat(selectedOrder.total_amount || 0).toLocaleString()}</p>
                <p><strong>Created At:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                <p><strong>Food Items:</strong> {getFoodText(selectedOrder)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSearch;