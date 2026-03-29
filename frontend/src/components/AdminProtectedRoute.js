import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access');
  const isStaff = localStorage.getItem('is_staff');
  const location = useLocation();

  console.log('ProtectedRoute token:', token);
  console.log('ProtectedRoute is_staff:', isStaff);
  console.log('Current path:', location.pathname);

  if (!token) {
    return <Navigate to="/admin-login" replace />;
  }

  // localStorage values are strings
  if (isStaff !== 'true' && isStaff !== 'True') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminProtectedRoute;