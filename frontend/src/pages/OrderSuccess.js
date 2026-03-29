import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import "../styles/OrderSuccess.css";
import { FaCheck, FaHome, FaTruck } from "react-icons/fa";

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const orderData = location.state || {};

  const {
    orderId,
    totalAmount,
    paymentMethod,
    expectedDelivery
  } = orderData;

  useEffect(() => {
    if (!orderId || !totalAmount) {
      navigate("/cart");
    }
  }, [orderId, totalAmount, navigate]);

  if (!orderId || !totalAmount) {
    return null;
  }

  return (
    <PublicLayout>
      <div className="success-page">
        <div className="success-bg-shape success-shape-1"></div>
        <div className="success-bg-shape success-shape-2"></div>

        <div className="success-container">
          <div className="success-card">
            <div className="success-badge-wrap">
              <div className="success-ring ring-one"></div>
              <div className="success-ring ring-two"></div>

              <div className="success-check-circle">
                <FaCheck />
              </div>
            </div>

            <h1 className="success-title">Order Confirmed</h1>
            <p className="success-subtitle">
              Your payment was successful and your delicious order is now being prepared.
            </p>

            <div className="success-info-grid">
              <div className="success-info-box">
                <span className="info-label">Order ID</span>
                <strong className="info-value">#{orderId}</strong>
              </div>

              <div className="success-info-box">
                <span className="info-label">Total Amount</span>
                <strong className="info-value">₹{totalAmount}</strong>
              </div>

              <div className="success-info-box">
                <span className="info-label">Payment Method</span>
                <strong className="info-value payment-text">
                  {paymentMethod || "N/A"}
                </strong>
              </div>

              <div className="success-info-box">
                <span className="info-label">Expected Delivery</span>
                <strong className="info-value small-value">
                  {expectedDelivery || "Will be updated soon"}
                </strong>
              </div>
            </div>

            <div className="success-message-box">
              <FaTruck className="truck-icon" />
              <p>
                Sit tight — your order is on the way to your doorstep.
              </p>
            </div>

            <div className="success-actions">
              <button className="home-btn" onClick={() => navigate("/")}>
                <FaHome /> Go Home
              </button>

              <button
                className="track-btn"
                onClick={() => navigate("/track-order", { state: { orderId } })}
              >
                <FaTruck /> Track Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default OrderSuccess;