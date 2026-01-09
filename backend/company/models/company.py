from django.db import models
from django.conf import settings
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework.exceptions import ValidationError as DRFValidationError
from backend.components.baseModel import BaseModel

class Company(BaseModel):
    name = models.CharField(max_length=255, unique=True,null=True ,blank=True)
    code = models.CharField(max_length=50, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    proprietor_name = models.CharField(max_length=200, blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    telephone = models.CharField(max_length=50, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    
    class Meta(BaseModel.Meta):
        db_table = "company"
        ordering = ["id"]

    def __str__(self):
        return self.name
