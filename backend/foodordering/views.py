import random
from django.shortcuts import render
from django.contrib.auth import authenticate
from rest_framework .decorators import api_view, parser_classes, permission_classes
from rest_framework.response import Response
from .models import User, Category,Food , BlogPost,FAQ,Review,Cart
from django.db.models import Q        # FIXED
from .serializers import CategorySerializer , FoodSerializer,BlogPostSerializer , FAQSerializer, ReviewSerializer, AddressSerializer
    # FIXED
from rest_framework.parsers import MultiPartParser,FormParser
from rest_framework.views import APIView
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny

# Create your views here.

@api_view(['POST'])
def admin_login_api(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)

    if user is not None and user.is_staff:
        refresh = RefreshToken.for_user(user)

        return Response({
            "message": "Login Successful",
            "username": user.username,
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "is_staff": user.is_staff
        }, status=status.HTTP_200_OK)

    return Response({
        "message": "Invalid Credentials"
    }, status=status.HTTP_401_UNAUTHORIZED)
    
# add-category

@api_view(['POST'])
def add_category(request):
    category_name = request.data.get('category_name')
    category_description = request.data.get('category_description')   # NEW FIELD

    # Save into database
    Category.objects.create(
        category_name=category_name,
        category_description=category_description
    )

    return Response({"message": "Category added successfully"}, status=201)



@api_view(['GET'])
@permission_classes([AllowAny])
def list_categories(request):
    
    # Save into database
    categories = Category.objects.all()
    serializer = CategorySerializer(categories,many=True)

    return Response(serializer.data)



