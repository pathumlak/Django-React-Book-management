import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import Books from './Books';
import UserBorrows from './UserBorrows';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await authService.getUserDashboard();
        setDashboardData(response.dashboard_data);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>User Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.first_name} {user.last_name}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'books' ? 'active' : ''}`}
          onClick={() => setActiveTab('books')}
        >
          Browse Books
        </button>
        <button 
          className={`tab-btn ${activeTab === 'borrows' ? 'active' : ''}`}
          onClick={() => setActiveTab('borrows')}
        >
          My Borrows
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div>
            <div className="user-profile">
              <h2>Profile Information</h2>
              <div className="profile-item">
                <strong>Email:</strong> {user.email}
              </div>
              <div className="profile-item">
                <strong>Username:</strong> {user.username}
              </div>
              <div className="profile-item">
                <strong>Role:</strong> <span className="role-badge user">{user.role}</span>
              </div>
              <div className="profile-item">
                <strong>Member since:</strong> {new Date(user.date_joined).toLocaleDateString()}
              </div>
            </div>

            {dashboardData && (
              <div className="dashboard-stats">
                <h2>Library Statistics</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Books Borrowed</h3>
                    <p className="stat-number">{dashboardData.total_books_borrowed}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Active Borrows</h3>
                    <p className="stat-number">{dashboardData.active_borrows}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Books Due Soon</h3>
                    <p className="stat-number">{dashboardData.books_due_soon.length}</p>
                  </div>
                </div>

                {dashboardData.recent_activity.length > 0 && (
                  <div className="recent-activity">
                    <h3>Recent Activity</h3>
                    <div className="activity-list">
                      {dashboardData.recent_activity.map((activity, index) => (
                        <div key={index} className="activity-item">
                          <strong>{activity.book.title}</strong> - {activity.status}
                          <small>{new Date(activity.request_date).toLocaleDateString()}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'books' && <Books />}
        {activeTab === 'borrows' && <UserBorrows />}
      </div>
    </div>
  );
};

export default UserDashboard;