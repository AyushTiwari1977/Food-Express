from django.contrib import admin
from .models import *

# Register your models here.


admin.site.register(Category)
admin.site.register(Food)

@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ("title", "post_type", "read_time", "created_at")
    list_filter = ("post_type",)
    search_fields = ("title", "description")

@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ("question",)            # Columns to display in the list view
    search_fields = ("question", "answer")  
@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = (
        "food",
        "user",
        "rating",
        "short_comment",
        "created_at",
    )
    list_filter = ("rating", "created_at")
    search_fields = ("food__item_name", "user__username", "comment")
    ordering = ("-created_at",)

    def short_comment(self, obj):
        return obj.comment[:40] + "..." if len(obj.comment) > 40 else obj.comment

    short_comment.short_description = "Comment"


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'pincode', 'is_default', 'user']
    list_filter = ['city', 'is_default', 'user']
    search_fields = ['name', 'address_line']





admin.site.register(Order)
admin.site.register(OrderItem)


# foodordering/admin.py

from .models import AdminProfile

admin.site.register(AdminProfile)