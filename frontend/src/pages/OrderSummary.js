import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "../styles/OrderSummary.css";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaStar,
  FaMapMarkerAlt,
  FaEdit,
  FaPlus,
  FaUser,
  FaLock,
  FaEnvelope
} from "react-icons/fa";
import PublicLayout from "../components/PublicLayout";

const OrderSummary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("access_token");

  const queryParams = new URLSearchParams(location.search);
  const foodId = queryParams.get("food_id");

  const [summary, setSummary] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  // const [paymentMethod, setPaymentMethod] = useState("cod");
  const [userProfile, setUserProfile] = useState(null);

  const [addressForm, setAddressForm] = useState({
    name: "",
    address_line: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [isLoading, setIsLoading] = useState(true);

  const resetForm = useCallback(() => {
    setAddressForm({
      name: "",
      address_line: "",
      city: "",
      state: "",
      pincode: ""
    });
    setEditingAddressId(null);
  }, []);

  /* ---------------- ORDER SUMMARY ---------------- */
  useEffect(() => {
    let url = "http://127.0.0.1:8000/api/order/summary/";
    if (foodId) url += `?food_id=${foodId}`;

    axios
      .get(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      .then((res) => setSummary(res.data))
      .catch(() => navigate("/cart"));
  }, [foodId, token, navigate]);

  /* ---------------- USER PROFILE ---------------- */
  useEffect(() => {
    if (!token) {
      setUserProfile(null);
      return;
    }

    axios
      .get("http://127.0.0.1:8000/api/profile/", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => setUserProfile(res.data))
      .catch((err) => {
        console.error("Profile error:", err);
        setUserProfile(null);
      });
  }, [token]);

  /* ---------------- ADDRESSES ---------------- */
  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const fetchAddresses = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/addresses/", {
          headers: { Authorization: `Bearer ${token}` }
        });

        const addressesData = res.data;
        setAddresses(addressesData);

        let addrToShow = addressesData.find((a) => a.is_default === true);

        if (!addrToShow) {
          const savedId = localStorage.getItem("defaultAddressId");
          if (savedId) {
            addrToShow = addressesData.find((a) => a.id == savedId);
          }
        }

        if (!addrToShow && addressesData.length > 0) {
          addrToShow = addressesData[0];
        }

        if (addrToShow) {
          setSelectedAddress(addrToShow);
          localStorage.setItem("defaultAddressId", addrToShow.id);
        }
      } catch (err) {
        console.error("Addresses error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAddresses();
  }, [token]);

  /* ---------------- ADD ADDRESS ---------------- */
  const handleAddAddress = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/addresses/",
        addressForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses((prev) => [...prev, res.data]);
      setSelectedAddress(res.data);
      localStorage.setItem("defaultAddressId", res.data.id);
      resetForm();
      setShowModal(false);
    } catch (err) {
      alert("Failed to add address");
    }
  };

  /* ---------------- UPDATE ADDRESS ---------------- */
  const handleUpdateAddress = async () => {
    if (!editingAddressId) return;

    try {
      const res = await axios.put(
        `http://127.0.0.1:8000/api/addresses/${editingAddressId}/`,
        addressForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses((prev) =>
        prev.map((addr) => (addr.id === editingAddressId ? res.data : addr))
      );
      setSelectedAddress(res.data);
      localStorage.setItem("defaultAddressId", res.data.id);
      resetForm();
      setShowModal(false);
    } catch (err) {
      alert("Failed to update address");
    }
  };

  const handleFormSubmit = () => {
    if (!addressForm.name || !addressForm.address_line || !addressForm.pincode) {
      alert("Please fill required fields");
      return;
    }

    if (editingAddressId) {
      handleUpdateAddress();
    } else {
      handleAddAddress();
    }
  };

  /* ---------------- ESC KEY ---------------- */
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && showModal) {
        setShowModal(false);
        resetForm();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [showModal, resetForm]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("defaultAddressId");
    window.dispatchEvent(new Event("userLoggedOut"));
    navigate("/");
  };

  if (isLoading || !summary) {
    return (
      <PublicLayout>
        <div className="order-summary-container">
          <p className="loading">Loading Order Summary...</p>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="order-summary-container">
        <h2 className="title">🛒 Order Summary</h2>

        <div className="order-layout">
          {/* LEFT COLUMN */}
          <div className="left-column">
            {/* ACCOUNT SECTION */}
            <div className="account-section">
              <div className="section-header">
                <h3>
                  <FaUser /> Account
                </h3>
              </div>

              {token && userProfile ? (
                <div className="account-info logged-in-box">
                  <div className="account-avatar">
                    <FaUser />
                  </div>

                  <div className="account-meta">
                    <h4>
                      {userProfile.first_name || userProfile.last_name
                        ? `${userProfile.first_name || ""} ${userProfile.last_name || ""}`.trim()
                        : "Logged In User"}
                    </h4>

                    <p>
                      <FaEnvelope /> {userProfile.email || "No email available"}
                    </p>
                  </div>

                  <button className="logout-btn" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              ) : (
                <div className="auth-buttons">
                  <button className="login-btn" onClick={() => navigate("/")}>
                    <FaLock /> Login
                  </button>

                  <button
                    className="signup-btn"
                    onClick={() => navigate("/register")}
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            {/* ADDRESS SECTION */}
            <div className="address-section">
              <div className="section-header">
                <h3>
                  <FaMapMarkerAlt /> Delivery Address
                </h3>

                {token && (
                  <button
                    className="add-btn"
                    onClick={() => {
                      resetForm();
                      setShowModal(true);
                    }}
                  >
                    <FaPlus /> Add New
                  </button>
                )}
              </div>

              {!token ? (
                <p className="no-address">Please login to manage your address</p>
              ) : addresses.length === 0 ? (
                <p className="no-address">Please add a delivery address to continue</p>
              ) : !selectedAddress ? (
                <p className="loading-address">Loading default address...</p>
              ) : (
                <div className="address-display">
                  <div className="address-content">
                    <p className="address-text">
                      <strong>{selectedAddress.name}</strong>
                      <br />
                      {selectedAddress.address_line}, {selectedAddress.city}
                      <br />
                      {selectedAddress.state} - {selectedAddress.pincode}
                    </p>

                    {selectedAddress.is_default && (
                      <span className="default-badge">⭐ Default</span>
                    )}
                  </div>

                  <button
                    className="edit-address-btn"
                    onClick={() => {
                      setAddressForm({
                        name: selectedAddress.name,
                        address_line: selectedAddress.address_line,
                        city: selectedAddress.city || "",
                        state: selectedAddress.state || "",
                        pincode: selectedAddress.pincode
                      });
                      setEditingAddressId(selectedAddress.id);
                      setShowModal(true);
                    }}
                  >
                    <FaEdit /> Edit
                  </button>
                </div>
              )}
            </div>

            {/* PAYMENT SECTION */}
            {/* <div className="payment-section">
              <div className="section-header">
                <h3>
                  <FaLock /> Payment Method
                </h3>
              </div>

              <div className="payment-options">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Cash on Delivery</span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Online Payment</span>
                </label>
              </div>

              
            </div> */}


            <button
              className="pay-btn"
              disabled={!selectedAddress || !token}
              onClick={() =>
               navigate("/payment", {
  state: {
    items: summary.items,
    total: summary.grand_total,
    address: selectedAddress,
    foodId: foodId || null
  }
})
              }
            >
              Proceed to Payment
            </button>
          </div>

          {/* RIGHT COLUMN */}
          <div className="right-column">
            <div className="items-section">
              <div className="section-header">
                <h3>🍽️ Order Items</h3>
              </div>

              <div className="items-wrapper">
                {summary.items.map((item) => (
                  <div key={item.food_id} className="order-item">
                    <img
                      src={`http://127.0.0.1:8000${item.item_image}`}
                      alt={item.name}
                    />

                    <div className="details">
                      <h4>{item.name}</h4>

                      <div className="rating">
                        {[...Array(Math.round(item.rating))].map((_, i) => (
                          <FaStar key={i} />
                        ))}
                        <span>{item.rating.toFixed(1)}</span>
                      </div>

                      <p>
                        ₹{item.item_price} × {item.quantity}
                      </p>
                    </div>

                    <div className="subtotal">₹{item.subtotal}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="price-breakup-section">
              <div className="section-header">
                <h3>💰 Price Breakup</h3>
              </div>

              <div className="price-breakup">
                <div className="breakup-row">
                  <span>Items Total</span>
                  <span>₹{summary.total_price}</span>
                </div>

                <div className="breakup-row">
                  <span>Delivery Charge</span>
                  <span>₹{summary.delivery_charge}</span>
                </div>

                <div className="breakup-row">
                  <span>Discount</span>
                  <span>₹0.00</span>
                </div>

                <div className="breakup-row total">
                  <span>Grand Total</span>
                  <span>₹{summary.grand_total}</span>
                </div>
              </div>
            </div>

            
          </div>
        </div>

        {/* ADDRESS MODAL */}
        {showModal && (
          <div
            className="address-modal"
            onClick={(e) => {
              if (e.target.classList.contains("address-modal")) {
                setShowModal(false);
                resetForm();
              }
            }}
          >
            <div className="address-modal-content">
              {!editingAddressId && addresses.length > 0 && (
                <div className="addresses-list">
                  <h4>📍 Saved Addresses</h4>

                  {addresses.map((addr) => (
                    <label key={addr.id} className="address-option">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddress?.id === addr.id}
                        onChange={() => {
                          setSelectedAddress(addr);
                          localStorage.setItem("defaultAddressId", addr.id);
                          setShowModal(false);
                        }}
                      />

                      <span className="address-option-text">
                        <strong>{addr.name}</strong>
                        <br />
                        {addr.address_line}, {addr.city}
                        <br />
                        <small>
                          {addr.state} - {addr.pincode}
                          {addr.is_default && (
                            <span className="default-tag"> ⭐ Default</span>
                          )}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <div className="address-form-section">
                <h4>
                  {editingAddressId ? "✏️ Edit Address" : "➕ Add New Address"}
                </h4>

                <input
                  placeholder="Full Name *"
                  value={addressForm.name}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, name: e.target.value })
                  }
                  className="form-input"
                />

                <input
                  placeholder="Address Line *"
                  value={addressForm.address_line}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      address_line: e.target.value
                    })
                  }
                  className="form-input"
                />

                <div className="form-row">
                  <input
                    placeholder="City *"
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className="form-input"
                  />

                  <input
                    placeholder="Pincode *"
                    value={addressForm.pincode}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, pincode: e.target.value })
                    }
                    className="form-input"
                  />
                </div>

                <input
                  placeholder="State"
                  value={addressForm.state}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, state: e.target.value })
                  }
                  className="form-input"
                />

                <div className="form-actions">
                  <button
                    className="cancel-form-btn"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    className="save-address-btn"
                    onClick={handleFormSubmit}
                    disabled={
                      !addressForm.name ||
                      !addressForm.address_line ||
                      !addressForm.pincode
                    }
                  >
                    {editingAddressId ? "Update Address" : "Save Address"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      
      <div className="pay-btn-mobile-bar">
  <div className="mobile-total">
    <span>Total Amount</span>
    <strong>₹{summary.grand_total}</strong>
  </div>

  <button
    className="pay-btn"
    disabled={!selectedAddress || !token}
    onClick={() =>
     navigate("/payment", {
  state: {
    items: summary.items,
    total: summary.grand_total,
    address: selectedAddress,
    foodId: foodId || null
  }
})
    }
  >
    Proceed
  </button>
</div>
      
      </div>
    </PublicLayout>
  );
};

export default OrderSummary;