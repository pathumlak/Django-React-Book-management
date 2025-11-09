from django.shortcuts import render
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import timedelta
from .serializers import (
    UserRegistrationSerializer, 
    UserLoginSerializer, 
    UserSerializer,
    UserProfileSerializer,
    BookSerializer,
    BookCreateSerializer,
    BookBorrowSerializer,
    BookBorrowRequestSerializer,
    BookBorrowUpdateSerializer
)
from .models import CustomUser, Book, BookBorrow

# Create your views here.

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'User created successfully',
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login(request):
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful',
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def user_profile(request):
    serializer = UserProfileSerializer(request.user)
    return Response(serializer.data)


@api_view(['GET'])
def user_dashboard(request):
    if request.user.role != 'user':
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    # Get user's borrowing statistics
    borrowed_books = BookBorrow.objects.filter(user=request.user)
    active_borrows = borrowed_books.filter(status__in=['approved', 'borrowed'])
    
    return Response({
        'message': 'Welcome to User Dashboard',
        'user': UserSerializer(request.user).data,
        'dashboard_data': {
            'total_books_borrowed': borrowed_books.count(),
            'active_borrows': active_borrows.count(),
            'books_due_soon': BookBorrowSerializer(
                borrowed_books.filter(
                    status='borrowed',
                    due_date__lte=timezone.now() + timedelta(days=3)
                ), many=True
            ).data,
            'recent_activity': BookBorrowSerializer(
                borrowed_books.order_by('-request_date')[:5], many=True
            ).data
        }
    })


@api_view(['GET'])
def admin_dashboard(request):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    total_users = CustomUser.objects.count()
    total_regular_users = CustomUser.objects.filter(role='user').count()
    total_admins = CustomUser.objects.filter(role='admin').count()
    total_books = Book.objects.count()
    total_borrows = BookBorrow.objects.count()
    pending_requests = BookBorrow.objects.filter(status='requested').count()
    
    return Response({
        'message': 'Welcome to Admin Dashboard',
        'user': UserSerializer(request.user).data,
        'dashboard_data': {
            'total_users': total_users,
            'total_regular_users': total_regular_users,
            'total_admins': total_admins,
            'total_books': total_books,
            'total_borrows': total_borrows,
            'pending_requests': pending_requests,
            'recent_registrations': UserSerializer(
                CustomUser.objects.order_by('-date_joined')[:5], many=True
            ).data
        }
    })


@api_view(['GET'])
def all_users(request):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    users = CustomUser.objects.all().order_by('-date_joined')
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def change_user_role(request, user_id):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        user = CustomUser.objects.get(id=user_id)
        new_role = request.data.get('role')
        
        if new_role not in ['user', 'admin']:
            return Response({'error': 'Invalid role'}, status=status.HTTP_400_BAD_REQUEST)
        
        user.role = new_role
        user.save()
        
        return Response({
            'message': f'User role updated to {new_role}',
            'user': UserSerializer(user).data
        })
    except CustomUser.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


# Book Management Views
@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])  # Allow anonymous access to view books
def books(request):
    if request.method == 'GET':
        # Anyone can view books
        books = Book.objects.all()
        serializer = BookSerializer(books, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        # Only admins can add books
        if not request.user.is_authenticated or request.user.role != 'admin':
            return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = BookCreateSerializer(data=request.data)
        if serializer.is_valid():
            book = serializer.save(added_by=request.user)
            return Response({
                'message': 'Book added successfully',
                'book': BookSerializer(book).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])  # Allow anonymous access to view book details
def book_detail(request, book_id):
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({'error': 'Book not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = BookSerializer(book)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        if not request.user.is_authenticated or request.user.role != 'admin':
            return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = BookCreateSerializer(book, data=request.data, partial=True)
        if serializer.is_valid():
            book = serializer.save()
            return Response(BookSerializer(book).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        if not request.user.is_authenticated or request.user.role != 'admin':
            return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
        
        book.delete()
        return Response({'message': 'Book deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# Book Borrowing Views
@api_view(['POST'])
def request_book_borrow(request):
    if request.user.role != 'user':
        return Response({'error': 'Only users can borrow books'}, status=status.HTTP_403_FORBIDDEN)
    
    serializer = BookBorrowRequestSerializer(data=request.data)
    if serializer.is_valid():
        book_id = serializer.validated_data['book_id']
        notes = serializer.validated_data.get('notes', '')
        
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({'error': 'Book not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Check if book is available
        if book.available_copies <= 0:
            return Response({'error': 'Book is not available'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user already has an active request for this book
        existing_request = BookBorrow.objects.filter(
            user=request.user,
            book=book,
            status__in=['requested', 'approved', 'borrowed']
        ).exists()
        
        if existing_request:
            return Response({'error': 'You already have an active request for this book'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create borrow request
        borrow_request = BookBorrow.objects.create(
            user=request.user,
            book=book,
            notes=notes
        )
        
        return Response({
            'message': 'Book borrow request submitted successfully',
            'borrow_request': BookBorrowSerializer(borrow_request).data
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def user_borrows(request):
    borrows = BookBorrow.objects.filter(user=request.user).order_by('-request_date')
    serializer = BookBorrowSerializer(borrows, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def all_borrow_requests(request):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    borrows = BookBorrow.objects.all().order_by('-request_date')
    serializer = BookBorrowSerializer(borrows, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_borrow_status(request, borrow_id):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        borrow = BookBorrow.objects.get(id=borrow_id)
    except BookBorrow.DoesNotExist:
        return Response({'error': 'Borrow request not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = BookBorrowUpdateSerializer(borrow, data=request.data, partial=True)
    if serializer.is_valid():
        new_status = serializer.validated_data.get('status')
        
        # Handle status changes and update book availability
        if new_status == 'approved' and borrow.status == 'requested':
            borrow.approved_date = timezone.now()
            borrow.approved_by = request.user
            # Set due date (default 14 days from approval)
            if not serializer.validated_data.get('due_date'):
                borrow.due_date = timezone.now() + timedelta(days=14)
                
        elif new_status == 'borrowed' and borrow.status == 'approved':
            borrow.borrowed_date = timezone.now()
            # Decrease available copies
            borrow.book.available_copies -= 1
            borrow.book.save()
            
        elif new_status == 'returned' and borrow.status in ['borrowed', 'overdue']:
            borrow.return_date = timezone.now()
            # Increase available copies
            borrow.book.available_copies += 1
            borrow.book.save()
            
        elif new_status == 'rejected':
            # No book availability changes needed
            pass
        
        borrow = serializer.save()
        
        return Response({
            'message': f'Borrow request status updated to {new_status}',
            'borrow_request': BookBorrowSerializer(borrow).data
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def borrowing_logs(request):
    if request.user.role != 'admin':
        return Response({'error': 'Access denied. Admin role required.'}, status=status.HTTP_403_FORBIDDEN)
    
    # Get all borrowing activities
    logs = BookBorrow.objects.all().order_by('-request_date')
    serializer = BookBorrowSerializer(logs, many=True)
    
    return Response({
        'message': 'All borrowing logs',
        'logs': serializer.data,
        'summary': {
            'total_requests': logs.count(),
            'pending_requests': logs.filter(status='requested').count(),
            'approved_requests': logs.filter(status='approved').count(),
            'active_borrows': logs.filter(status='borrowed').count(),
            'returned_books': logs.filter(status='returned').count(),
            'overdue_books': logs.filter(status='overdue').count(),
        }
    })
