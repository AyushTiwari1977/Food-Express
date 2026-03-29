from django.db import models
from django.utils.text import slugify
from django.conf import settings
from django.contrib.auth.models import User


# ----------------------
# CATEGORY
# ----------------------
class Category(models.Model):
    category_name = models.CharField(max_length=50)
    category_description = models.TextField(null=True, blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.category_name


# ----------------------
# FOOD
# ----------------------
class Food(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    item_name = models.CharField(max_length=50)
    item_price = models.DecimalField(max_digits=10, decimal_places=2)
    item_description = models.TextField(max_length=500, null=True)
    item_image = models.ImageField(upload_to='food_images/', blank=True, null=True)
    item_quantity = models.CharField(max_length=50)
    is_available = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.item_name} ({self.item_quantity})"


# ----------------------
# BLOG / RECIPE
# ----------------------
class BlogPost(models.Model):
    BLOG = "Blog"
    RECIPE = "Recipe"

    TYPE_CHOICES = [(BLOG, "Blog"), (RECIPE, "Recipe")]

    title = models.CharField(max_length=200)
    description = models.TextField()
    image = models.ImageField(upload_to="blogs/")
    read_time = models.CharField(max_length=20)
    post_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    slug = models.SlugField(unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


# ----------------------
# FAQ
# ----------------------
class FAQ(models.Model):
    question = models.CharField(max_length=500)
    answer = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.question


# ----------------------
# REVIEW
# ----------------------
class Review(models.Model):
    food = models.ForeignKey(
        Food,
        on_delete=models.CASCADE,
        related_name="reviews"
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )
    rating = models.IntegerField()
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.food.item_name} ({self.rating}⭐)"


# ----------------------
# CART
# ----------------------
class Cart(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    food = models.ForeignKey(Food, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    is_order_placed = models.BooleanField(default=False)
    order_number = models.CharField(max_length=100, null=True, blank=True)

    def __str__(self):
        return f"Cart({self.user.username} - {self.food.item_name})"




# models.py
from django.contrib.auth.models import User

class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="addresses")
    name = models.CharField(max_length=50)  # Home / Office
    address_line = models.TextField()
    city = models.CharField(max_length=50)
    state = models.CharField(max_length=50)
    pincode = models.CharField(max_length=6)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.city}"








from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Order(models.Model):
    STATUS_CHOICES = [
        ("Placed", "Placed"),
        ("Preparing", "Preparing"),
        ("Out for Delivery", "Out for Delivery"),
        ("Delivered", "Delivered"),
        ("Cancelled", "Cancelled"),
    ]

    PAYMENT_STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Paid", "Paid"),
        ("Failed", "Failed"),
        ("Refunded", "Refunded"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    address = models.ForeignKey("Address", on_delete=models.SET_NULL, null=True, blank=True)
    payment_method = models.CharField(max_length=20, default="cod")
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default="Pending")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="Placed")
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    expected_delivery = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user}"
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    address = models.ForeignKey("Address", on_delete=models.SET_NULL, null=True, blank=True)
    payment_method = models.CharField(max_length=20, default="cod")
    status = models.CharField(max_length=30, default="Placed")
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    expected_delivery = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user}"
    

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    food = models.ForeignKey("Food", on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.food} x {self.quantity}"
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    food = models.ForeignKey('Food', on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.food} x {self.quantity}"
    





# models.py
from django.contrib.auth.models import User

class AdminProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='admin_profile')
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    profile_image = models.ImageField(upload_to='admin_profiles/', blank=True, null=True)

    def __str__(self):
        return self.user.username