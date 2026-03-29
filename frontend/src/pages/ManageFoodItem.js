import React, { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { Link } from "react-router-dom";
import { CSVLink } from "react-csv";

const ManageFoodItem = () => {
  const [foods, setFoods] = useState([]);
  const [allFoods, setAllFoods] = useState([]);

useEffect(() => {
  fetch("http://127.0.0.1:8000/api/foods/")
    .then((res) => res.json())
    .then((data) => {
      console.log("API RESPONSE:", data);
      setFoods(data);
      setAllFoods(data);
    })
    .catch((err) => console.error("Fetch error:", err));
}, []);


  const handleSearch = (value) => {
    const keyword = value.toLowerCase();

    if (!keyword) {
      setFoods(allFoods);
    } else {
      const filtered = allFoods.filter((f) =>
        f.item_name.toLowerCase().includes(keyword)
      );
      setFoods(filtered);
    }
  };

  return (
    <AdminLayout>
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">
            <i className="fas fa-utensils text-primary me-2"></i>
            Manage Food Items
          </h4>

          <span className="badge bg-success fs-6">
            Total: {foods.length}
          </span>
        </div>

        {/* Card */}
        <div className="card shadow-lg border-0">
          {/* Toolbar */}
          <div className="card-body pb-0">
            <div className="row g-3 align-items-center mb-3">
              <div className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <i className="fas fa-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search food item..."
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-md-6 text-md-end">
                <CSVLink
                  data={foods}
                  filename="food_items.csv"
                  className="btn btn-success"
                >
                  <i className="fas fa-file-csv me-2"></i>
                  Export CSV
                </CSVLink>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark sticky-top">
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Food Name</th>
                  <th>Category</th>
                  <th>Price (₹)</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {foods.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      No food items found
                    </td>
                  </tr>
                ) : (
                  foods.map((food, index) => (
                    <tr key={food.id}>
                      <td>{index + 1}</td>

                      <td>
                        {food.item_image ? (
                          <img
                            src={food.item_image}
                            alt={food.item_name}
                            className="rounded"
                            style={{
                              width: "45px",
                              height: "45px",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <span className="text-muted">No Image</span>
                        )}
                      </td>

                      <td className="fw-semibold">{food.item_name}</td>

                      <td className="text-muted">{food.category_name}</td>

                      <td>₹ {food.item_price}</td>

                      <td>{food.item_quantity}</td>

                      <td>
                        {food.is_available ? (
                          <span className="badge bg-success">
                            Available
                          </span>
                        ) : (
                          <span className="badge bg-danger">
                            Unavailable
                          </span>
                        )}
                      </td>

                      <td className="text-center">
                        <Link
                          to={`/admin/edit-food/${food.id}`}
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Edit"
                        >
                          <i className="fas fa-edit"></i>
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Delete"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ManageFoodItem;
