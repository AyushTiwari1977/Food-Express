import React, { useEffect, useState } from "react";
import axios from "axios";
import PublicLayout from "../components/PublicLayout";
import { useNavigate } from "react-router-dom";
import "../styles/MyOrders.css";
import { FaClipboardList, FaTruck, FaRedoAlt } from "react-icons/fa";

const MyOrders = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("access_token");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    axios
      .get("http://127.0.0.1:8000/api/my-orders/", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((res) => {
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      })
      .catch((err) => {
        console.error("My orders error:", err.response?.data || err.message);
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="my-orders-container">
          <p className="orders-loading">Loading your orders...</p>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="my-orders-page">
        <div className="orders-bg-shape orders-shape-1"></div>
        <div className="orders-bg-shape orders-shape-2"></div>

        <div className="my-orders-container">
          <h2 className="orders-title">My Orders</h2>

          {orders.length === 0 ? (
            <div className="empty-orders-card">
              <FaClipboardList className="empty-orders-icon" />
              <h3>No Orders Yet</h3>
              <p>You have not placed any orders yet.</p>
              <button onClick={() => navigate("/menu")}>Browse Menu</button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order.id}>
                  <div className="order-card-top">
                    <div>
                      <p className="order-label">Order ID</p>
                      <h3>#{order.id}</h3>
                    </div>

                    <div>
                      <p className="order-label">Status</p>
                      <span className={`status-badge ${order.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {order.status}
                      </span>
                    </div>

                    <div>
                      <p className="order-label">Payment</p>
                      <h4 className="capitalize">{order.payment_method}</h4>
                    </div>

                    <div>
                      <p className="order-label">Total</p>
                      <h4>₹{order.total_amount}</h4>
                    </div>
                  </div>

                  <div className="order-items-preview">
                    {order.items.slice(0, 2).map((item, index) => (
                      <div className="preview-item" key={index}>
                        <img
                          src={`http://127.0.0.1:8000${item.food_image}`}
                          alt={item.food_name}
                        />
                        <div>
                          <h5>{item.food_name}</h5>
                          <p>₹{item.price} × {item.quantity}</p>
                        </div>
                      </div>
                    ))}

                    {order.items.length > 2 && (
                      <p className="more-items-text">+{order.items.length - 2} more items</p>
                    )}
                  </div>

                  <div className="order-card-bottom">
                    <button
                      className="track-order-btn"
                      onClick={() => navigate(`/track-order/${order.id}`)}
                    >
                      <FaTruck /> Track Order
                    </button>

                    <button
                      className="reorder-btn"
                      onClick={() => navigate("/menu")}
                    >
                      <FaRedoAlt /> Reorder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
};

export default MyOrders;