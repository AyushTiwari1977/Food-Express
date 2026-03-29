import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import "../styles/Payment.css";
import {
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaCreditCard,
  FaStar
} from "react-icons/fa";
import axios from "axios";

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("access_token");

  const stateData = location.state || {};
  const items = stateData.items || [];
  const total = stateData.total || 0;
  const address = stateData.address || null;
  const foodId = stateData.foodId || null;

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placingOrder, setPlacingOrder] = useState(false);

  const handleOnlinePayment = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/create-razorpay-order/",
        { total_amount: total },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!res.data.success) {
        alert("Could not initiate payment");
        return;
      }

      const options = {
        key: res.data.key,
        amount: res.data.amount,
        currency: res.data.currency,
        name: "FoodDash",
        description: "Order Payment",
        order_id: res.data.razorpay_order_id,
        handler: async function (response) {
          try {
            const verifyRes = await axios.post(
              "http://127.0.0.1:8000/api/verify-razorpay-payment/",
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                address_id: address.id,
                food_id: foodId || null
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            );

            if (
              verifyRes.data.success &&
              verifyRes.data.order_id &&
              verifyRes.data.total_amount
            ) {
              navigate("/order-success", {
                state: {
                  orderId: verifyRes.data.order_id,
                  totalAmount: verifyRes.data.total_amount,
                  paymentMethod: "online",
                  expectedDelivery: verifyRes.data.expected_delivery
                }
              });
            } else {
              alert(verifyRes.data.message || "Order was not saved properly after payment");
            }
          } catch (err) {
            console.error("Verify payment error:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Payment verification failed");
          }
        },
        prefill: {
          name: address?.name || "",
        },
        theme: {
          color: "#ff512f"
        }
      };

      const razor = new window.Razorpay(options);
      razor.open();
    } catch (err) {
      console.error("Create Razorpay order error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Could not start online payment");
    }
  };

  const handleCODOrder = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/place-order/",
        {
          address_id: address.id,
          payment_method: "cod",
          food_id: foodId || null
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

     if (
      res.data.success &&
      res.data.order_id &&
      res.data.total_amount
    ) {
      navigate("/order-success", {
        state: {
          orderId: res.data.order_id,
          totalAmount: res.data.total_amount,
          paymentMethod: res.data.payment_method,
          expectedDelivery: res.data.expected_delivery
        }
      });
    } else {
      alert(res.data.message || "Order was not saved properly");
    }
    } catch (err) {
      console.error("Place COD order error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Something went wrong while placing order");
    }
  };

  const handlePlaceOrder = async () => {
    if (!token) {
      alert("Please login first");
      navigate("/");
      return;
    }

    if (!address) {
      alert("Please select a delivery address");
      navigate("/order-summary");
      return;
    }

    if (items.length === 0) {
      alert("No items found");
      navigate("/cart");
      return;
    }

    try {
      setPlacingOrder(true);

      if (paymentMethod === "cod") {
        await handleCODOrder();
      } else {
        await handleOnlinePayment();
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <PublicLayout>
      <div className="payment-container">
        <h2 className="payment-title">Payment</h2>

        <div className="payment-layout">
          <div className="payment-left">
            <div className="payment-card">
              <h3>
                <FaMapMarkerAlt /> Delivery Address
              </h3>

              {address ? (
                <div className="address-box">
                  <p><strong>{address.name}</strong></p>
                  <p>{address.address_line}</p>
                  <p>
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                </div>
              ) : (
                <p>No address selected</p>
              )}
            </div>

            <div className="payment-card">
              <h3>Choose Payment Method</h3>

              <label className="payment-option-box">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>
                  <FaMoneyBillWave /> Cash on Delivery
                </span>
              </label>

              <label className="payment-option-box">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>
                  <FaCreditCard /> Online Payment
                </span>
              </label>

              {paymentMethod === "online" && (
                <p className="payment-note">
                  Pay securely using Razorpay.
                </p>
              )}
            </div>
          </div>

          <div className="payment-right">
            <div className="payment-card">
              <h3>Order Items</h3>

              <div className="payment-items">
                {items.map((item) => (
                  <div className="payment-item" key={item.food_id}>
                    <img
                      src={`http://127.0.0.1:8000${item.item_image}`}
                      alt={item.name}
                    />

                    <div className="payment-item-info">
                      <h4>{item.name}</h4>

                      <div className="payment-rating">
                        {[...Array(Math.round(item.rating || 0))].map((_, i) => (
                          <FaStar key={i} />
                        ))}
                        <span>{Number(item.rating || 0).toFixed(1)}</span>
                      </div>

                      <p>
                        ₹{item.item_price} × {item.quantity}
                      </p>
                    </div>

                    <div className="payment-item-subtotal">₹{item.subtotal}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="payment-card summary-card">
              <h3>Total Summary</h3>

              <div className="summary-row">
                <span>Total Amount</span>
                <span>₹{total}</span>
              </div>

              <button
                className="place-order-btn"
                onClick={handlePlaceOrder}
                disabled={placingOrder}
              >
                {placingOrder
                  ? paymentMethod === "online"
                    ? "Opening Payment..."
                    : "Placing Order..."
                  : paymentMethod === "online"
                    ? "Pay Now"
                    : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default Payment;