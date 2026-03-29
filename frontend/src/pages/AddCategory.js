import React, { useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AddCategory = () => {
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/add-category/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_name: categoryName,
            category_description: categoryDescription,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 201) {
        toast.success(data.message);
        setCategoryName("");
        setCategoryDescription("");
      } else {
        toast.error(JSON.stringify(data));
      }
    } catch {
      toast.error("Server error");
    }
  };

  return (
    <AdminLayout>
      <ToastContainer position="top-right" autoClose={2000} />

      <div className="container">
        <div className="card shadow-lg border-0">
          {/* Header */}
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              <i className="fas fa-tags me-2"></i>Add Category
            </h5>
          </div>

          {/* Body */}
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {/* Category Name */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold">
                    Category Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g. Fast Food, Beverages"
                    required
                  />
                  <small className="text-muted">
                    Choose a short and clear category name.
                  </small>
                </div>

                {/* Category Description */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold">
                    Category Description
                  </label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="Brief description of this category"
                    required
                  ></textarea>
                </div>
              </div>

              {/* Button */}
              <button className="btn btn-primary w-100 mt-4">
                <i className="fas fa-plus-circle me-2"></i>
                Add Category
              </button>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AddCategory;
