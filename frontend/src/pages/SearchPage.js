import React, { useEffect, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import PublicLayout from "../components/PublicLayout";
import "../styles/SearchPage.css";

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search).get("q") || "";

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (query) {
      setLoading(true);
      fetch(`http://127.0.0.1:8000/api/search/?q=${query}`)
        .then((res) => res.json())
        .then((data) => {
          setResults(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [query]);

  // 🛒 Add to cart
  const handleAddToCart = (item) => {
    // Later connect with Redux / Context / API
    toast.success(`${item.item_name} added to cart 🛒`);
  };

  // ⚡ Order now
  const handleOrderNow = (itemId) => {
    navigate(`/checkout/${itemId}`);
  };

  return (
    <PublicLayout>
      <div className="search-page container py-4">

        <h3 className="search-title text-center mb-4">
          Search results for <span>"{query}"</span>
        </h3>

        {/* ⏳ Loading */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-2">Searching delicious food...</p>
          </div>
        )}

        {/* ❌ No Results */}
        {!loading && results.length === 0 && (
          <div className="no-results text-center py-5">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2748/2748558.png"
              alt="No Results"
              width="120"
            />
            <h5 className="mt-3">No food found 😔</h5>
            <p>Try searching something else</p>
            <Link to="/menu" className="btn btn-primary mt-2">
              Explore Menu
            </Link>
          </div>
        )}

        {/* ✅ Results Grid */}
        <div className="row">
          {results.map((item) => (
            <div className="col-lg-3 col-md-4 col-sm-6 mb-4" key={item.id}>
              <div className="food-card h-100">

                <img
                  src={`http://127.0.0.1:8000${item.item_image}`}
                  alt={item.item_name}
                  className="food-img"
                />

                <div className="food-info">
                  <h5 className="food-name">{item.item_name}</h5>
                  <p className="food-desc">
                    {item.item_description?.slice(0, 60)}...
                  </p>

                  <div className="price mb-2">₹{item.item_price}</div>

                  {/* 🔘 Buttons */}
                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleOrderNow(item.id)}
                    >
                      Order Now
                    </button>

                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleAddToCart(item)}
                    >
                      Add to Cart
                    </button>
                  </div>

                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </PublicLayout>
  );
};

export default SearchPage;
