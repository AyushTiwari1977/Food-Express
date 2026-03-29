import React, { useEffect, useState } from "react";
import PublicLayout from "../components/PublicLayout";
import { useParams, useNavigate } from "react-router-dom";
import { FaStar, FaMapMarkerAlt, FaShoppingCart } from "react-icons/fa";
import "../styles/FoodDetails.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SERVICEABLE_PINCODES = ["822115", "822116"];

const FoodDetails = () => {
  const userId = localStorage.getItem('userId');
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("access_token");

  const [food, setFood] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [pincode, setPincode] = useState("");
  const [available, setAvailable] = useState(null);
  const [added, setAdded] = useState(false);


  useEffect(() => {
    if (!token) {
      localStorage.setItem("redirect_after_login", `/food/${id}`);
      navigate("/");
      return;
    }

    fetch(`http://127.0.0.1:8000/api/foods/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setFood(data));

    fetch(`http://127.0.0.1:8000/api/foods/${id}/reviews/`)
      .then(res => res.json())
      .then(data => setReviews(data));
  }, [id, token, navigate]);

  const checkLocation = async (pin) => {
    if (pin.length !== 6) {
      setAvailable({ status: false, location: "" });
      return;
    }

    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await res.json();

      if (data[0].Status === "Success") {
        const po = data[0].PostOffice[0];
        const locationName = `${po.District}, ${po.State}, India`;

        setAvailable({
          status: SERVICEABLE_PINCODES.includes(pin),
          location: locationName,
        });
      } else {
        setAvailable({ status: false, location: "" });
      }
    } catch {
      setAvailable({ status: false, location: "" });
    }
  };
  
const handleAddToCart = async () => {
  const token = localStorage.getItem("access_token"); // get token from localStorage

  // 👇 Print the token to check if it's null or valid
  console.log("Token being sent:", token);

  try {
    const response = await fetch("http://127.0.0.1:8000/api/cart/add/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // pass token
      },
      body: JSON.stringify({
        food_id: food.id, // the food item ID
      }),
    });

    const data = await response.json();

    if (response.status === 200) {
      alert("✅ Item added to cart");
    } else {
      alert(data.message || "❌ Failed to add item to cart");
    }
  } catch (error) {
    console.error(error);
    alert("❌ Something went wrong");
  }
};


const renderReviews = () => {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return <p className="no-review">No reviews yet</p>;
  }
  return reviews.map(r => (
    <div key={r.id} className="review-card">
      <strong>{r.user_name}</strong>
      <div className="stars">
        {[...Array(r.rating)].map((_, i) => (
          <FaStar key={i} />
        ))}
      </div>
      <p>{r.comment}</p>
    </div>
  ));
};


  
  if (!food) return null;

  return (
    <PublicLayout>
      <ToastContainer position="top-center" autoClose={2000}/>
      <div className="food-page">
        <div className="food-card">
          {/* IMAGE */}
          <div className="food-image">
            <img
              src={`http://127.0.0.1:8000${food.item_image}`}
              alt={food.item_name}
            />
          </div>

          {/* DETAILS */}
          <div className="food-info">
            <h1>{food.item_name}</h1>
            <p className="price">₹{food.item_price}</p>
            <p className="desc">{food.item_description}</p>

            {/* DELIVERY */}
            <div className="delivery-box">
              <h6><FaMapMarkerAlt /> Delivery Check</h6>
              <div className="pin-row">
                <input
                  type="text"
                  placeholder="Enter pincode"
                  maxLength="6"
                  value={pincode}
                  onChange={e => setPincode(e.target.value)}
                />
                <button onClick={() => checkLocation(pincode)}>Check</button>
              </div>

              {available && (
                available.status ? (
                  <p className="available">
                    ✅ Available at <strong>{available.location}</strong>
                  </p>
                ) : (
                  <p className="not-available">
                    ❌ Not available at <strong>{available.location}</strong>
                  </p>
                )
              )}
            </div>

            {/* ACTIONS */}
            <div className="action-buttons">
              <button className="add-cart" onClick={handleAddToCart} disabled={added}>
  {added ? "Added ✔" : <><FaShoppingCart /> Add to Cart</>}
</button>

 <button
  className="order-now"
  disabled={!available?.status}
  onClick={() => {
    fetch("http://127.0.0.1:8000/api/cart/order-now/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        food_id: food.id,
        quantity: 1
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // 🔥 redirect with food_id query
          navigate(`/order-summary?food_id=${food.id}`);
        } else {
          toast.error(data.message || "❌ Could not proceed to order");
        }
      })
      .catch(() => toast.error("❌ Something went wrong"));
  }}
>
  Order Now
</button>


            </div>
          </div>
        </div>

        {/* REVIEWS */}
        <div className="review-section">
          <h3>Customer Reviews</h3>

          {reviews.length === 0 ? (
            <p className="no-review">No reviews yet</p>
          ) : (
            reviews.map(r => (
              <div key={r.id} className="review-card">
                <strong>{r.user_name}</strong>
                <div className="stars">
                  {[...Array(r.rating)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
                <p>{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </PublicLayout>
  );
};

export default FoodDetails;
