import React, { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AddFood = () => {
  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState(null);

  const [formData, setFormData] = useState({
    category: "",
    item_name: "",
    item_price: "",
    item_description: "",
    item_image: null,
    item_quantity: "",
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/categories/")
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({ ...prev, item_image: file }));
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value) data.append(key, value);
    });

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/add-food/",
        {
          method: "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (response.status === 201) {
        toast.success(result.message);
        setFormData({
          category: "",
          item_name: "",
          item_price: "",
          item_description: "",
          item_image: null,
          item_quantity: "",
        });
        setPreview(null);
      } else {
        toast.error(JSON.stringify(result));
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
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              <i className="fas fa-utensils me-2"></i>Add Food Item
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="row g-3">
                {/* Category */}
                <div className="col-md-6">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Food Name */}
                <div className="col-md-6">
                  <label className="form-label">Food Name</label>
                  <input
                    type="text"
                    name="item_name"
                    className="form-control"
                    value={formData.item_name}
                    onChange={handleChange}
                    placeholder="Burger, Pizza..."
                    required
                  />
                </div>

                {/* Quantity */}
                <div className="col-md-6">
                  <label className="form-label">Quantity</label>
                  <input
                    type="text"
                    name="item_quantity"
                    className="form-control"
                    value={formData.item_quantity}
                    onChange={handleChange}
                    placeholder="Full / Half / 2 pcs"
                    required
                  />
                </div>

                {/* Price */}
                <div className="col-md-6">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="item_price"
                    className="form-control"
                    value={formData.item_price}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Description */}
                <div className="col-md-12">
                  <label className="form-label">Description</label>
                  <textarea
                    name="item_description"
                    className="form-control"
                    rows="3"
                    value={formData.item_description}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {/* Image */}
                <div className="col-md-6">
                  <label className="form-label">Food Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleFileChange}
                  />
                </div>

                {/* Image Preview */}
                <div className="col-md-6 d-flex align-items-center">
                  {preview ? (
                    <img
                      src={preview}
                      alt="preview"
                      className="img-thumbnail"
                      style={{ maxHeight: "150px" }}
                    />
                  ) : (
                    <div className="text-muted">No image selected</div>
                  )}
                </div>
              </div>

              <button className="btn btn-primary w-100 mt-4">
                <i className="fas fa-plus-circle me-2"></i>Add Food
              </button>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AddFood;
