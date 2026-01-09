from rest_framework import serializers
from company.models import BusinessType, Company
from backend.components.BaseSerializer import BaseSerializer

# ----------- BusinessType Serializer -----------
class BusinessTypeSerializer(BaseSerializer, serializers.ModelSerializer):
    company = serializers.SerializerMethodField(read_only=True)
    company_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    class Meta:
        model = BusinessType
        fields = ["id", "name", "short_name", "company", "company_id", "created_at"]

    def get_company(self, obj):
        company = obj.company()
        return {"id": company.id, "name": company.name} if company else None

