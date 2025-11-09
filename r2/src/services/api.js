import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data;
          localStorage.setItem('access_token', access);
          
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register/', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login/', credentials);
    const { access, refresh, user } = response.data;
    
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile/');
    return response.data;
  },

  getUserDashboard: async () => {
    const response = await api.get('/dashboard/user/');
    return response.data;
  },

  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin/');
    return response.data;
  },

  getAllUsers: async () => {
    const response = await api.get('/admin/users/');
    return response.data;
  },

  changeUserRole: async (userId, role) => {
    const response = await api.post(`/admin/users/${userId}/change-role/`, { role });
    return response.data;
  },
};

export const bookService = {
  getAllBooks: async () => {
    const response = await api.get('/books/');
    return response.data;
  },

  getBook: async (bookId) => {
    const response = await api.get(`/books/${bookId}/`);
    return response.data;
  },

  addBook: async (bookData) => {
    const response = await api.post('/books/', bookData);
    return response.data;
  },

  updateBook: async (bookId, bookData) => {
    const response = await api.put(`/books/${bookId}/`, bookData);
    return response.data;
  },

  deleteBook: async (bookId) => {
    const response = await api.delete(`/books/${bookId}/`);
    return response.data;
  },

  requestBorrow: async (bookId, notes = '') => {
    const response = await api.post('/borrow/request/', { book_id: bookId, notes });
    return response.data;
  },

  getUserBorrows: async () => {
    const response = await api.get('/borrow/my-requests/');
    return response.data;
  },

  getAllBorrowRequests: async () => {
    const response = await api.get('/borrow/all-requests/');
    return response.data;
  },

  updateBorrowStatus: async (borrowId, status, notes = '', dueDate = null) => {
    const data = { status, notes };
    if (dueDate) data.due_date = dueDate;
    const response = await api.put(`/borrow/${borrowId}/update/`, data);
    return response.data;
  },

  getBorrowingLogs: async () => {
    const response = await api.get('/admin/logs/');
    return response.data;
  },
};

export default api;