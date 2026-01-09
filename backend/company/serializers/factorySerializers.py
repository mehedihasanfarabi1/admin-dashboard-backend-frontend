from rest_framework import serializers
from company.models import Factory, Company, BusinessType
from backend.components.BaseSerializer import BaseSerializer

class FactorySerializer(BaseSerializer, serializers.ModelSerializer):
    company = serializers.SerializerMethodField(read_only=True)
    business_type = serializers.SerializerMethodField(read_only=True)

    company_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    business_type_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = Factory
        fields = [
            "id", "name", "short_name", "address", "is_active",
            "company", "company_id",
            "business_type", "business_type_id",
            "created_at"
        ]

    def get_company(self, obj):
        company = obj.company()
        return {"id": company.id, "name": company.name,"address": company.address, "phone": company.phone,"telephone":company.telephone} if company else None

    def get_business_type(self, obj):
        bt = obj.business_type()
        return {"id": bt.id, "name": bt.name} if bt else None