@api_view(['POST'])
@parser_classes([MultiPartParser,FormParser])
def add_food(request):
    serializer = FoodSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Food_item has been added successfully"}, status=201)
    return Response(serializer.errors, status=400)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_foods(request):
    foods = Food.objects.all().order_by('-id')
    serializer = FoodSerializer(
        foods,
        many=True,
        context={'request': request}
    )
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([AllowAny])
def food_search(request):
    query =  request.GET.get('q','')
    foods = Food.objects.filter(item_name__icontains=query)
    serializer = FoodSerializer(foods,many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def food_suggestions(request):
    query = request.GET.get('q', '')

    foods = Food.objects.filter(
        Q(item_name__icontains=query), 
        is_available=True
    )[:8]

    data = [
        {
            "id": food.id,
            "item_name": food.item_name,
            "item_price": food.item_price,
            "item_image": food.item_image.url if food.item_image else ""
        }
        for food in foods
    ]

    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def random_foods(request):
    foods = list(Food.objects.filter(is_available=True))
    random.shuffle(foods)

    # return only 8 random items
    foods = foods[:8]

    serializer = FoodSerializer(foods, many=True)
    return Response(serializer.data)


class BlogRecipeListAPI(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        posts = BlogPost.objects.order_by("-created_at")[:8]
        serializer = BlogPostSerializer(posts, many=True)
        return Response(serializer.data)
    

    # views.py
class BlogDetailAPIView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    queryset = BlogPost.objects.all()
    serializer_class = BlogPostSerializer
    lookup_field = "slug"


class FAQListAPIView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        faqs = FAQ.objects.all().order_by('-created_at')
        serializer = FAQSerializer(faqs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    


from rest_framework import status, generics, permissions
from .serializers import UserRegisterSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

# 1️⃣ Register
class UserRegisterAPIView(generics.CreateAPIView):
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)

# 2️⃣ Logout (JWT Blacklist or simple delete token)
class LogoutAPIView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()  # requires simplejwt blacklist app
            return Response({"message": "Logged out successfully"}, status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response({"error": "Invalid token"}, status=status.HTTP_400_BAD_REQUEST)




from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user
    return Response({
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email
    })

from django.shortcuts import get_object_or_404
@api_view(['GET'])
@permission_classes([AllowAny])
def food_detail(request,id):
    food = get_object_or_404(Food,id=id)

    serializer = FoodSerializer(food)
    return Response(serializer.data)



class FoodReviewsAPIView(APIView):
    permission_classes = [AllowAny]
    def get(self, request, food_id):
        reviews = Review.objects.filter(food_id=food_id)
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)


from django.core.exceptions import ObjectDoesNotExist
from django.contrib.auth import get_user_model
User = get_user_model()

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    food_id = request.data.get('food_id')
    try:
        # request.user is a User instance if JWT is configured correctly
        user = request.user
        if not isinstance(user, User):
            # fallback: resolve by ID
            user = User.objects.get(id=request.user.id)

        food = Food.objects.get(id=food_id)

        cart, created = Cart.objects.get_or_create(
            user=user,
            food=food,
            is_order_placed=False,
            defaults={'quantity': 1}
        )

        if not created:
            cart.quantity += 1
            cart.save()

        return Response({"message": "Food added to Cart Successfully"}, status=200)

    except Food.DoesNotExist:
        return Response({"message": "Food not found"}, status=404)
    except User.DoesNotExist:
        return Response({"message": "User not found"}, status=404)
    except Exception as e:
        return Response({"message": str(e)}, status=400)
    



from rest_framework.response import Response
from .models import Cart
from .serializers import CartSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_list(request):
    carts = Cart.objects.filter(user=request.user, is_order_placed=False)
    serializer = CartSerializer(carts, many=True)
    return Response(serializer.data)






from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Cart

@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_item_detail(request, pk):
    try:
        cart_item = Cart.objects.get(
            id=pk,
            user=request.user,
            is_order_placed=False
        )
    except Cart.DoesNotExist:
        return Response({"message": "Cart item not found"}, status=404)

    # INCREMENT / DECREMENT
    if request.method == "PATCH":
        action = request.data.get("action")

        if action == "increment":
            cart_item.quantity += 1
            cart_item.save()
            return Response({"message": "Quantity increased"})

        if action == "decrement":
            if cart_item.quantity > 1:
                cart_item.quantity -= 1
                cart_item.save()
                return Response({"message": "Quantity decreased"})
            else:
                cart_item.delete()
                return Response({"message": "Item removed"})

        return Response({"message": "Invalid action"}, status=400)

    # REMOVE
    if request.method == "DELETE":
        cart_item.delete()
        return Response({"message": "Item removed"})



from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Avg
from .models import Cart

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_summary(request):
    user = request.user
    food_id = request.query_params.get("food_id")  # optional filter

    if food_id:
        cart_items = Cart.objects.filter(user=user, is_order_placed=False, food__id=food_id)
    else:
        cart_items = Cart.objects.filter(user=user, is_order_placed=False)

    items_data = []
    total_price = 0

    for item in cart_items:
        # 🔹 Safe avg_rating computation
        reviews = item.food.reviews.all()  # related_name="reviews" in Food model
        if reviews.exists():
            avg_rating = reviews.aggregate(Avg('rating'))['rating__avg'] or 0
        else:
            avg_rating = 0  # 🔹 Default to 0 if no reviews

        subtotal = item.quantity * float(item.food.item_price)
        total_price += subtotal

        items_data.append({
            "food_id": item.food.id,
            "name": item.food.item_name,
            "item_image": item.food.item_image.url if item.food.item_image else "",
            "item_price": float(item.food.item_price),
            "quantity": item.quantity,
            "rating": round(avg_rating, 1),  # optional 1 decimal
            "subtotal": subtotal,
        })

    delivery_charge = 1  # example
    grand_total = total_price + delivery_charge

    return Response({
        "items": items_data,
        "total_price": total_price,
        "delivery_charge": delivery_charge,
        "grand_total": grand_total,
        "expected_delivery": "30-40 mins"
    })



# views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Cart, Food

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def order_now(request):
    user = request.user
    food_id = request.data.get("food_id")
    quantity = request.data.get("quantity", 1)

    if not food_id:
        return Response({"success": False, "message": "Food ID is required"}, status=400)

    try:
        food = Food.objects.get(id=food_id)
    except Food.DoesNotExist:
        return Response({"success": False, "message": "Food not found"}, status=404)

    # Check if already in cart (not ordered)
    cart_item, created = Cart.objects.get_or_create(
        user=user,
        food=food,
        is_order_placed=False,
        defaults={"quantity": quantity},
    )

    if not created:
        cart_item.quantity = quantity
        cart_item.save()

    return Response({"success": True, "message": "Proceeding to order"})





# Replace your existing address views with these (around line 400+):

from rest_framework import status
from .models import Address

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def addresses_list_create(request):
    if request.method == "GET":
        addresses = request.user.addresses.all().order_by("-is_default")
        serializer = AddressSerializer(addresses, many=True)
        return Response(serializer.data)
    
    elif request.method == "POST":
        serializer = AddressSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["PUT", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def address_detail(request, pk):
    try:
        address = Address.objects.get(id=pk, user=request.user)
    except Address.DoesNotExist:
        return Response({"error": "Address not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method in ["PUT", "PATCH"]:
        serializer = AddressSerializer(address, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == "DELETE":
        address.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)




# for menuu



from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Food, Category
from .serializers import FoodSerializer, CategorySerializer

@api_view(['GET'])
@permission_classes([AllowAny])
def get_menu(request):
    foods = Food.objects.all()
    serializer = FoodSerializer(foods, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)






# email



from django.core.mail import send_mail
from django.conf import settings

def send_order_confirmation_email(user, order, order_items):
    if not user.email:
        print("User email not found")
        return

    user_name = user.first_name if user.first_name else user.email

    items_text = ""
    for item in order_items:
        subtotal = float(item.price) * item.quantity
        items_text += f"- {item.food.item_name} x {item.quantity} = ₹{subtotal}\n"

    address_text = "N/A"
    if order.address:
        address_text = (
            f"{order.address.name}\n"
            f"{order.address.address_line}\n"
            f"{order.address.city}, {order.address.state} - {order.address.pincode}"
        )

    expected_delivery_text = (
        order.expected_delivery.strftime("%d %b %Y, %I:%M %p")
        if order.expected_delivery else "Will be updated soon"
    )

    message = f"""
Hello {user_name},

Your order has been placed successfully.

Order ID: #{order.id}
Status: {order.status}
Payment Method: {order.payment_method}
Total Amount: ₹{float(order.total_amount)}
Expected Delivery: {expected_delivery_text}

Delivery Address:
{address_text}

Ordered Items:
{items_text}

Thank you for ordering with us.
"""

    send_mail(
        subject=f"Order Confirmation - #{order.id}",
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )




from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
from .models import Cart, Order, OrderItem, Address

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def place_order(request):
    user = request.user
    address_id = request.data.get("address_id")
    payment_method = request.data.get("payment_method", "cod")
    food_id = request.data.get("food_id")

    if not address_id:
        return Response({"success": False, "message": "Address is required"}, status=400)

    try:
        address = Address.objects.get(id=address_id, user=user)
    except Address.DoesNotExist:
        return Response({"success": False, "message": "Address not found"}, status=404)

    if food_id:
        cart_items = Cart.objects.filter(user=user, is_order_placed=False, food__id=food_id)
    else:
        cart_items = Cart.objects.filter(user=user, is_order_placed=False)

    if not cart_items.exists():
        return Response({"success": False, "message": "Cart is empty"}, status=400)

    total_amount = 0
    expected_delivery = timezone.now() + timedelta(minutes=40)

    with transaction.atomic():
        order = Order.objects.create(
            user=user,
            address=address,
            payment_method=payment_method,
            payment_status="Pending",
            status="Placed",
            expected_delivery=expected_delivery
        )

        for item in cart_items:
            subtotal = item.quantity * item.food.item_price
            total_amount += subtotal

            OrderItem.objects.create(
                order=order,
                food=item.food,
                quantity=item.quantity,
                price=item.food.item_price
            )

            item.is_order_placed = True
            item.save()

        order.total_amount = total_amount
        order.save()

    send_order_confirmation_email(user, order, order.items.all())

    return Response({
        "success": True,
        "message": "Order placed successfully",
        "order_id": order.id,
        "total_amount": str(order.total_amount),
        "payment_method": order.payment_method,
        "expected_delivery": expected_delivery.strftime("%d %b %Y, %I:%M %p")
    })





# order placing    




# razorpay      


import razorpay
from django.conf import settings
# from rest_framework.decorators import api_view, permission_classes
# from rest_framework.permissions import IsAuthenticated
# from rest_framework.response import Response

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    total_amount = request.data.get("total_amount")

    if not total_amount:
        return Response({"success": False, "message": "Total amount is required"}, status=400)

    client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

    razorpay_order = client.order.create({
        "amount": int(float(total_amount) * 100),   # paise
        "currency": "INR",
        "payment_capture": 1
    })

    return Response({
        "success": True,
        "razorpay_order_id": razorpay_order["id"],
        "amount": razorpay_order["amount"],
        "currency": razorpay_order["currency"],
        "key": settings.RAZORPAY_KEY_ID
    })







import razorpay
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
from django.db import transaction
from django.core.mail import send_mail

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Cart, Order, OrderItem, Address


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def verify_razorpay_payment(request):
    user = request.user

    razorpay_order_id = request.data.get("razorpay_order_id")
    razorpay_payment_id = request.data.get("razorpay_payment_id")
    razorpay_signature = request.data.get("razorpay_signature")
    address_id = request.data.get("address_id")
    food_id = request.data.get("food_id")

    if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature, address_id]):
        return Response(
            {"success": False, "message": "Missing payment verification data"},
            status=400
        )

    try:
        client = razorpay.Client(
            auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
        )

        client.utility.verify_payment_signature({
            "razorpay_order_id": razorpay_order_id,
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature
        })
    except Exception as e:
        print("Signature verification error:", e)
        return Response(
            {"success": False, "message": "Payment verification failed"},
            status=400
        )

    try:
        address = Address.objects.get(id=address_id, user=user)
    except Address.DoesNotExist:
        return Response(
            {"success": False, "message": "Address not found"},
            status=404
        )

    if food_id:
        cart_items = Cart.objects.filter(
            user=user,
            is_order_placed=False,
            food__id=food_id
        )
    else:
        cart_items = Cart.objects.filter(
            user=user,
            is_order_placed=False
        )

    if not cart_items.exists():
        return Response(
            {"success": False, "message": "Cart is empty"},
            status=400
        )

    total_amount = 0
    expected_delivery = timezone.now() + timedelta(minutes=40)

    try:
        with transaction.atomic():
            order = Order.objects.create(
                user=user,
                address=address,
                payment_method="online",
                payment_status="Paid",
                status="Placed",
                total_amount=0,
                expected_delivery=expected_delivery
            )

            for item in cart_items:
                subtotal = item.quantity * item.food.item_price
                total_amount += subtotal

                OrderItem.objects.create(
                    order=order,
                    food=item.food,
                    quantity=item.quantity,
                    price=item.food.item_price
                )

                item.is_order_placed = True
                item.save()

            order.total_amount = total_amount
            order.save()

        send_order_confirmation_email(user, order, order.items.all())

        return Response({
            "success": True,
            "message": "Payment verified and order placed successfully",
            "order_id": order.id,
            "total_amount": str(order.total_amount),
            "payment_method": "online",
            "expected_delivery": expected_delivery.strftime("%d %b %Y, %I:%M %p")
        })

    except Exception as e:
        print("Order creation after payment failed:", e)
        return Response(
            {"success": False, "message": str(e)},
            status=400
        )


# track ordrer


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def track_order(request, order_id):
    try:
        order = Order.objects.get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response(
            {"success": False, "message": "Order not found"},
            status=404
        )

    items_data = []
    for item in order.items.all():
        items_data.append({
            "food_name": item.food.item_name,
            "food_image": item.food.item_image.url if item.food.item_image else "",
            "quantity": item.quantity,
            "price": float(item.price),
            "subtotal": float(item.price) * item.quantity
        })

    address_data = None
    if order.address:
        address_data = {
            "name": order.address.name,
            "address_line": order.address.address_line,
            "city": order.address.city,
            "state": order.address.state,
            "pincode": order.address.pincode
        }

    return Response({
        "success": True,
        "order": {
            "id": order.id,
            "status": order.status,
            "payment_method": order.payment_method,
            "payment_status": order.payment_status,
            "total_amount": float(order.total_amount),
            "created_at": order.created_at,
            "expected_delivery": order.expected_delivery,
            "address": address_data,
            "items": items_data
        }
    })




# email confirmation

# out for delivery message


from django.core.mail import send_mail
from django.conf import settings

def send_out_for_delivery_email(user, order):
    if not user.email:
        print("User email not found")
        return

    user_name = user.first_name if user.first_name else user.email

    address_text = "N/A"
    if order.address:
        address_text = (
            f"{order.address.name}\n"
            f"{order.address.address_line}\n"
            f"{order.address.city}, {order.address.state} - {order.address.pincode}"
        )

    expected_delivery_text = (
        order.expected_delivery.strftime("%d %b %Y, %I:%M %p")
        if order.expected_delivery else "Arriving soon"
    )

    message = f"""
Hello {user_name},

Good news! Your order is now out for delivery.

Order ID: #{order.id}
Status: {order.status}
Payment Method: {order.payment_method}
Total Amount: ₹{float(order.total_amount)}
Expected Delivery: {expected_delivery_text}

Delivery Address:
{address_text}

Your food is on the way and will reach you soon.

Thank you for ordering with us.
"""

    send_mail(
        subject=f"Out for Delivery - Order #{order.id}",
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )





# for my orders

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = Order.objects.filter(user=request.user).order_by("-created_at")

    orders_data = []

    for order in orders:
        items_data = []
        for item in order.items.all():
            items_data.append({
                "food_name": item.food.item_name,
                "food_image": item.food.item_image.url if item.food.item_image else "",
                "quantity": item.quantity,
                "price": float(item.price),
                "subtotal": float(item.price) * item.quantity
            })

        orders_data.append({
            "id": order.id,
            "status": order.status,
            "payment_method": order.payment_method,
            "payment_status": order.payment_status,
            "total_amount": float(order.total_amount),
            "created_at": order.created_at,
            "expected_delivery": order.expected_delivery,
            "items": items_data
        })

    return Response({
        "success": True,
        "orders": orders_data
    })





from rest_framework.permissions import IsAdminUser

@api_view(['GET'])
@permission_classes([IsAdminUser])
def registered_users(request):
    users = User.objects.all().order_by('-date_joined')
    serializer = RegisteredUserSerializer(users, many=True)
    return Response(serializer.data)





@api_view(['POST'])
@permission_classes([IsAdminUser])
def bulk_user_actions(request):
    user_ids = request.data.get('user_ids', [])
    action = request.data.get('action')  # 'make_admin', 'remove_admin', 'delete'
    
    if not isinstance(user_ids, list) or not action:
        return Response({"error": "user_ids (list) and action are required"}, status=400)

    deleted = 0
    updated = 0
    
    for user_id in user_ids:
        try:
            user = User.objects.get(id=user_id)
            
            if action == 'delete':
                username = user.username
                user.delete()
                deleted += 1
            elif action == 'make_admin':
                user.is_staff = True
                user.save(update_fields=['is_staff'])
                updated += 1
            elif action == 'remove_admin':
                user.is_staff = False
                user.save(update_fields=['is_staff'])
                updated += 1
            else:
                continue
                
        except User.DoesNotExist:
            continue

    return Response({
        "message": f"Deleted {deleted}, updated {updated} users successfully",
        "deleted": deleted,
        "updated": updated
    })


# views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import RegisteredUserSerializer

User = get_user_model()

@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAdminUser])
def admin_user_detail(request, pk):
    try:
        user = User.objects.get(id=pk)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    if request.method == 'GET':
        serializer = RegisteredUserSerializer(user)
        return Response(serializer.data)

    if request.method == 'PATCH':
        # Allow toggling is_staff / is_active and updating profile
        serializer = RegisteredUserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "message": "User updated successfully",
                "user": serializer.data
            })
        return Response(serializer.errors, status=400)

    if request.method == 'DELETE':
        username = user.username
        user.delete()
        return Response({"message": f"User {username} deleted successfully"})



