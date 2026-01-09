from django.db import models
from backend.components.baseModel import BaseModel

class BusinessType(BaseModel):
    company_id = models.BigIntegerField(db_index=True, blank=True, null=True)
    name = models.CharField(max_length=200, null=True, blank=True)
    short_name = models.CharField(max_length=50, blank=True, null=True)

    class Meta(BaseModel.Meta):
        db_table = "business_type"
        ordering = ["id"]

    def __str__(self):
        return self.name or ""

    def company(self):
        if self.company_id:
            from company.models.company import Company
            try:
                return Company.objects.get(id=self.company_id)
            except Company.DoesNotExist:
                return None
        return None
