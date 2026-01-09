from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from django.core.exceptions import FieldDoesNotExist
from utils.permission_utils import filter_by_user_permission

class DataViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    company_field = "company_id" 
    factory_field = "factory_id"
        
    def get_queryset(self):
        qs = super().get_queryset()
        return filter_by_user_permission(
            self.request.user,
            qs,
            company_field=self.company_field,
            factory_field=self.factory_field
        )
    