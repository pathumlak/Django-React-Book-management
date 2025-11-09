import React, { useState, useEffect } from 'react';
import { bookService } from '../services/api';

const BorrowRequests = () => {
  const [borrowRequests, setborrowRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [updatingRequest, setUpdatingRequest] = useState(null);

  useEffect(() => {
    fetchBorrowRequests();
  }, []);

  const fetchBorrowRequests = async () => {
    try {
      const response = await bookService.getAllBorrowRequests();
      setborrowRequests(response);
    } catch (err) {
      setError('Failed to load borrow requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (borrowId, newStatus, notes = '') => {
    setUpdatingRequest(borrowId);
    try {
      await bookService.updateBorrowStatus(borrowId, newStatus, notes);
      fetchBorrowRequests();
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setUpdatingRequest(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'requested': '#ffc107',
      'approved': '#28a745',
      'rejected': '#dc3545',
      'borrowed': '#17a2b8',
      'returned': '#6c757d',
      'overdue': '#fd7e14'
    };
    return colors[status] || '#6c757d';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const filteredRequests = borrowRequests.filter(request => {
    switch (activeTab) {
      case 'pending':
        return request.status === 'requested';
      case 'active':
        return ['approved', 'borrowed'].includes(request.status);
      case 'completed':
        return ['returned', 'rejected'].includes(request.status);
      case 'overdue':
        return request.status === 'overdue';
      default:
        return true;
    }
  });

  if (loading) return <div className="loading">Loading borrow requests...</div>;

  return (
    <div className="borrow-requests">
      <h2>Borrow Requests Management</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="request-tabs">
        <button 
          className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending ({borrowRequests.filter(r => r.status === 'requested').length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active ({borrowRequests.filter(r => ['approved', 'borrowed'].includes(r.status)).length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'overdue' ? 'active' : ''}`}
          onClick={() => setActiveTab('overdue')}
        >
          Overdue ({borrowRequests.filter(r => r.status === 'overdue').length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
          onClick={() => setActiveTab('completed')}
        >
          Completed ({borrowRequests.filter(r => ['returned', 'rejected'].includes(r.status)).length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({borrowRequests.length})
        </button>
      </div>

      <div className="requests-table">
        <div className="table-header">
          <span>User</span>
          <span>Book</span>
          <span>Status</span>
          <span>Request Date</span>
          <span>Due Date</span>
          <span>Notes</span>
          <span>Actions</span>
        </div>

        {filteredRequests.map(request => (
          <div key={request.id} className="table-row">
            <div className="user-info">
              <strong>{request.user.first_name} {request.user.last_name}</strong>
              <br />
              <small>{request.user.email}</small>
            </div>
            
            <div className="book-info">
              <strong>{request.book.title}</strong>
              <br />
              <small>by {request.book.author}</small>
            </div>
            
            <span 
              className="status-badge"
              style={{ backgroundColor: getStatusColor(request.status) }}
            >
              {request.status}
            </span>
            
            <span>{formatDate(request.request_date)}</span>
            <span>{formatDate(request.due_date)}</span>
            
            <div className="notes">
              {request.notes || 'No notes'}
            </div>
            
            <div className="actions">
              {request.status === 'requested' && (
                <div className="request-actions">
                  <button
                    onClick={() => handleStatusUpdate(request.id, 'approved')}
                    className="approve-btn"
                    disabled={updatingRequest === request.id}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(request.id, 'rejected', 'Request denied by admin')}
                    className="reject-btn"
                    disabled={updatingRequest === request.id}
                  >
                    Reject
                  </button>
                </div>
              )}
              
              {request.status === 'approved' && (
                <button
                  onClick={() => handleStatusUpdate(request.id, 'borrowed')}
                  className="borrow-btn"
                  disabled={updatingRequest === request.id}
                >
                  Mark as Borrowed
                </button>
              )}
              
              {(request.status === 'borrowed' || request.status === 'overdue') && (
                <button
                  onClick={() => handleStatusUpdate(request.id, 'returned')}
                  className="return-btn"
                  disabled={updatingRequest === request.id}
                >
                  Mark as Returned
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredRequests.length === 0 && (
        <div className="no-requests">
          No {activeTab === 'all' ? '' : activeTab} requests found.
        </div>
      )}
    </div>
  );
};

export default BorrowRequests;