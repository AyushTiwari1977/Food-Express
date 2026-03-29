import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Cart.css";
import { useNavigate } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";

const Cart = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("access_token"));
  const [cartItems, setCartItems] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loggedOut, setLoggedOut] = useState(!token);

  // 🆕 Calculate total cart count for navbar
  const getCartCount = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  // Fetch cart items
  const fetchCart = () => {
    if (!token) return;

    axios
      .get("http://127.0.0.1:8000/api/cart/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setCartItems(res.data);
        // 🆕 Update navbar when cart changes
        window.dispatchEvent(new CustomEvent('cartUpdated'));
      })
      .catch((err) => console.error(err));
  };

  // Increment quantity
  const incrementQty = (itemId) => {
    axios
      .patch(
        `http://127.0.0.1:8000/api/cart/${itemId}/`,
        { action: "increment" },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(fetchCart)
      .catch((err) => console.error(err));
  };

  // Decrement quantity
  const decrementQty = (itemId) => {
    axios
      .patch(
        `http://127.0.0.1:8000/api/cart/${itemId}/`,
        { action: "decrement" },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(fetchCart)
      .catch((err) => console.error(err));
  };

  // Remove item
  const removeItem = (itemId) => {
    axios
      .delete(`http://127.0.0.1:8000/api/cart/${itemId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(fetchCart)
      .catch((err) => console.error(err));
  };

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.food_price * item.quantity,
    0
  );

  // Listen for login/logout changes
  useEffect(() => {
    const handleAuthChange = (e) => {
      const newToken = localStorage.getItem("access_token");
      setToken(newToken);
      setLoggedOut(!newToken);
    };

    window.addEventListener('userLoggedOut', handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    
    return () => {
      window.removeEventListener('userLoggedOut', handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  // Fetch cart whenever token changes
  useEffect(() => {
    if (token) {
      fetchCart();
    } else {
      setCartItems([]);
    }
  }, [token]);

  // 🆕 Update navbar whenever cart items change
  useEffect(() => {
    if (cartItems.length > 0) {
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    }
  }, [cartItems]);

  if (loggedOut) {
    return (
      <div className="cart-container">
        <h2>🛒 My Cart</h2>
        <div className="empty-cart">
          <p>🔐 Please login to view your cart</p>
          <button className="order-btn" onClick={() => navigate("/")}>
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <PublicLayout>
      <div className="cart-container">
        <h2>🛒 My Cart</h2>

        {orderPlaced && (
          <div className="order-confirmation">
            🎉 Your order has been placed successfully!
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty 😔</p>
            <p>Start adding delicious food to your cart!</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  {/* IMAGE */}
                  <div className="img-wrapper">
                    <img
                      src={`http://127.0.0.1:8000${item.food_image}`}
                      alt={item.food_name}
                    />
                  </div>

                  {/* DETAILS */}
                  <div className="cart-details">
                    <h4>{item.food_name}</h4>
                    <p className="price">₹{item.food_price}</p>
                    <p className="subtotal">
                      Price of {item.quantity} {item.food_name} : ₹
                      {item.food_price * item.quantity}
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="cart-actions">
                    <div className="qty-controls">
                      <button onClick={() => decrementQty(item.id)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => incrementQty(item.id)}>+</button>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => removeItem(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Total ({getCartCount()} items): ₹{totalPrice}</h3>
              <button 
                className="order-btn" 
                onClick={() => navigate("/order-summary")} 
                disabled={loading}
              >
                Order Now
              </button>
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
};

export default Cart;
