from django.urls import path
from .views import get_translations, update_translation, delete_translation

urlpatterns = [
    path('<str:lang>/', get_translations),
    path('<str:lang>/update/', update_translation),
    path('<str:lang>/delete/<str:key>/', delete_translation),
]
