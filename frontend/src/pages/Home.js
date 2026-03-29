import React,{useState,useEffect} from 'react';
import PublicLayout from '../components/PublicLayout';
import '../styles/Home.css';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import Footer from './Footer';
import { FaCheckCircle, FaMapMarkedAlt, FaMapMarkerAlt, FaSearchLocation, FaTimesCircle ,FaArrowRight, FaClock, FaHeart } from 'react-icons/fa';
import SupportFAQ from './SupportFAQ';
import Register from './Register';
const serviceablePincodes = ["822101", "834001", "829122"]; // demo


const Home = () => {
  const navigate = useNavigate();


  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
const [isLoggedIn, setIsLoggedIn] = useState(
  !!localStorage.getItem("access_token")
);


  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/random-foods/")
      .then(res => res.json())
      .then(data => {
        setFoods(data);
        setLoading(false);
      });
  }, []);

// for blog 

const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/blog-recipes/")
      .then((res) => res.json())
      .then((data) => setPosts(data));
  }, []);
  // loaction

   const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState(null);

  const checkPincode = () => {
    if (pincode.length !== 6) {
      setStatus("invalid");
      return;
    }

    if (serviceablePincodes.includes(pincode)) {
      setStatus("success");
    } else {
      setStatus("fail");
    }
  };

const handleOrderNow = (foodId) => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    // NOT logged in → open login/register sidebar
   localStorage.setItem("redirect_after_login", `/food/${foodId}`);
    setShowAuth(true); // open sidebar
  } else {
    // Logged in → go to food details
    navigate(`/food/${foodId}`);
  }
};


  
  return (
    <PublicLayout>
      <section className="modern-hero">
  <div className="hero-inner">

    {/* Floating Images */}
    <img src="/images/burger.png" className="float-img burger" alt="Burger" />
    <img src="/images/pizza.png" className="float-img pizza" alt="Pizza" />
    <img src="/images/momo.png" className="float-img momo" alt="Momo" />

    {/* Center Content */}
    <div className="hero-text">
      <h1>
        Better food <br /> for <span>everyone</span>
      </h1>
      <p>
        Discover tasty meals, curated by chefs and delivered
        fresh to your doorstep.
      </p>

      <div className="hero-actions">
        <Link to="/menu" className="btn-primary">
          Explore Menu
        </Link>
        <Link to="/register" className="btn-outline">
          Get Started
        </Link>
      </div>
    </div>

    {/* Curved SVG Lines */}
    <svg className="hero-lines" viewBox="0 0 1440 320">
      <path
        fill="none"
        stroke="#ff6b6b"
        strokeWidth="2"
        d="M0,160 C240,80 480,240 720,200 960,160 1200,80 1440,160"
      />
    </svg>

  </div>
</section>


      {/* discount and offer section */}
      {/* random food section */}

      <section className="random-food-section py-5">
  <div className="container">
    <h2 className="section-title text-center mb-2">
      👨‍🍳 Chef’s Special Picks
    </h2>
    <p className="text-center text-muted mb-4">
      Hand-picked dishes just for you
    </p>

    {loading ? (
      <div className="text-center py-5">
        <div className="spinner-border text-danger"></div>
      </div>
    ) : (
      <div className="row g-4">
        {foods.map(food => (
          <div
            className="col-lg-3 col-md-4 col-sm-6"
            key={food.id}
          >
            <div className="food-card h-100">
              
              {/* Image */}
              <div className="food-img-wrapper">
                <span className="chef-badge">🔥 Chef’s Pick</span>
                <img
                  src={`http://127.0.0.1:8000${food.item_image}`}
                  alt={food.item_name}
                />
              </div>

              {/* Content */}
              <div className="food-body">
                <h5>{food.item_name}</h5>

                <div className="price-row">
                  <span className="price">₹{food.item_price}</span>
                </div>

                <button
                  className="btn order-btn w-100"
                  onClick={() => handleOrderNow(food.id)}
                >
                  Order Now →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</section>


    {/* blog and receipe */}

     <section className="blog-recipe-section">
  <div className="container">

    <div className="section-header text-center">
      <h2>Blogs & Recipes 🍽️</h2>
      <p>Learn, cook, and explore delicious food stories</p>
    </div>

    <div className="row mt-5">
      {posts.map((post) => (
        <div className="col-lg-3 col-md-6 mb-4" key={post.id}>
          <div className="blog-card">

            <div className="img-wrapper">
              <img
                src={`http://127.0.0.1:8000${post.image}`}
                alt={post.title}
              />
              <span className={`badge ${post.post_type === "Recipe" ? "recipe" : "blog"}`}>
                {post.post_type}
              </span>
            </div>

            <div className="content">
              <h5>{post.title}</h5>
              <p>{post.description.slice(0, 80)}...</p>

              <div className="meta">
                <span><FaClock /> {post.read_time}</span>
                <span><FaHeart /> {post.likes}</span>
              </div>

              <button
                className="read-btn"
                onClick={() => navigate(`/blog/${post.slug}`)}
              >
                Read More <FaArrowRight />
              </button>
            </div>

          </div>
        </div>
      ))}
    </div>

  </div>
</section>


    {/* location */}
      <section className="pincode-section">
      <div className="container">
        <div className="pincode-card">

          {/* Left */}
          <div className="pincode-content">
            <h2>Check Food Delivery in Your Area 🍔</h2>
            <p>
              Enter your PIN code to see if we deliver delicious meals to
              your doorstep.
            </p>

            <div className="pincode-box">
              <FaMapMarkedAlt className="pin-icon" />
              <input
                type="text"
                maxLength="6"
                placeholder="Enter PIN Code"
                value={pincode}
                onChange={(e) =>
                  setPincode(e.target.value.replace(/\D/g, ""))
                }
              />
              <button onClick={checkPincode}>Check</button>
            </div>

            {/* Status */}
            {status === "success" && (
              <div className="status success">
                <FaCheckCircle /> Yay! We deliver to your area 🎉
              </div>
            )}

            {status === "fail" && (
              <div className="status fail">
                <FaTimesCircle /> Sorry, delivery not available 😔
              </div>
            )}

            {status === "invalid" && (
              <div className="status fail">
                <FaTimesCircle /> Please enter a valid 6-digit PIN
              </div>
            )}
          </div>

          {/* Right */}
          <div className="pincode-image">
            <img
              src="https://img.freepik.com/free-vector/delivery-service-illustration_114360-2583.jpg"
              alt="Delivery Location"
            />
          </div>

        </div>
      </div>
    </section>
    <SupportFAQ/>
    <Register
  isOpen={showAuth}
  onClose={() => setShowAuth(false)}
  setIsLoggedIn={setIsLoggedIn}
/>
   <Footer/>
    </PublicLayout>
    
  );
};

export default Home;
