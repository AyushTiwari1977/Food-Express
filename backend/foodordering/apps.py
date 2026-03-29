from django.apps import AppConfig


class FoodorderingConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'foodordering'


from django.apps import AppConfig

class FoodorderingConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'foodordering'

    def ready(self):
        import foodordering.signal