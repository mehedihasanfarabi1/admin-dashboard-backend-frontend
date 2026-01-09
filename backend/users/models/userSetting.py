from django.db import models
from django.conf import settings
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework.exceptions import ValidationError as DRFValidationError
from backend.components.baseModel import BaseModel

class UserSetting(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='settings',
        null=True,
        blank=True
    )
    item_per_page = models.IntegerField(default=50,null=True ,blank=True)
    theme = models.CharField(max_length=30, default='full',null=True ,blank=True)
    lang = models.CharField(max_length=16, default='en',null=True ,blank=True)

    class Meta(BaseModel.Meta):
        db_table = "user_setting"
        ordering = ['-id']

    def __str__(self):
        return f"Setting: {self.user.email if self.user else 'Unknown'} | Theme: {self.theme}"
