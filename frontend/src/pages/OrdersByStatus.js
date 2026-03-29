import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import '../styles/orders.css';

const OrdersByStatus = () => {
  const { status } = useParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortByDate, setSortByDate] = useState('newest');

  const statusTitles = {
    delivered: 'Delivered Orders',
    placed: 'Confirmed Orders',
    cancelled: 'Cancelled Orders',
    preparing: 'Preparing Orders',
    pending: 'Pending Orders',
  };

  useEffect(() => {
    fetchOrders();
  }, [status]);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('access');

      const { data } = await axios.get('http://127.0.0.1:8000/api/admin/orders/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const baseFilteredOrders =
        status && status !== 'all'
          ? (data || []).filter(
              (order) => (order.status || '').toLowerCase() === status.toLowerCase()
            )
          : data || [];

      const debug = `Total: ${data?.length || 0}, Base Filtered: ${baseFilteredOrders.length}, URL status: "${status}", Sample statuses: ${JSON.stringify(
        (data || []).slice(0, 5).map((o) => o.status)
      )}`;
      setDebugInfo(debug);

      setOrders(baseFilteredOrders);
      setStatusFilter('all');
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const displayedOrders = useMemo(() => {
    let filtered = [...orders];

    if (searchTerm.trim()) {
      filtered = filtered.filter((order) => {
        const orderId = String(order.id || '');
        const customerName = (order.customer_name || '').toLowerCase();
        const customerEmail = (order.customer_email || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        return (
          orderId.includes(search) ||
          customerName.includes(search) ||
          customerEmail.includes(search)
        );
      });
    }

    if (paymentFilter !== 'all') {
      filtered = filtered.filter(
        (order) => (order.payment_status || '').toLowerCase() === paymentFilter.toLowerCase()
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(
        (order) => (order.status || '').toLowerCase() === statusFilter.toLowerCase()
      );
    }

    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);

      return sortByDate === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  }, [orders, searchTerm, paymentFilter, statusFilter, sortByDate]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="loading">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="orders-page">
        <div className="page-header">
          <h1>
            {statusTitles[status] || 'Orders'}
            <span className="badge">{displayedOrders.length}</span>
          </h1>
          <button onClick={fetchOrders} className="refresh-btn">
            ⟳
          </button>
        </div>

        <div
          style={{
            background: '#f0f9ff',
            padding: '1rem',
            marginBottom: '1rem',
            fontSize: '0.9rem',
            color: '#0369a1',
            borderRadius: '10px',
          }}
        >
          🔍 {debugInfo}
        </div>

        <div className="orders-filters">
          <div className="filter-group">
            <input
              type="text"
              placeholder="Search by order ID, customer name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="placed">Confirmed</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="preparing">Preparing</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="filter-group">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Payment Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="filter-group">
            <select
              value={sortByDate}
              onChange={(e) => setSortByDate(e.target.value)}
              className="filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {displayedOrders.length === 0 ? (
          <div className="empty-state">
            No orders found
            <br />
            <small>Try changing filters or check debug info above</small>
          </div>
        ) : (
          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {displayedOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#ORD-{order.id}</td>
                    <td>
                      <div>
                        <strong>{order.customer_name || 'N/A'}</strong>
                        <br />
                        <small>{order.customer_email || ''}</small>
                      </div>
                    </td>
                    <td>{(order.items || []).length} items</td>
                    <td>₹{parseFloat(order.total_amount || 0).toLocaleString()}</td>
                    <td>
                      <span className={`status-badge ${(order.status || '').toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`payment-badge ${
                          (order.payment_status || 'pending').toLowerCase()
                        }`}
                      >
                        {order.payment_status || 'Pending'}
                      </span>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default OrdersByStatus;