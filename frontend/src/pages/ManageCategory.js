import React, { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { Link } from "react-router-dom";
import { CSVLink } from "react-csv";

const ManageCategory = () => {
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/categories/")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data);
        setAllCategories(data);
      });
  }, []);

  const handleSearch = (value) => {
    const keyword = value.toLowerCase();

    if (!keyword) {
      setCategories(allCategories);
    } else {
      const filtered = allCategories.filter((c =>
        c.category_name.toLowerCase().includes(keyword)
      ));
      setCategories(filtered);
    }
  };

  return (
    <AdminLayout>
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">
            <i className="fas fa-list-alt text-primary me-2"></i>
            Manage Food Categories
          </h4>

          <span className="badge bg-success fs-6">
            Total: {categories.length}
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
                    placeholder="Search category..."
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-md-6 text-md-end">
                <CSVLink
                  data={categories}
                  filename="category_list.csv"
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
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Created On</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No categories found
                    </td>
                  </tr>
                ) : (
                  categories.map((cat, index) => (
                    <tr key={cat.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{cat.category_name}</td>
                      <td className="text-muted">
                        {cat.category_description}
                      </td>
                      <td>
                        {new Date(cat.creation_date).toLocaleDateString()}
                      </td>
                      <td className="text-center">
                        <Link
                          to={`/admin/edit-category/${cat.id}`}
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

export default ManageCategory;
