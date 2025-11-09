from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser, Book, BookBorrow


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ('email', 'username', 'password', 'password_confirm', 'first_name', 'last_name')

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = CustomUser.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            user = authenticate(username=email, password=password)
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include email and password')


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'first_name', 'last_name', 'role', 'date_joined')
        read_only_fields = ('id', 'date_joined')


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'first_name', 'last_name', 'role')
        read_only_fields = ('id', 'email', 'role')


class BookSerializer(serializers.ModelSerializer):
    added_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Book
        fields = (
            'id', 'title', 'author', 'price', 'image', 'description', 
            'isbn', 'available_copies', 'total_copies', 'added_by', 
            'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'added_by', 'created_at', 'updated_at')


class BookCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = (
            'title', 'author', 'price', 'image', 'description', 
            'isbn', 'available_copies', 'total_copies'
        )


class BookBorrowSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    book = BookSerializer(read_only=True)
    approved_by = UserSerializer(read_only=True)
    
    class Meta:
        model = BookBorrow
        fields = (
            'id', 'user', 'book', 'status', 'request_date', 'approved_date',
            'borrowed_date', 'due_date', 'return_date', 'approved_by', 'notes'
        )
        read_only_fields = ('id', 'user', 'book', 'approved_by', 'request_date')


class BookBorrowRequestSerializer(serializers.Serializer):
    book_id = serializers.IntegerField()
    notes = serializers.CharField(required=False, allow_blank=True)


class BookBorrowUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookBorrow
        fields = ('status', 'notes', 'due_date')
        
    def validate_status(self, value):
        allowed_transitions = {
            'requested': ['approved', 'rejected'],
            'approved': ['borrowed', 'rejected'],
            'borrowed': ['returned', 'overdue'],
            'overdue': ['returned']
        }
        
        current_status = self.instance.status if self.instance else None
        if current_status and value not in allowed_transitions.get(current_status, []):
            raise serializers.ValidationError(
                f"Cannot change status from {current_status} to {value}"
            )
        return value