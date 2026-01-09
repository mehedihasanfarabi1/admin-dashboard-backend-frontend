from django.db import models
from django.conf import settings
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework.exceptions import ValidationError as DRFValidationError
from backend.components.baseModel import BaseModel

class UserPermissionSet(BaseModel):
    user = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="permission_sets",
        null=True ,blank=True
    )
    role = models.ForeignKey(
        "users.Role",
        on_delete=models.SET_NULL,
        null=True, blank=True,
        default=None,
        related_name="permission_sets"
    )

    companies = models.JSONField(default=list, blank=True, null=True)
    business_types = models.JSONField(default=dict, blank=True, null=True)
    factories = models.JSONField(default=dict, blank=True, null=True)
    user_module = models.JSONField(default=dict, blank=True, null=True)
    settings_module = models.JSONField(default=dict, blank=True, null=True)
    essential_setting_module = models.JSONField(default=dict, blank=True, null=True)
    project_setting_module = models.JSONField(default=dict, blank=True, null=True)
    product_module = models.JSONField(default=dict, blank=True, null=True)
    company_module = models.JSONField(default=dict, blank=True, null=True)
    party_module = models.JSONField(default=dict, blank=True, null=True)
    booking_module = models.JSONField(default=dict, blank=True, null=True)
    loan_module = models.JSONField(default=dict, blank=True, null=True)
    pallot_module = models.JSONField(default=dict, blank=True, null=True)
    delivery_module = models.JSONField(default=dict, blank=True, null=True)
    ledger_module = models.JSONField(default=dict, blank=True, null=True)
    hr_module = models.JSONField(default=dict, blank=True, null=True)
    accounts_module = models.JSONField(default=dict, blank=True, null=True)
    inventory_module = models.JSONField(default=dict, blank=True, null=True)
    sr_module = models.JSONField(default=dict, blank=True, null=True)
    account_setting_module = models.JSONField(default=dict, blank=True, null=True)
    bank_setting_module = models.JSONField(default=dict, blank=True, null=True)

    class Meta(BaseModel.Meta):
        db_table = "user_permissions"

    def __str__(self):
        return f"PermissionSet → {self.user.email}"