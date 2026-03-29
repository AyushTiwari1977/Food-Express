import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import '../styles/registeredUsers.css';
import {
  FaUsers,
  FaUserShield,
  FaUserCheck,
  FaSearch,
  FaEnvelope,
  FaCalendarAlt,
  FaIdBadge,
  FaEdit,
  FaTrash,
  FaBan,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
} from 'react-icons/fa';

const RegisteredUsers = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [actionLoading, setActionLoading] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('access');

      if (!token) {
        setError('Access token not found. Please login as admin first.');
        return;
      }

      const response = await axios.get('http://127.0.0.1:8000/api/admin/users/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(response.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.detail || 'Failed to load registered users.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim().toLowerCase();
      const username = (user.username || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const search = searchTerm.toLowerCase();

      return (
        fullName.includes(search) ||
        username.includes(search) ||
        email.includes(search) ||
        String(user.id).includes(search)
      );
    });
  }, [users, searchTerm]);

  const totalUsers = users.length;
  const totalAdmins = users.filter((user) => user.is_staff).length;
  const totalNormalUsers = users.filter((user) => !user.is_staff).length;
  const selectedCount = selectedUsers.length;

  const latestUser = useMemo(() => {
    if (!users.length) return null;
    return users[0];
  }, [users]);

  // Admin Actions
  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCount === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const performAction = async (userId, action) => {
  setActionLoading(prev => ({ ...prev, [userId]: true }));
  
  try {
    const token = localStorage.getItem('access');
    const url = `http://127.0.0.1:8000/api/admin/users/${userId}/`;
    
    if (action === 'delete') {
      // ✅ DELETE for deletion
      await axios.delete(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } else {
      // ✅ PATCH for admin toggle (make-admin/remove-admin)
      const data = { is_staff: action === 'make-admin' };
      await axios.patch(url, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }

    // Refresh users list
    fetchUsers();
    setSelectedUsers([]);
  } catch (err) {
    setError(err.response?.data?.detail || `Failed to ${action} user.`);
  } finally {
    setActionLoading(prev => ({ ...prev, [userId]: false }));
  }
};

const performBulkAction = async (action) => {
  if (selectedCount === 0 || !action) return;

  setActionLoading({ bulk: true });
  
  try {
    const token = localStorage.getItem('access');
    
    // ✅ Fix 1: Use correct bulk endpoint URL
    // ✅ Fix 2: Map frontend values to backend expectations
    const backendActionMap = {
      'make-admin': 'make_admin',    // frontend → backend
      'remove-admin': 'remove_admin',
      'delete': 'delete'
    };
    
    const backendAction = backendActionMap[action];
    
    await axios.post(
      'http://127.0.0.1:8000/api/admin/users/bulk-actions/',  // ✅ Correct URL
      { 
        user_ids: selectedUsers, 
        action: backendAction           // ✅ Correct action format
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchUsers();
    setSelectedUsers([]);
    setBulkAction(''); // Reset dropdown
  } catch (err) {
    console.error('Bulk action error:', err.response); // ✅ Debug log
    setError(err.response?.data?.detail || `Failed to ${action} selected users.`);
  } finally {
    setActionLoading({ bulk: false });
  }
};


  const confirmDelete = async (userId) => {
    await performAction(userId, 'delete');
    setShowDeleteModal(false);
    setDeleteUserId(null);
  };

  return (
    <AdminLayout>
      <div className="registered-users-page">
        <div className="users-topbar">
          <div>
            <p className="page-label">Admin / Users Management</p>
            <h1 className="page-title">Registered Users</h1>
            <p className="page-subtitle">
              View all registered users, search them instantly, and manage admin access.
            </p>
          </div>

          <button className="refresh-btn" onClick={fetchUsers}>
            <FaSpinner className="refresh-icon" /> Refresh Users
          </button>
        </div>

        <div className="users-stats-grid">
          <div className="stat-card">
            <div className="stat-icon users-icon">
              <FaUsers />
            </div>
            <div>
              <h3>{totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon admin-icon">
              <FaUserShield />
            </div>
            <div>
              <h3>{totalAdmins}</h3>
              <p>Admins</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon active-icon">
              <FaUserCheck />
            </div>
            <div>
              <h3>{totalNormalUsers}</h3>
              <p>Normal Users</p>
            </div>
          </div>

          <div className="stat-card latest-user-card">
            <div className="stat-icon latest-icon">
              <FaIdBadge />
            </div>
            <div>
              <h3>{latestUser ? latestUser.username : '--'}</h3>
              <p>Latest Registered</p>
            </div>
          </div>
        </div>

        <div className="users-content-card">
          <div className="users-toolbar">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by ID, username, full name, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {selectedCount > 0 && (
              <div className="bulk-actions">
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="bulk-action-select"
                >
                  <option value="">Bulk Actions ({selectedCount})</option>
                  <option value="make-admin">Make Admin</option>      {/* Keep frontend naming */}
                  <option value="remove-admin">Remove Admin</option>
                  <option value="delete">Delete</option>
                </select>

                <button
                  onClick={() => performBulkAction(bulkAction)}
                  disabled={actionLoading.bulk || !bulkAction}
                  className="bulk-action-btn"
                >
                  {actionLoading.bulk ? <FaSpinner className="spin" /> : 'Apply'}
                </button>
              </div>
            )}

            <div className="result-count">
              Showing <span>{filteredUsers.length}</span> of <span>{totalUsers}</span> users
              {selectedCount > 0 && (
                <span className="selected-count"> | {selectedCount} selected</span>
              )}
            </div>
          </div>

          {loading ? (
            <div className="state-box loading-box">
              <div className="loader"></div>
              <p>Loading registered users...</p>
            </div>
          ) : error ? (
            <div className="state-box error-box">
              <p>{error}</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="state-box empty-box">
              <p>No users found for your search.</p>
            </div>
          ) : (
            <>
              <div className="desktop-table-wrapper">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={selectedCount === filteredUsers.length && filteredUsers.length > 0}
                          onChange={toggleSelectAll}
                        />
                      </th>
                      <th>User ID</th>
                      <th>User Info</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Date Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'No full name';
                      const isSelected = selectedUsers.includes(user.id);
                      const isActionLoading = actionLoading[user.id];

                      return (
                        <tr key={user.id} className={isSelected ? 'selected-row' : ''}>
                          <td>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleUserSelection(user.id)}
                            />
                          </td>
                          <td>
                            <span className="user-id-badge">#{user.id}</span>
                          </td>
                          <td>
                            <div className="user-info-cell">
                              <div className="avatar-circle">
                                {(user.username || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h4>{user.username}</h4>
                                <p>{fullName}</p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="email-cell">
                              <FaEnvelope />
                              <span>{user.email || 'No email'}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`role-badge ${user.is_staff ? 'admin' : 'user'}`}>
                              {user.is_staff ? 'Admin' : 'User'}
                            </span>
                          </td>
                          <td>
                            <div className="date-cell">
                              <FaCalendarAlt />
                              <span>{new Date(user.date_joined).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="user-actions">
                              <button
                                onClick={() => performAction(user.id, user.is_staff ? 'remove-admin' : 'make-admin')}
                                disabled={isActionLoading}
                                title={user.is_staff ? 'Remove Admin' : 'Make Admin'}
                                className="action-btn admin-toggle"
                              >
                                {isActionLoading ? (
                                  <FaSpinner className="spin" />
                                ) : (
                                  <FaUserShield />
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  setDeleteUserId(user.id);
                                  setShowDeleteModal(true);
                                }}
                                disabled={isActionLoading}
                                title="Delete User"
                                className="action-btn delete"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mobile-user-cards">
                {filteredUsers.map((user) => {
                  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'No full name';
                  const isSelected = selectedUsers.includes(user.id);
                  const isActionLoading = actionLoading[user.id];

                  return (
                    <div className={`user-card ${isSelected ? 'selected' : ''}`} key={user.id}>
                      <div className="user-card-top">
                        <div className="user-card-profile">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleUserSelection(user.id)}
                            className="mobile-checkbox"
                          />
                          <div className="avatar-circle">
                            {(user.username || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3>{user.username}</h3>
                            <p>{fullName}</p>
                          </div>
                        </div>
                        <span className={`role-badge ${user.is_staff ? 'admin' : 'user'}`}>
                          {user.is_staff ? 'Admin' : 'User'}
                        </span>
                      </div>

                      <div className="user-card-body">
                        <div className="info-row">
                          <span className="info-label">User ID</span>
                          <span className="info-value">#{user.id}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Email</span>
                          <span className="info-value break-text">{user.email || 'No email'}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Joined</span>
                          <span className="info-value">
                            {new Date(user.date_joined).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="mobile-actions">
                        <button
                          onClick={() => performAction(user.id, user.is_staff ? 'remove-admin' : 'make-admin')}
                          disabled={isActionLoading}
                          className="action-btn admin-toggle"
                        >
                          {isActionLoading ? <FaSpinner className="spin" /> : <FaUserShield />}
                        </button>
                        <button
                          onClick={() => {
                            setDeleteUserId(user.id);
                            setShowDeleteModal(true);
                          }}
                          className="action-btn delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <div className="modal-header">
              <FaExclamationTriangle className="modal-icon" />
              <h3>Delete User</h3>
            </div>
            <p>Are you sure you want to delete this user? This action cannot be undone.</p>
            <div className="modal-actions">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn-cancel"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmDelete(deleteUserId)}
                className="btn-danger"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default RegisteredUsers;
