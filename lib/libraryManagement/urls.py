from django.urls import path
from . import views

urlpatterns = [
    # Authentication URLs
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login, name='login'),
    path('auth/profile/', views.user_profile, name='user_profile'),
    
    # Dashboard URLs
    path('dashboard/user/', views.user_dashboard, name='user_dashboard'),
    path('dashboard/admin/', views.admin_dashboard, name='admin_dashboard'),
    
    # User Management URLs (Admin only)
    path('admin/users/', views.all_users, name='all_users'),
    path('admin/users/<int:user_id>/change-role/', views.change_user_role, name='change_user_role'),
    
    # Book Management URLs
    path('books/', views.books, name='books'),  # GET: list books, POST: add book (admin)
    path('books/<int:book_id>/', views.book_detail, name='book_detail'),  # GET, PUT, DELETE (admin)
    
    # Book Borrowing URLs
    path('borrow/request/', views.request_book_borrow, name='request_book_borrow'),  # POST: request to borrow
    path('borrow/my-requests/', views.user_borrows, name='user_borrows'),  # GET: user's borrow history
    path('borrow/all-requests/', views.all_borrow_requests, name='all_borrow_requests'),  # GET: all requests (admin)
    path('borrow/<int:borrow_id>/update/', views.update_borrow_status, name='update_borrow_status'),  # PUT: update status (admin)
    
    # Logging URLs
    path('admin/logs/', views.borrowing_logs, name='borrowing_logs'),  # GET: all borrowing logs (admin)
]