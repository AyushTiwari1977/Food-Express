import React, { useEffect, useState } from "react";
import axios from "axios";
import PublicLayout from "../components/PublicLayout";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/TrackOrder.css";
import {
  FaBoxOpen,
  FaUtensils,
  FaTruck,
  FaCheckCircle,
  FaMapMarkerAlt
} from "react-icons/fa";

const TrackOrder = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const token = localStorage.getItem("access_token");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    if (!orderId) {
      navigate("/my-orders");
      return;
    }

    const fetchOrder = () => {
      axios
        .get(`http://127.0.0.1:8000/api/track-order/${orderId}/`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        .then((res) => {
          if (res.data.success) {
            setOrder(res.data.order);
          } else {
            navigate("/my-orders");
          }
        })
        .catch((err) => {
          console.error("Track order error:", err.response?.data || err.message);
        })
        .finally(() => setLoading(false));
    };

    fetchOrder(); // first time

    const interval = setInterval(() => {
      fetchOrder(); // auto refresh every 10 sec
    }, 10000);

    return () => clearInterval(interval);
  }, [token, orderId, navigate]);

  const getStepIndex = (status) => {
    switch (status) {
      case "Placed":
        return 1;
      case "Preparing":
        return 2;
      case "Out for Delivery":
        return 3;
      case "Delivered":
        return 4;
      default:
        return 1;
    }
  };

  const currentStep = order ? getStepIndex(order.status) : 1;

  if (loading) {
    return (
      <PublicLayout>
        <div className="track-order-container">
          <p className="track-loading">Loading order details...</p>
        </div>
      </PublicLayout>
    );
  }

  if (!order) return null;

  return (
    <PublicLayout>
      <div className="track-order-page">
        <div className="track-bg-shape track-shape-1"></div>
        <div className="track-bg-shape track-shape-2"></div>

        <div className="track-order-container">
          <h2 className="track-title">Track Order</h2>

          <div className="track-top-card">
            <div>
              <p className="track-label">Order ID</p>
              <h3>#{order.id}</h3>
            </div>

            <div>
              <p className="track-label">Payment</p>
              <h3 className="capitalize">{order.payment_method}</h3>
            </div>

            <div>
              <p className="track-label">Payment Status</p>
              <h3>{order.payment_status}</h3>
            </div>

            <div>
              <p className="track-label">Total</p>
              <h3>₹{order.total_amount}</h3>
            </div>

            <div>
              <p className="track-label">Status</p>
              <h3 className="status-text">{order.status}</h3>
            </div>
          </div>

          <div className="tracking-steps">
            <div className={`step ${currentStep >= 1 ? "active" : ""}`}>
              <div className="step-icon"><FaBoxOpen /></div>
              <p>Placed</p>
            </div>

            <div className={`step-line ${currentStep >= 2 ? "active" : ""}`}></div>

            <div className={`step ${currentStep >= 2 ? "active" : ""}`}>
              <div className="step-icon"><FaUtensils /></div>
              <p>Preparing</p>
            </div>

            <div className={`step-line ${currentStep >= 3 ? "active" : ""}`}></div>

            <div className={`step ${currentStep >= 3 ? "active" : ""}`}>
              <div className="step-icon"><FaTruck /></div>
              <p>Out for Delivery</p>
            </div>

            <div className={`step-line ${currentStep >= 4 ? "active" : ""}`}></div>

            <div className={`step ${currentStep >= 4 ? "active" : ""}`}>
              <div className="step-icon"><FaCheckCircle /></div>
              <p>Delivered</p>
            </div>
          </div>

          <div className="track-grid">
            <div className="track-card">
              <h3><FaMapMarkerAlt /> Delivery Address</h3>
              {order.address ? (
                <div className="address-info">
                  <p><strong>{order.address.name}</strong></p>
                  <p>{order.address.address_line}</p>
                  <p>
                    {order.address.city}, {order.address.state} - {order.address.pincode}
                  </p>
                </div>
              ) : (
                <p>No address found</p>
              )}
            </div>

            <div className="track-card">
              <h3>Expected Delivery</h3>
              <p className="eta-text">
                {order.expected_delivery || "Will be updated soon"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default TrackOrder;