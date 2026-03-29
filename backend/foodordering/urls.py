from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.views.decorators.csrf import csrf_exempt


urlpatterns = [
    # Auth & User
    path('login/', TokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', UserRegisterAPIView.as_view(), name='register'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
    path("profile/", user_profile, name='user_profile'),

    # Admin login
    path('admin-login/', admin_login_api, name='admin_login_api'),

    # Admin users
    path('admin/users/', registered_users, name='registered_users'),
    path('admin/users/<int:pk>/', admin_user_detail, name='admin_user_detail'),
    path('admin/users/bulk-actions/', bulk_user_actions, name='bulk_user_actions'),

    # Categories
    path('add-category/', add_category, name='add_category'),
    path('categories/', list_categories, name='list_categories'),
    path('categories/', get_categories, name='get_categories'),  # same URL, different views

    # Foods
    path('add-food/', add_food, name='add_food'),
    path('foods/', list_foods, name='list_foods'),
    path('foods/<int:id>/', food_detail, name='food_detail'),
    path('search/', food_search, name='food_search'),
    path('suggestions/', food_suggestions, name='food_suggestions'),
    path('random-foods/', random_foods, name='random_foods'),

    # Cart
    path('cart/add/', add_to_cart, name='add_to_cart'),
    path('cart/', cart_list, name='cart_list'),
    path('cart/<int:pk>/', cart_item_detail, name='cart_item_detail'),
    path('order/summary/', order_summary, name='order_summary'),
    path('cart/order-now/', order_now, name='order_now'),

    # Checkout & Payments
    path('place-order/', place_order, name='place_order'),
    path('create-razorpay-order/', create_razorpay_order, name='create_razorpay_order'),
    path('verify-razorpay-payment/', verify_razorpay_payment, name='verify_razorpay_payment'),

    # Orders & tracking
    path('track-order/<int:order_id>/', track_order, name='track_order'),
    path('my-orders/', my_orders, name='my_orders'),

    # Addresses
    path('addresses/', addresses_list_create, name='addresses-list-create'),
    path('addresses/<int:pk>/', address_detail, name='address-detail'),

    # Menu
    path('menu/', get_menu, name='get_menu'),

    # Blogs & FAQs
    path("blog-recipes/", BlogRecipeListAPI.as_view(), name='blog_recipe_list'),
    path('blog/<slug:slug>/', BlogDetailAPIView.as_view(), name='blog-detail'),
    path('faqs/', FAQListAPIView.as_view(), name='faq-list'),

    # Reviews
    path("foods/<int:food_id>/reviews/", FoodReviewsAPIView.as_view(), name='food_reviews'),



    # Add these to your Django views
    path('admin/orders/', admin_orders_list),
    path('admin/foods/', admin_foods_list), 
    path('admin/revenue/', admin_revenue_summary),
    path('admin/foods/', admin_foods_list, name='admin_foods_list'),
    path('admin/revenue/', admin_revenue_summary, name='admin_revenue_summary'),
    path('admin/users/', registered_users, name='registered_users'),
    path('admin/reviews/', admin_reviews_list, name='admin_reviews_list'),
    path('admin/profile/',admin_profile),
]
