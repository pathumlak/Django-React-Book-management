import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService, bookService } from '../services/api';
import BookManagement from './BookManagement';
import BorrowRequests from './BorrowRequests';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [borrowingLogs, setBorrowingLogs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardResponse, usersResponse, logsResponse] = await Promise.all([
          authService.getAdminDashboard(),
          authService.getAllUsers(),
          bookService.getBorrowingLogs()
        ]);
        setDashboardData(dashboardResponse.dashboard_data);
        setAllUsers(usersResponse);
        setBorrowingLogs(logsResponse);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await authService.changeUserRole(userId, newRole);
      
      // Update the users list
      setAllUsers(prevUsers =>
        prevUsers.map(u =>
          u.id === userId ? { ...u, role: newRole } : u
        )
      );

      // Update dashboard data
      const updatedDashboard = await authService.getAdminDashboard();
      setDashboardData(updatedDashboard.dashboard_data);
    } catch (err) {
      setError('Failed to change user role');
    }
  };

  if (loading) {
    return <div className="loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="dashboard-container admin">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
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
          Book Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'borrows' ? 'active' : ''}`}
          onClick={() => setActiveTab('borrows')}
        >
          Borrow Requests
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Activity Logs
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && dashboardData && (
          <div>
            <div className="dashboard-stats">
              <h2>System Statistics</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-number">{dashboardData.total_users}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Books</h3>
                  <p className="stat-number">{dashboardData.total_books}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Borrows</h3>
                  <p className="stat-number">{dashboardData.total_borrows}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Requests</h3>
                  <p className="stat-number">{dashboardData.pending_requests}</p>
                </div>
                <div className="stat-card">
                  <h3>Regular Users</h3>
                  <p className="stat-number">{dashboardData.total_regular_users}</p>
                </div>
                <div className="stat-card">
                  <h3>Administrators</h3>
                  <p className="stat-number">{dashboardData.total_admins}</p>
                </div>
              </div>
            </div>

            <div className="recent-registrations">
              <h2>Recent Registrations</h2>
              <div className="users-list">
                {dashboardData.recent_registrations.map(recentUser => (
                  <div key={recentUser.id} className="user-item">
                    <div className="user-details">
                      <strong>{recentUser.first_name} {recentUser.last_name}</strong>
                      <span className="user-email">{recentUser.email}</span>
                    </div>
                    <span className={`role-badge ${recentUser.role}`}>
                      {recentUser.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'books' && <BookManagement />}
        {activeTab === 'borrows' && <BorrowRequests />}

        {activeTab === 'users' && (
          <div className="user-management">
            <h2>User Management</h2>
            <div className="users-table">
              <div className="table-header">
                <span>Name</span>
                <span>Email</span>
                <span>Username</span>
                <span>Role</span>
                <span>Actions</span>
              </div>
              {allUsers.map(userItem => (
                <div key={userItem.id} className="table-row">
                  <span>{userItem.first_name} {userItem.last_name}</span>
                  <span>{userItem.email}</span>
                  <span>{userItem.username}</span>
                  <span className={`role-badge ${userItem.role}`}>
                    {userItem.role}
                  </span>
                  <div className="actions">
                    {userItem.id !== user.id && (
                      <select
                        value={userItem.role}
                        onChange={(e) => handleRoleChange(userItem.id, e.target.value)}
                        className="role-select"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'logs' && borrowingLogs && (
          <div className="activity-logs">
            <h2>User Activity Logs</h2>
            
            <div className="logs-summary">
              <h3>Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span>Total Requests:</span>
                  <strong>{borrowingLogs.summary.total_requests}</strong>
                </div>
                <div className="summary-item">
                  <span>Pending:</span>
                  <strong>{borrowingLogs.summary.pending_requests}</strong>
                </div>
                <div className="summary-item">
                  <span>Active Borrows:</span>
                  <strong>{borrowingLogs.summary.active_borrows}</strong>
                </div>
                <div className="summary-item">
                  <span>Returned:</span>
                  <strong>{borrowingLogs.summary.returned_books}</strong>
                </div>
                <div className="summary-item">
                  <span>Overdue:</span>
                  <strong>{borrowingLogs.summary.overdue_books}</strong>
                </div>
              </div>
            </div>

            <div className="logs-table">
              <div className="table-header">
                <span>User</span>
                <span>Book</span>
                <span>Status</span>
                <span>Request Date</span>
                <span>Actions</span>
              </div>
              {borrowingLogs.logs.map(log => (
                <div key={log.id} className="table-row">
                  <div className="user-info">
                    <strong>{log.user.first_name} {log.user.last_name}</strong>
                    <br />
                    <small>{log.user.email}</small>
                  </div>
                  <div className="book-info">
                    <strong>{log.book.title}</strong>
                    <br />
                    <small>by {log.book.author}</small>
                  </div>
                  <span className={`role-badge ${log.status}`}>
                    {log.status}
                  </span>
                  <span>{new Date(log.request_date).toLocaleDateString()}</span>
                  <div className="log-actions">
                    <small>
                      {log.approved_by && (
                        <>Approved by: {log.approved_by.first_name} {log.approved_by.last_name}</>
                      )}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;