import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import AdminLayout from '../components/AdminLayout';
import '../styles/adminProfile.css';

const AdminProfile = () => {
  const [profile, setProfile] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    profile_image: '',
  });

  const [previewImage, setPreviewImage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');

      const { data } = await axios.get('http://127.0.0.1:8000/api/admin/profile/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProfile({
        username: data.username || '',
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone_number: data.phone_number || '',
        profile_image: data.profile_image || '',
      });

      if (data.profile_image) {
        setPreviewImage(
          data.profile_image.startsWith('http')
            ? data.profile_image
            : `http://127.0.0.1:8000${data.profile_image}`
        );
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setSaving(true);
    const token = localStorage.getItem('access');

    const formData = new FormData();
    formData.append('first_name', profile.first_name);
    formData.append('last_name', profile.last_name);
    formData.append('email', profile.email);
    formData.append('phone_number', profile.phone_number);

    if (selectedImage) {
      formData.append('profile_image', selectedImage);
    }

    const { data } = await axios.patch(
      'http://127.0.0.1:8000/api/admin/profile/',
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const updatedProfile = data.profile;

    setProfile((prev) => ({
      ...prev,
      username: updatedProfile.username || prev.username,
      first_name: updatedProfile.first_name || '',
      last_name: updatedProfile.last_name || '',
      email: updatedProfile.email || '',
      phone_number: updatedProfile.phone_number || '',
      profile_image: updatedProfile.profile_image || '',
    }));

    if (updatedProfile.profile_image) {
      setPreviewImage(
        updatedProfile.profile_image.startsWith('http')
          ? updatedProfile.profile_image
          : `http://127.0.0.1:8000${updatedProfile.profile_image}`
      );
    }

    setSelectedImage(null);
    toast.success('Profile updated successfully');
  } catch (error) {
    console.error('Error updating profile:', error);
    console.log('Update error response:', error.response?.data);
    toast.error('Failed to update profile');
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <AdminLayout>
        <div className="admin-profile-loading">Loading profile...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-profile-page">
        <div className="admin-profile-container">
          <div className="admin-profile-header">
            <h1>Admin Profile</h1>
            <p>View and update your admin account details.</p>
          </div>

          <form className="admin-profile-form" onSubmit={handleSubmit}>
            <div className="admin-profile-top">
              <div className="admin-profile-image-section">
                <img
                  src={previewImage || '/images/Admin-png.png'}
                  alt="Admin Profile"
                  className="admin-profile-image"
                />
                <label className="upload-btn">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              </div>

              <div className="admin-profile-basic-info">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={profile.username}
                    disabled
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={profile.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={profile.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    name="phone_number"
                    value={profile.phone_number}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <button type="submit" className="save-profile-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProfile;