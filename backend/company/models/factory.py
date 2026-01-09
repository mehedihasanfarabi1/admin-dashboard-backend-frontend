from django.db import models
from backend.components.baseModel import BaseModel

class Factory(BaseModel):
    company_id = models.BigIntegerField(db_index=True, blank=True, null=True)
    business_type_id = models.BigIntegerField(db_index=True, blank=True, null=True)
    name = models.CharField(max_length=200, null=True, blank=True)
    short_name = models.CharField(max_length=50, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta(BaseModel.Meta):
        db_table = "factory"
        ordering = ["id"]

    def __str__(self):
        return self.name or ""

    def company(self):
        if self.company_id:
            from .company import Company
            try:
                return Company.objects.get(id=self.company_id)
            except Company.DoesNotExist:
                return None
        return None

    def business_type(self):
        if self.business_type_id:
            from .business_type import BusinessType
            try:
                return BusinessType.objects.get(id=self.business_type_id)
            except BusinessType.DoesNotExist:
                return None
        return None
