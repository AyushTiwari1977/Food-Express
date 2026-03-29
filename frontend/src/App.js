import './App.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AddCategory from './pages/AddCategory';
import ManageCategory from './pages/ManageCategory';
import AddFood from './pages/AddFood';
import ManageFoodItem from './pages/ManageFoodItem';
import EditFood from './pages/EditFood';
import SearchPage from './pages/SearchPage';
import BlogDetails from './pages/BlogDetails';
import Register from './pages/Register';
import FoodDetails from './pages/FoodDetails';
import Cart from './pages/Cart';
import OrderSummary from './pages/OrderSummary';
import Menu from './pages/Menu';
import Payment from './pages/Payment';
import OrderSuccess from './pages/OrderSuccess';
import TrackOrder from './pages/TrackOrder';
import MyOrders from './pages/MyOrders';
import RegisteredUsers from './pages/RegisteredUsers';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import NewOrders from './pages/NewOrders';
import OrdersByStatus from './pages/OrdersByStatus';
import AdminSearch from "./pages/AdminSearch";
import AdminReviews from './pages/AdminReviews';
import AdminProfile from './pages/AdminProfile';

import AdminProtectedRoute from './components/AdminProtectedRoute';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />
  },
  {
    path: "/admin-login",
    element: <AdminLogin />
  },
  {
    path: "/register",
    element: <Register />
  },
  {
    path: "/search",
    element: <SearchPage />
  },
  {
    path: "/blog/:slug",
    element: <BlogDetails />
  },
  {
    path: "/food/:id",
    element: <FoodDetails />
  },
  {
    path: "/cart",
    element: <Cart />
  },
  {
    path: "/order-summary",
    element: <OrderSummary />
  },
  {
    path: "/menu",
    element: <Menu />
  },
  {
    path: "/payment",
    element: <Payment />
  },
  {
    path: "/order-success",
    element: <OrderSuccess />
  },
  {
    path: "/track-order/:orderId",
    element: <TrackOrder />
  },
  {
    path: "/my-orders",
    element: <MyOrders />
  },

  // Protected Admin Routes
  {
    path: "/admin-dashboard",
    element: (
      <AdminProtectedRoute>
        <AdminDashboard />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/users",
    element: (
      <AdminProtectedRoute>
        <RegisteredUsers />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/add-category",
    element: (
      <AdminProtectedRoute>
        <AddCategory />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/manage-category",
    element: (
      <AdminProtectedRoute>
        <ManageCategory />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/add-food",
    element: (
      <AdminProtectedRoute>
        <AddFood />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/manage-food",
    element: (
      <AdminProtectedRoute>
        <ManageFoodItem />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/edit-food/:id",
    element: (
      <AdminProtectedRoute>
        <EditFood />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/analytics",
    element: (
      <AdminProtectedRoute>
        <AnalyticsDashboard />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/orders/new",
    element: (
      <AdminProtectedRoute>
        <NewOrders />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/orders/all",
    element: (
      <AdminProtectedRoute>
        <OrdersByStatus />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/search",
    element: (
      <AdminProtectedRoute>
        <AdminSearch />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/reviews",
    element: (
      <AdminProtectedRoute>
        <AdminReviews />
      </AdminProtectedRoute>
    )
  },
  {
    path: "/admin/profile",
    element: (
      <AdminProtectedRoute>
        <AdminProfile />
      </AdminProtectedRoute>
    )
  }
  
]);

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme="colored"
      />
    </>
  );
}

export default App;