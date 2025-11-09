import React, { useState, useEffect } from 'react';
import { bookService } from '../services/api';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all'); // all, available, unavailable
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, title, author, price
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: '',
    image: '',
    description: '',
    isbn: '',
    available_copies: 1,
    total_copies: 1
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  // Filter and search effect
  useEffect(() => {
    let filtered = [...books];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(book => 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply availability filter
    if (filterBy === 'available') {
      filtered = filtered.filter(book => book.available_copies > 0);
    } else if (filterBy === 'unavailable') {
      filtered = filtered.filter(book => book.available_copies === 0);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'author':
          return a.author.localeCompare(b.author);
        case 'price':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'newest':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    setFilteredBooks(filtered);
  }, [books, searchTerm, filterBy, sortBy]);

  const fetchBooks = async () => {
    try {
      const response = await bookService.getAllBooks();
      setBooks(response);
      setFilteredBooks(response);
    } catch (err) {
      setError('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingBook) {
        await bookService.updateBook(editingBook.id, formData);
        setEditingBook(null);
      } else {
        await bookService.addBook(formData);
        setShowAddForm(false);
      }
      
      resetForm();
      fetchBooks();
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData) {
        const errorMessages = Object.values(errorData).flat().join(', ');
        setError(errorMessages);
      } else {
        setError('Failed to save book');
      }
    }
  };

  const handleEdit = (book) => {
    setFormData({
      title: book.title,
      author: book.author,
      price: book.price,
      image: book.image || '',
      description: book.description || '',
      isbn: book.isbn || '',
      available_copies: book.available_copies,
      total_copies: book.total_copies
    });
    setEditingBook(book);
    setShowAddForm(true);
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await bookService.deleteBook(bookId);
        fetchBooks();
      } catch (err) {
        setError('Failed to delete book');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      price: '',
      image: '',
      description: '',
      isbn: '',
      available_copies: 1,
      total_copies: 1
    });
    setEditingBook(null);
    setShowAddForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterBy('all');
    setSortBy('newest');
  };

  if (loading) return <div className="loading">Loading books...</div>;

  return (
    <div className="book-management">
      <div className="management-header">
        <h2>Book Management</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="add-btn"
        >
          {showAddForm ? 'Cancel' : 'Add New Book'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Search and Filter Controls */}
      <div className="search-filter-controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by title, author, or ISBN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label>Filter by:</label>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Books</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A-Z)</option>
              <option value="author">Author (A-Z)</option>
              <option value="price">Price (Low to High)</option>
            </select>
          </div>

          <button onClick={clearFilters} className="clear-filters-btn">
            Clear Filters
          </button>
        </div>

        <div className="results-info">
          Showing {filteredBooks.length} of {books.length} books
        </div>
      </div>

      {showAddForm && (
        <div className="book-form">
          <h3>{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Title:</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Author:</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Price ($):</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>ISBN:</label>
                <input
                  type="text"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Image URL:</label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                placeholder="https://example.com/book-cover.jpg"
              />
            </div>

            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Total Copies:</label>
                <input
                  type="number"
                  name="total_copies"
                  value={formData.total_copies}
                  onChange={handleInputChange}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Available Copies:</label>
                <input
                  type="number"
                  name="available_copies"
                  value={formData.available_copies}
                  onChange={handleInputChange}
                  min="0"
                  max={formData.total_copies}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingBook ? 'Update Book' : 'Add Book'}
              </button>
              <button type="button" onClick={resetForm} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="books-table">
        <div className="table-header">
          <span>Cover</span>
          <span>Title</span>
          <span>Author</span>
          <span>Price</span>
          <span>Copies</span>
          <span>Actions</span>
        </div>
        {filteredBooks.map(book => (
          <div key={book.id} className="table-row">
            <div className="book-cover">
              {book.image ? (
                <img src={book.image} alt={book.title} />
              ) : (
                <div className="no-image">No Image</div>
              )}
            </div>
            <span className="book-title">{book.title}</span>
            <span>{book.author}</span>
            <span>${book.price}</span>
            <span className={book.available_copies === 0 ? 'unavailable-stock' : ''}>
              {book.available_copies}/{book.total_copies}
            </span>
            <div className="actions">
              <button onClick={() => handleEdit(book)} className="edit-btn">
                Edit
              </button>
              <button onClick={() => handleDelete(book.id)} className="delete-btn">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && books.length > 0 && (
        <div className="no-results">
          No books match your search criteria. Try adjusting your filters.
        </div>
      )}

      {books.length === 0 && (
        <div className="no-books">No books added yet.</div>
      )}
    </div>
  );
};

export default BookManagement;