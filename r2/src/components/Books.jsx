import React, { useState, useEffect } from 'react';
import { bookService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Books = () => {
  const { user, isUser } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowingBook, setBorrowingBook] = useState(null);
  const [borrowNotes, setBorrowNotes] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await bookService.getAllBooks();
      setBooks(response);
    } catch (err) {
      setError('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowRequest = async (bookId) => {
    if (!isUser) {
      setError('Only users can borrow books');
      return;
    }

    try {
      await bookService.requestBorrow(bookId, borrowNotes);
      setBorrowingBook(null);
      setBorrowNotes('');
      setError('');
      alert('Borrow request submitted successfully!');
      fetchBooks(); // Refresh to update availability
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit borrow request');
    }
  };

  if (loading) return <div className="loading">Loading books...</div>;

  return (
    <div className="books-container">
      <h2>Available Books</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="books-grid">
        {books.map(book => (
          <div key={book.id} className="book-card">
            {book.image && (
              <img src={book.image} alt={book.title} className="book-image" />
            )}
            <div className="book-content">
              <h3>{book.title}</h3>
              <p className="book-author">by {book.author}</p>
              <p className="book-price">${book.price}</p>
              {book.description && (
                <p className="book-description">{book.description}</p>
              )}
              <div className="book-availability">
                <span>Available: {book.available_copies}/{book.total_copies}</span>
              </div>
              
              {isUser && book.available_copies > 0 && (
                <div className="borrow-section">
                  {borrowingBook === book.id ? (
                    <div className="borrow-form">
                      <textarea
                        placeholder="Add a note (optional)..."
                        value={borrowNotes}
                        onChange={(e) => setBorrowNotes(e.target.value)}
                        rows="3"
                      />
                      <div className="borrow-actions">
                        <button 
                          onClick={() => handleBorrowRequest(book.id)}
                          className="submit-btn"
                        >
                          Submit Request
                        </button>
                        <button 
                          onClick={() => setBorrowingBook(null)}
                          className="cancel-btn"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setBorrowingBook(book.id)}
                      className="borrow-btn"
                      disabled={book.available_copies === 0}
                    >
                      Request to Borrow
                    </button>
                  )}
                </div>
              )}
              
              {book.available_copies === 0 && (
                <div className="unavailable">Currently Unavailable</div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {books.length === 0 && !loading && (
        <div className="no-books">No books available at the moment.</div>
      )}
    </div>
  );
};

export default Books;