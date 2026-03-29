# when we convert django model into json it is called searialization..
# when we convert json into django model then it is called desearializaton....


from rest_framework import serializers
from .models import *


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id','category_name','category_description','creation_date']
    
class FoodSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.category_name',read_only=True)
    is_available = serializers.BooleanField(required=False, default=True)

    class Meta:
        model = Food
        fields = ['id','category','category_name','item_name','item_description','item_price','item_image','item_quantity','is_available']
    def create(self, validated_data):
        # Force default if frontend sends false or nothing
        validated_data.setdefault('is_available', True)
        return super().create(validated_data)
    


  


class BlogPostSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(read_only=True)  # returns /media/blogs/food.jpg
    class Meta:
        model = BlogPost
        fields = "__all__"




class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = '__all__'
        

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('username', 'first_name', 'last_name', 'email', 'password', 'password2')

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user
    



class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.first_name", read_only=True)

    class Meta:
        model = Review
        fields = "__all__"



class CartSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source="food.item_name", read_only=True)
    food_price = serializers.DecimalField(
        source="food.item_price",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    food_image = serializers.ImageField(source="food.item_image", read_only=True)

    class Meta:
        model = Cart
        fields = [
            "id",
            "food",
            "food_name",
            "food_price",
            "food_image",
            "quantity",
        ]



# foodordering/serializers.py
from rest_framework import serializers
from .models import Address
from django.contrib.auth import get_user_model

User = get_user_model()

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            'id', 'name', 'address_line', 'city', 
            'state', 'pincode', 'is_default'
        ]
        read_only_fields = ['id', 'user']  # user auto-set in view

    def create(self, validated_data):
        # Automatically set current user
        validated_data['user'] = self.context['request'].user
        if validated_data.get('is_default'):
            # Make other addresses non-default
            Address.objects.filter(user=self.context['request'].user).update(is_default=False)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('is_default'):
            # Make other addresses non-default
            Address.objects.filter(user=instance.user).exclude(id=instance.id).update(is_default=False)
        return super().update(instance, validated_data)






class RegisteredUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'is_staff', 'date_joined']




# Add these to your serializers.py
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source='food.item_name', read_only=True)
    food_image = serializers.ImageField(source='food.item_image', read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ['id', 'food', 'food_name', 'food_image', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    items = OrderItemSerializer(source='items.all', many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = ['id', 'user', 'customer_name', 'items', 'total_amount', 'status', 
                 'payment_status', 'payment_method', 'created_at', 'expected_delivery']
    
    def get_customer_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.username





# Serializers for dashboard
class OrderDashboardSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.SerializerMethodField()
    food_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'user',
            'total_amount',
            'status',
            'payment_status',
            'created_at',
            'customer_name',
            'customer_email',
            'food_name'
        ]

    def get_customer_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name if full_name else obj.user.username

    def get_customer_email(self, obj):
        return obj.user.email
    
    def get_food_name(self,obj):
       return [item.food.item_name for item in obj.items.all()]
    


class FoodDashboardSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.category_name')
    
    class Meta:
        model = Food
        fields = ['id', 'item_name', 'item_price', 'category_name', 'is_available']



class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    food_name = serializers.CharField(source='food.item_name', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'user_name',
            'food',
            'food_name',
            'rating',
            'comment',
            'created_at',
        ]

    def get_user_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name if full_name else obj.user.username



class AdminProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)
    email = serializers.EmailField(source='user.email', required=False)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = AdminProfile
        fields = [
            'id', 'profile_image', 'phone_number',
            'first_name', 'last_name', 'email', 'username'
        ]
    
    def validate_phone_number(self, value):
        if value and len(value) > 15:
            raise serializers.ValidationError("Phone number too long")
        return value
    
    def update(self, instance, validated_data):
        # Update profile fields
        profile_fields = {k: v for k, v in validated_data.items() if k != 'user'}
        user_fields = {k.replace('user.', ''): v for k, v in validated_data.items() if k.startswith('user.')}
        
        # Update User model
        user = instance.user
        for field, value in user_fields.items():
            setattr(user, field, value)
        user.save()
        
        # Update AdminProfile
        for field, value in profile_fields.items():
            setattr(instance, field, value)
        instance.save()
        
        return instance
