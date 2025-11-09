from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Book, BookBorrow

# Register your models here.

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'username', 'first_name', 'last_name', 'role', 'is_staff', 'date_joined')
    list_filter = ('role', 'is_staff', 'is_superuser', 'is_active', 'date_joined')
    search_fields = ('email', 'username', 'first_name', 'last_name')
    ordering = ('-date_joined',)
    
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('role',)}),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Custom Fields', {'fields': ('email', 'role')}),
    )


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'price', 'available_copies', 'total_copies', 'added_by', 'created_at')
    list_filter = ('author', 'added_by', 'created_at')
    search_fields = ('title', 'author', 'isbn', 'description')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Book Information', {
            'fields': ('title', 'author', 'description', 'isbn')
        }),
        ('Pricing & Availability', {
            'fields': ('price', 'available_copies', 'total_copies')
        }),
        ('Media', {
            'fields': ('image',)
        }),
        ('Metadata', {
            'fields': ('added_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(BookBorrow)
class BookBorrowAdmin(admin.ModelAdmin):
    list_display = ('user', 'book', 'status', 'request_date', 'due_date', 'approved_by')
    list_filter = ('status', 'request_date', 'approved_date', 'borrowed_date', 'return_date')
    search_fields = ('user__email', 'user__username', 'book__title', 'book__author')
    ordering = ('-request_date',)
    readonly_fields = ('request_date',)
    
    fieldsets = (
        ('Borrow Information', {
            'fields': ('user', 'book', 'status', 'notes')
        }),
        ('Dates', {
            'fields': ('request_date', 'approved_date', 'borrowed_date', 'due_date', 'return_date')
        }),
        ('Approval', {
            'fields': ('approved_by',)
        }),
    )
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing an existing object
            return self.readonly_fields + ('user', 'book')
        return self.readonly_fields
