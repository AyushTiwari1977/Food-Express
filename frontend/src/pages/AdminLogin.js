import React, { useState } from 'react';
import { FaUser, FaLock, FaSignInAlt } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://127.0.0.1:8000/api/admin-login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();
      console.log('Login response:', data);

      if (response.ok) {
        localStorage.setItem('access', data.access);
        localStorage.setItem('refresh', data.refresh);
        localStorage.setItem('is_staff', String(data.is_staff));
        localStorage.setItem('admin_username', data.username);

        console.log('Saved access:', localStorage.getItem('access'));
        console.log('Saved is_staff:', localStorage.getItem('is_staff'));

        toast.success(data.message || 'Login successful');

        setTimeout(() => {
          navigate('/admin-dashboard');
        }, 1000);
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Network error');
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundImage: "url('/images/adminbg.jpg')", backgroundSize: "cover" }}
    >
      <div className='card p-4 shadow-lg' style={{ maxWidth: '400px', width: '100%' }}>
        <h4 className='text-center mb-4'>
          <FaUser className='me-2 icon-fix' /> Login
        </h4>

        <form onSubmit={handleLogin}>
          <div className='mb-3'>
            <label className='form-label'>
              <FaUser className='me-2 icon-fix' /> UserName
            </label>
            <input
              type='text'
              className='form-control'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder='Enter admin Username'
              required
            />
          </div>

          <div className='mb-3'>
            <label className='form-label'>
              <FaLock className='me-2 icon-fix' /> Password
            </label>
            <input
              type='password'
              className='form-control'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter Password'
              required
            />
          </div>

          <button type='submit' className='btn btn-primary w-100 mt-3'>
            <FaSignInAlt className='me-1' /> Login
          </button>
        </form>
      </div>

      <ToastContainer position='top-center' autoClose={2000} />
    </div>
  );
};

export default AdminLogin;