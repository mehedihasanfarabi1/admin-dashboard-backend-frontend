from rest_framework import serializers
from company.models import Company

from backend.components.BaseSerializer import BaseSerializer

class CompanySerializer(BaseSerializer, serializers.ModelSerializer):
    class Meta:
        model = Company
        fields =["id", "name", "phone","code","email","address","website","telephone","description","proprietor_name"]
    
    def validate_name(self, value):
        if self.instance:  
            if Company.objects.exclude(id=self.instance.id).filter(name__iexact=value).exists():
                raise serializers.ValidationError("Company name already exists!")
        else:  
            if Company.objects.filter(name__iexact=value).exists():
                raise serializers.ValidationError("Company name already exists!")
        return value