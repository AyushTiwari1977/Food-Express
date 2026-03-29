import React, { useState } from "react";
import "../styles/Auth.css";
import { FaTimes } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Register = ({ isOpen, onClose , setIsLoggedIn}) => {
   
  const [isLogin, setIsLogin] = useState(false);

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    password: "",
    repeatpassword: "",
  });

  if (!isOpen) return null;

  // handle input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // handle submit
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!isLogin) {
    // REGISTER
    if (formData.password !== formData.repeatpassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.email,   // backend expects username
          first_name: formData.firstname,
          last_name: formData.lastname,
          email: formData.email,
          password: formData.password,
          password2: formData.repeatpassword,
        }),
      });

      const data = await response.json();

      if (response.status === 201) {
        toast.success("Registered successfully! Please login.");
        setIsLogin(true); // switch to login form
      } else {
        toast.error(JSON.stringify(data));
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  } else {
    // LOGIN
    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: formData.email, password: formData.password }),
      });

      const data = await response.json();

       // close sidebar


 if (data.access) {
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);

  toast.success("Logged in successfully!");
  setIsLoggedIn(true);
  onClose();

  // 🔥 REDIRECT AFTER LOGIN
  const redirectPath = localStorage.getItem("redirect_after_login");
  if (redirectPath) {
    localStorage.removeItem("redirect_after_login");
    window.location.href = redirectPath;
  }
 }

 else {
        toast.error("Invalid credentials");
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  }
};


  return (
    <>
      <ToastContainer />
      <div className="auth-overlay" onClick={onClose}></div>

      <div className="auth-sidebar">
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>

        <h2>{isLogin ? "Login" : "Register"}</h2>

        <form onSubmit={handleSubmit}>
  {!isLogin && (
    <>
      <input
        name="firstname"
        placeholder="First Name"
        value={formData.firstname}
        onChange={handleChange}
        required
      />
      <input
        name="lastname"
        placeholder="Last Name"
        value={formData.lastname}
        onChange={handleChange}
        required
      />
    </>
  )}

  <input
    name="email"
    type="email"
    placeholder="Email"
    value={formData.email}
    onChange={handleChange}
    required
  />
  <input
    name="phone"
    placeholder="Phone Number"
    value={formData.phone}
    onChange={handleChange}
    required
  />
  <input
    name="password"
    type="password"
    placeholder="Password"
    value={formData.password}
    onChange={handleChange}
    required
  />
  {!isLogin && (
    <input
      name="repeatpassword"
      type="password"
      placeholder="Repeat Password"
      value={formData.repeatpassword}
      onChange={handleChange}
      required
    />
  )}
  <button className="auth-btn">{isLogin ? "Login" : "Register"}</button>
</form>


        <p className="switch-auth">
          {isLogin ? (
            <>
              New user?
              <span onClick={() => setIsLogin(false)}> Register</span>
            </>
          ) : (
            <>
              Already have an account?
              <span onClick={() => setIsLogin(true)}> Login</span>
            </>
          )}
        </p>
      </div>
      
    </>
  );
};

export default Register;
