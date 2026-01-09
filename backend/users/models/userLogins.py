from django.db import models
from django.conf import settings
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework.exceptions import ValidationError as DRFValidationError
from backend.components.baseModel import BaseModel

class UserLogin(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='logins',
        null=True,
        blank=True
    )
    ip = models.CharField(max_length=30, null=True, blank=True)
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lan = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    browser_info = models.TextField(null=True, blank=True)
    date_time = models.DateTimeField(auto_now_add=True)
    class Meta(BaseModel.Meta):
        db_table = "user_logins"
        ordering = ['-date_time']

    def __str__(self):
        return f"Login: {self.user.email if self.user else 'Unknown'} | {self.ip or 'No IP'}"

