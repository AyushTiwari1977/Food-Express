from django.db.models.signals import pre_save
from django.dispatch import receiver
from .models import Order
from .views import send_out_for_delivery_email

@receiver(pre_save, sender=Order)
def order_status_email(sender, instance, **kwargs):
    if not instance.pk:
        return

    try:
        old_order = Order.objects.get(pk=instance.pk)
    except Order.DoesNotExist:
        return

    if old_order.status != instance.status and instance.status == "Out for Delivery":
        send_out_for_delivery_email(instance.user, instance)