@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_user_action(request, pk):
    action = request.data.get("action")  # 'make_admin', 'remove_admin', 'activate', 'deactivate'

    try:
        user = User.objects.get(id=pk)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    if action == 'make_admin':
        user.is_staff = True
    elif action == 'remove_admin':
        user.is_staff = False
    elif action == 'activate':
        user.is_active = True
    elif action == 'deactivate':
        user.is_active = False
    else:
        return Response({"error": "Invalid action"}, status=400)

    user.save(update_fields=['is_staff', 'is_active'])

    serializer = RegisteredUserSerializer(user)
    return Response({
        "message": f"User action '{action}' applied successfully",
        "user": serializer.data
    })


from .serializers import OrderDashboardSerializer, FoodDashboardSerializer
from django.db.models import Sum

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_orders_list(request):
    """Admin dashboard orders list"""
    orders = Order.objects.select_related('user', 'address').order_by('-created_at')[:50]
    serializer = OrderDashboardSerializer(orders, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_foods_list(request):
    """Admin dashboard foods list"""
    foods = Food.objects.select_related('category').order_by('-id')[:20]
    serializer = FoodDashboardSerializer(foods, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_revenue_summary(request):
    """Revenue and stats summary for dashboard"""
    # Total revenue
    total_revenue = Order.objects.aggregate(total=Sum('total_amount'))['total'] or 0
    
    # Pending orders count
    pending_orders = Order.objects.filter(status='Placed').count()
    
    # Stats
    stats = {
        'total_revenue': float(total_revenue),
        'total_orders': Order.objects.count(),
        'pending_orders_count': pending_orders,
        'completed_orders': Order.objects.filter(status='Delivered').count(),
        'cancelled_orders': Order.objects.filter(status='Cancelled').count(),
    }
    
    return Response(stats)




from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from .models import Order
from .serializers import OrderSerializer

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_order(request, pk):
    try:
        order = Order.objects.get(id=pk)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
    
    new_status = request.data.get('status')
    if new_status not in dict(Order.STATUS_CHOICES):
        return Response({"error": "Invalid status"}, status=400)
    
    order.status = new_status
    order.save()
    
    serializer = OrderSerializer(order)
    return Response({"message": "Status updated", "order": serializer.data})




@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_reviews_list(request):
    reviews = Review.objects.all().order_by('-created_at')
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data)


from .serializers import AdminProfileSerializer
from .models import AdminProfile



@api_view(['GET', 'POST', 'PATCH'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def admin_profile(request):
    user = request.user
    
    # ✅ ALWAYS create profile if missing
    profile, created = AdminProfile.objects.get_or_create(
        user=user,
        defaults={
            'phone_number': '',
            'profile_image': None
        }
    )
    
    if request.method == 'GET':
        serializer = AdminProfileSerializer(profile, context={'request': request})
        data = serializer.data
        
        # ✅ Ensure all fields have values for React
        response_data = {
            'id': profile.id,
            'username': user.username,
            'first_name': user.first_name or '',
            'last_name': user.last_name or '',
            'email': user.email or '',
            'phone_number': profile.phone_number or 'Add phone number',
            'profile_image': profile.profile_image.url if profile.profile_image else None,
            'is_staff': user.is_staff,
            'date_joined': user.date_joined.isoformat() if user.date_joined else None,
        }
        
        return Response(response_data, status=status.HTTP_200_OK)
    
    elif request.method in ['POST', 'PATCH']:
        serializer = AdminProfileSerializer(
            profile,
            data=request.data,
            partial=(request.method == 'PATCH'),
            context={'request': request}
        )
        
        if serializer.is_valid():
            # ✅ Update User fields too
            user_data = {
                'first_name': request.data.get('first_name', user.first_name),
                'last_name': request.data.get('last_name', user.last_name),
                'email': request.data.get('email', user.email),
            }
            user.first_name = user_data['first_name']
            user.last_name = user_data['last_name']
            user.email = user_data['email']
            user.save()
            
            # ✅ Save profile
            serializer.save()
            
            # ✅ Return updated data
            updated_profile, _ = AdminProfile.objects.get_or_create(user=user)
            updated_serializer = AdminProfileSerializer(updated_profile, context={'request': request})
            
            return Response({
                'message': 'Profile updated successfully',
                'profile': updated_serializer.data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    return Response({"error": "Method not allowed"}, status=status.HTTP_405_METHOD_NOT_ALLOWED)