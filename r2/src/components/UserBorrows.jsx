import React, { useState, useEffect } from 'react';
import { bookService } from '../services/api';

const UserBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserBorrows();
  }, []);

  const fetchUserBorrows = async () => {
    try {
      const response = await bookService.getUserBorrows();
      setBorrows(response);
    } catch (err) {
      setError('Failed to load your borrow history');
    } finally {
      setLoading(false);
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

  const getStatusMessage = (borrow) => {
    switch (borrow.status) {
      case 'requested':
        return 'Your request is pending admin approval.';
      case 'approved':
        return 'Your request has been approved. You can pick up the book.';
      case 'rejected':
        return 'Your request was rejected.';
      case 'borrowed':
        return `You have this book. Due date: ${formatDate(borrow.due_date)}`;
      case 'returned':
        return 'Book has been returned successfully.';
      case 'overdue':
        return `This book is overdue! Due date was: ${formatDate(borrow.due_date)}`;
      default:
        return '';
    }
  };

  if (loading) return <div className="loading">Loading your borrow history...</div>;

  return (
    <div className="user-borrows">
      <h2>My Borrow History</h2>

      {error && <div className="error-message">{error}</div>}

      {borrows.length === 0 ? (
        <div className="no-borrows">
          <p>You haven't borrowed any books yet.</p>
          <p>Browse the available books to make your first borrow request!</p>
        </div>
      ) : (
        <div className="borrows-list">
          {borrows.map(borrow => (
            <div key={borrow.id} className="borrow-card">
              <div className="borrow-header">
                <div className="book-info">
                  {borrow.book.image && (
                    <img src={borrow.book.image} alt={borrow.book.title} className="book-thumbnail" />
                  )}
                  <div className="book-details">
                    <h3>{borrow.book.title}</h3>
                    <p>by {borrow.book.author}</p>
                    <p className="book-price">${borrow.book.price}</p>
                  </div>
                </div>
                
                <div className="borrow-status">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(borrow.status) }}
                  >
                    {borrow.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="borrow-details">
                <div className="detail-row">
                  <span className="label">Request Date:</span>
                  <span>{formatDate(borrow.request_date)}</span>
                </div>
                
                {borrow.approved_date && (
                  <div className="detail-row">
                    <span className="label">Approved Date:</span>
                    <span>{formatDate(borrow.approved_date)}</span>
                  </div>
                )}
                
                {borrow.borrowed_date && (
                  <div className="detail-row">
                    <span className="label">Borrowed Date:</span>
                    <span>{formatDate(borrow.borrowed_date)}</span>
                  </div>
                )}
                
                {borrow.due_date && (
                  <div className="detail-row">
                    <span className="label">Due Date:</span>
                    <span className={borrow.status === 'overdue' ? 'overdue-date' : ''}>
                      {formatDate(borrow.due_date)}
                    </span>
                  </div>
                )}
                
                {borrow.return_date && (
                  <div className="detail-row">
                    <span className="label">Return Date:</span>
                    <span>{formatDate(borrow.return_date)}</span>
                  </div>
                )}

                {borrow.notes && (
                  <div className="detail-row">
                    <span className="label">Notes:</span>
                    <span>{borrow.notes}</span>
                  </div>
                )}
              </div>

              <div className="status-message">
                <p>{getStatusMessage(borrow)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserBorrows;