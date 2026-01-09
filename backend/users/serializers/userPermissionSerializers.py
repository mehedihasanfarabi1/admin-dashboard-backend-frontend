from rest_framework import serializers
from users.models.userPermission import UserPermissionSet
from backend.components.BaseSerializer import BaseSerializer

class UserPermissionSetSerializer(BaseSerializer, serializers.ModelSerializer):

    class Meta:
        model = UserPermissionSet
        fields = [
            "id", 
            "user", 
            "role",
            "companies", 
            "business_types", 
            "factories",
            "user_module", 
            "settings_module", 
            "essential_setting_module",
            "project_setting_module",
            "product_module", 
            "company_module",
            "party_module", 
            "booking_module", 
            "loan_module",
            "pallot_module", 
            "delivery_module", 
            "ledger_module",
            "hr_module", 
            "accounts_module", 
            "inventory_module", 
            "sr_module",
            "account_setting_module",
            "bank_setting_module",
            # audit + soft delete fields
            "created_at", 
            "created_by",
            "updated_at", 
            "updated_by",
            "is_deleted", 
            "deleted_at", 
            "deleted_by",
        ]
