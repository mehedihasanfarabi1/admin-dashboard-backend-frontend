import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Profile.css";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetchProfile(token);
  }, [navigate]);

  const fetchProfile = (token) => {
    axios.get("http://127.0.0.1:8000/api/users/me/", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => {
      setUser(res.data);
      setEditForm({
        name: res.data.name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
      });
    })
    .catch((err) => {
      console.error("Error fetching profile:", err);
      toast.error("Session expired. Please login again.", {
        position: "top-right",
        autoClose: 3000,
      });

      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      navigate("/login");
    })
    .finally(() => setLoading(false));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    toast.success("Logged out successfully!", {
      position: "top-right",
      autoClose: 2000,
    });
    setTimeout(() => navigate("/login"), 1000);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    // Here you would typically make an API call to update the profile
    const token = localStorage.getItem("token");
    
    axios.put("http://127.0.0.1:8000/api/users/me/", editForm, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => {
      setUser(res.data);
      setIsEditing(false);
      toast.success("Profile updated successfully!", {
        position: "top-right",
        autoClose: 2000,
      });
    })
    .catch((err) => {
      console.error("Error updating profile:", err);
      toast.error("Failed to update profile", {
        position: "top-right",
        autoClose: 3000,
      });
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mt-5">
        <div className="error-state">
          <div className="error-icon">
            <i className="bi bi-person-x"></i>
          </div>
          <h4>No User Data Found</h4>
          <p className="text-muted">Unable to load your profile information.</p>
          <button 
            className="btn btn-primary mt-3"
            onClick={() => navigate("/login")}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="container py-1">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h3 className="profile-title">My Profile</h3>
              <p className="profile-subtitle">Manage your account information and preferences</p>
            </div>
            <div className="col-md-4 text-md-end">
              <button 
                className="btn btn-outline-danger btn-sm"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="row mt-4">
          {/* Left Sidebar */}
          <div className="col-lg-3 mb-4">
            <div className="profile-sidebar card">
              <div className="card-body text-center p-4">
                <div className="avatar-container mb-3">
                  <div className="avatar-wrapper">
                    <img
                      src={user.profile?.avatar || "https://placehold.co/150x150"}
                      alt="avatar"
                      className="avatar-img"
                    />
                    <button className="avatar-edit-btn">
                      <i className="bi bi-camera"></i>
                    </button>
                  </div>
                </div>
                <h4 className="mb-1">{user.name}</h4>
                <p className="text-muted mb-3">
                  <i className="bi bi-person-badge me-1"></i>
                  {user.role?.name || "General User"}
                </p>
                {/* <div className="user-stats">
                  <div className="stat-item">
                    <div className="stat-number">24</div>
                    <div className="stat-label">Projects</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">1.2k</div>
                    <div className="stat-label">Followers</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">89</div>
                    <div className="stat-label">Following</div>
                  </div>
                </div> */}
              </div>

              {/* Navigation Tabs */}
              <div className="sidebar-nav">
                <button 
                  className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <i className="bi bi-person me-2"></i>
                  Profile Information
                </button>
                <button 
                  className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
                  onClick={() => setActiveTab('security')}
                >
                  <i className="bi bi-shield-lock me-2"></i>
                  Security
                </button>
                <button 
                  className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
                  onClick={() => setActiveTab('notifications')}
                >
                  <i className="bi bi-bell me-2"></i>
                  Notifications
                </button>
                <button 
                  className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('settings')}
                >
                  <i className="bi bi-gear me-2"></i>
                  Settings
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-lg-9">
            <div className="profile-content card">
              <div className="card-body p-4">
                
                {activeTab === 'profile' && (
                  <div className="profile-tab">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h4 className="mb-0">Profile Information</h4>
                      {!isEditing ? (
                        <button 
                          className="btn btn-outline-primary"
                          onClick={handleEdit}
                        >
                          <i className="bi bi-pencil me-2"></i>
                          Edit Profile
                        </button>
                      ) : (
                        <div>
                          <button 
                            className="btn btn-outline-secondary me-2"
                            onClick={handleCancel}
                          >
                            Cancel
                          </button>
                          <button 
                            className="btn btn-primary"
                            onClick={handleSave}
                          >
                            Save Changes
                          </button>
                        </div>
                      )}
                    </div>

                    {!isEditing ? (
                      <div className="profile-details">
                        <div className="detail-section mb-4">
                          <h6 className="section-title">
                            <i className="bi bi-person-circle me-2"></i>
                            Personal Information
                          </h6>
                          <div className="row">
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Full Name</label>
                                <p className="detail-value">{user.name}</p>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Email Address</label>
                                <p className="detail-value">{user.email}</p>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Phone Number</label>
                                <p className="detail-value">{user.phone || "Not provided"}</p>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Role</label>
                                <p className="detail-value">
                                  <span className="badge bg-primary">
                                    {user.role?.name || "General User"}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="detail-section">
                          <h6 className="section-title">
                            <i className="bi bi-geo-alt me-2"></i>
                            Contact Information
                          </h6>
                          <div className="detail-item">
                            <label>Address</label>
                            <p className="detail-value">{user.address || "Not provided"}</p>
                          </div>
                        </div>

                        <div className="detail-section mt-4">
                          <h6 className="section-title">
                            <i className="bi bi-calendar-check me-2"></i>
                            Account Information
                          </h6>
                          <div className="row">
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Account Created</label>
                                <p className="detail-value">
                                  {new Date(user.date_joined).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="detail-item">
                                <label>Last Login</label>
                                <p className="detail-value">
                                  {user.last_login ? 
                                    new Date(user.last_login).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    }) : 
                                    "Not available"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="edit-form">
                        <div className="row">
                          <div className="col-md-6 mb-3">
                            <label className="form-label">Full Name *</label>
                            <input
                              type="text"
                              className="form-control"
                              name="name"
                              value={editForm.name}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label className="form-label">Email Address *</label>
                            <input
                              type="email"
                              className="form-control"
                              name="email"
                              value={editForm.email}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label className="form-label">Phone Number</label>
                            <input
                              type="tel"
                              className="form-control"
                              name="phone"
                              value={editForm.phone}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label className="form-label">Role</label>
                            <input
                              type="text"
                              className="form-control"
                              value={user.role?.name || "General User"}
                              disabled
                            />
                          </div>
                          <div className="col-12 mb-3">
                            <label className="form-label">Address</label>
                            <textarea
                              className="form-control"
                              name="address"
                              rows="3"
                              value={editForm.address}
                              onChange={handleInputChange}
                            ></textarea>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="security-tab">
                    <h4 className="mb-4">Security Settings</h4>
                    <div className="security-settings">
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Change Password</h6>
                          <p className="text-muted">Update your password regularly to keep your account secure</p>
                        </div>
                        <button className="btn btn-outline-primary">Change</button>
                      </div>
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Two-Factor Authentication</h6>
                          <p className="text-muted">Add an extra layer of security to your account</p>
                        </div>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" role="switch" />
                        </div>
                      </div>
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Login History</h6>
                          <p className="text-muted">View your recent login activity</p>
                        </div>
                        <button className="btn btn-outline-primary">View</button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div className="notifications-tab">
                    <h4 className="mb-4">Notification Settings</h4>
                    <div className="notification-settings">
                      <div className="notification-item">
                        <div className="notification-info">
                          <h6>Email Notifications</h6>
                          <p className="text-muted">Receive updates via email</p>
                        </div>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" checked role="switch" />
                        </div>
                      </div>
                      <div className="notification-item">
                        <div className="notification-info">
                          <h6>Push Notifications</h6>
                          <p className="text-muted">Receive push notifications on your device</p>
                        </div>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" checked role="switch" />
                        </div>
                      </div>
                      <div className="notification-item">
                        <div className="notification-info">
                          <h6>Newsletter</h6>
                          <p className="text-muted">Subscribe to our newsletter</p>
                        </div>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" role="switch" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="settings-tab">
                    <h4 className="mb-4">Account Settings</h4>
                    <div className="account-settings">
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Privacy Settings</h6>
                          <p className="text-muted">Control who can see your information</p>
                        </div>
                        <button className="btn btn-outline-primary">Manage</button>
                      </div>
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Language Preferences</h6>
                          <p className="text-muted">Choose your preferred language</p>
                        </div>
                        <select className="form-select w-auto">
                          <option>English</option>
                          <option>বাংলা</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <div className="setting-info">
                          <h6>Delete Account</h6>
                          <p className="text-muted">Permanently delete your account</p>
                        </div>
                        <button className="btn btn-outline-danger">Delete</button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}