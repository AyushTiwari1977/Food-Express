import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Menu.css";
import { FaStar } from "react-icons/fa";
import PublicLayout from "../components/PublicLayout";
import { useContext } from "react";

import { toast } from "react-toastify";


const Menu = () => {

  const [foods, setFoods] = useState({});
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {

    axios.get("http://127.0.0.1:8000/api/menu/")
      .then(res => {

        const grouped = {};
        const cats = [];

        res.data.forEach(food => {

          if (!grouped[food.category_name]) {
            grouped[food.category_name] = [];
            cats.push(food.category_name);
          }

          grouped[food.category_name].push(food);

        });

        setFoods(grouped);
        setCategories(cats);
        setActiveCategory(cats[0]);

      });

  }, []);



const handleAddToCart = (food) => {

  const token = localStorage.getItem("access_token");

  axios.post(
    "http://127.0.0.1:8000/api/cart/add/",
    { food_id: food.id },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  .then(() => {
    toast.success(`${food.item_name} added to cart 🛒`);
  })
  .catch((err) => {
    console.error(err);
    toast.error(`${food.item_name} not added ❌`);
  });

};
  return (

    <PublicLayout>
         
         <div className="menu-page">
  
  <div className="menu-bg-shape menu-shape-1"></div>
  <div className="menu-bg-shape menu-shape-2"></div>




         <div className="menu-container">

      <h2 className="menu-title">Our Menu</h2>

      {/* CATEGORY TABS */}

      <div className="category-tabs">

        {categories.map(cat => (

          <button
            key={cat}
            className={`tab-btn ${activeCategory === cat ? "active" : ""}`}
            onClick={() => {
              setActiveCategory(cat);
              setVisibleCount(6);
            }}
          >
            {cat}
          </button>

        ))}

      </div>

      {/* FOOD GRID */}

      <div className="menu-grid">

        {foods[activeCategory]
          ?.slice(0, visibleCount)
          .map(food => (

            <div key={food.id || food.item_name} className="menu-card">
              <div className="badge">🔥 Best Seller</div>

              <img
                src={`http://127.0.0.1:8000${food.item_image}`}
                alt={food.item_name}
                className="menu-image"
              />

              <div className="menu-content">

                <h3>{food.item_name}</h3>

                <div className="rating">
                  <FaStar color="gold" /> 4.5
                </div>

                <p className="desc">{food.item_description}</p>

                <div className="price-row">

                  <span className="price">
                    ₹{food.item_price}
                  </span>

                 <button
 className="cart-btn"
 onClick={() => {
   handleAddToCart(food);
   
 }}
 
>
  
Add
</button>


                </div>

              </div>

            </div>

          ))}

      </div>

      {/* LOAD MORE */}

      {foods[activeCategory]?.length > visibleCount && (

        <button
          className="load-btn"
          onClick={() => setVisibleCount(prev => prev + 6)}
        >
          Load More
        </button>

      )}

    </div>
  </div>
    </PublicLayout>
   

  );
};

export default Menu;