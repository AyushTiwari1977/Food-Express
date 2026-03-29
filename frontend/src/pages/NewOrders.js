import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import '../styles/orders.css';

const NewOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNewOrders = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('access');
      if (!token) {
        setError('Please login as admin first');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://127.0.0.1:8000/api/admin/orders/', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const allOrders = Array.isArray(response.data) ? response.data : [];
      const newOrders = allOrders.filter(order => 
        order.status === 'Placed' || order.status?.toLowerCase() === 'placed'
      );
      
      const safeOrders = newOrders.map(order => ({
        ...order,
        items: Array.isArray(order.items) ? order.items : [],
        customer_name: order.customer_name || order.user?.username || 'Unknown'
      }));
      
      setOrders(safeOrders);
    } catch (err) {
      console.error('Error:', err);
      if (err.response?.status === 401) {
        setError('Admin login required');
      } else {
        setError('Failed to load orders');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('access');
      await axios.patch(`http://127.0.0.1:8000/api/admin/orders/${orderId}/`, 
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNewOrders();
    } catch (err) {
      alert('Failed to update');
    }
  };

  useEffect(() => {
    fetchNewOrders();
  }, []);

  if (loading) return (
    <AdminLayout>
      <div style={{padding: '4rem', textAlign: 'center'}}>
        <div>Loading new orders...</div>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div style={{padding: '2rem', maxWidth: '1400px', margin: '0 auto'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '2rem'}}>
          <h1>New Orders <span style={{background: '#3b82f6', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '9999px'}}>{orders.length}</span></h1>
          <button onClick={fetchNewOrders} style={{padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer'}}>
            ⟳ Refresh
          </button>
        </div>

        {error && (
          <div style={{background: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem'}}>
            {error} <button onClick={fetchNewOrders} style={{marginLeft: '1rem', background: '#3b82f6', color: 'white', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', cursor: 'pointer'}}>Retry</button>
          </div>
        )}

        {orders.length === 0 && !error ? (
          <div style={{textAlign: 'center', padding: '4rem 2rem', color: '#6b7280'}}>
            <h3>🎉 No new orders!</h3>
            <p>You're all caught up. Great job!</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} style={{
              border: '1px solid #e5e7eb',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              background: 'white',
              marginBottom: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                <span style={{fontWeight: '700', color: '#1f2937'}}>
                  #ORD-{order.id.toString().padStart(4, '0')}
                </span>
                <span style={{background: '#fef3c7', color: '#92400e', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600'}}>
                  Placed
                </span>
              </div>
              
              <div style={{fontWeight: '600', color: '#374151', marginBottom: '1rem'}}>
                {order.customer_name}
              </div>
              
              <div style={{marginBottom: '1.5rem'}}>
                {order.items.length > 0 ? (
                  order.items.map((item, idx) => (
                    <div key={item.id || idx} style={{
                      padding: '0.5rem 0',
                      borderBottom: '1px solid #f3f4f6',
                      color: '#6b7280',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}>
                      <span>{item.food_name || item.food?.item_name || 'Item'}</span>
                      <span>×{item.quantity} @ ₹{parseFloat(item.price || 0).toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  <div style={{color: '#9ca3af', padding: '0.5rem 0'}}>No items available</div>
                )}
              </div>
              
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div style={{fontSize: '1.25rem', fontWeight: '700', color: '#059669'}}>
                  ₹{parseFloat(order.total_amount || 0).toLocaleString()}
                </div>
                <div style={{display: 'flex', gap: '0.5rem'}}>
                  <button 
                    onClick={() => updateStatus(order.id, 'Preparing')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#dbeafe',
                      color: '#1e40af',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    👨‍🍳 Preparing
                  </button>
                  <button 
                    onClick={() => updateStatus(order.id, 'Cancelled')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#fee2e2',
                      color: '#991b1b',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
};

export default NewOrders;
