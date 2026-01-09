# company/views/companyViews.py
from django.core.exceptions import ValidationError
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from company.models.business_type import BusinessType
from company.serializers.businessTypeSerializers import BusinessTypeSerializer
from company.permissions import CompanyModulePermission
from users.models import UserPermissionSet
from utils.excel_import import import_excel_to_model

class BusinessTypeViewSet(viewsets.ModelViewSet):
    queryset = BusinessType.objects.all().order_by("name")
    serializer_class = BusinessTypeSerializer
    permission_classes = [IsAuthenticated]
    # module_name = "business_type"

    def get_queryset(self):
        user = self.request.user
        qs = BusinessType.objects.all().order_by("name")

        company_id = self.request.query_params.get("company_id")
        if company_id:
            qs = qs.filter(company_id=company_id)

        if user.is_superuser or user.is_staff:
            return qs

        perms = UserPermissionSet.objects.filter(user=user)
        allowed_bt_ids = []

        for p in perms:
            for comp_id in p.companies or []:
                if p.business_types and str(comp_id) in p.business_types:
                    allowed_bt_ids.extend(p.business_types[str(comp_id)])
                else:
                    allowed_bt_ids.extend(BusinessType.objects.filter(company_id=comp_id).values_list("id", flat=True))

        return qs.filter(id__in=allowed_bt_ids).distinct()
    
    @action(detail=False, methods=["post"], url_path="bulk-import")
    def bulk_import(self, request):

        file = request.FILES.get("file")

        if not file:
            return Response({"error": "No file uploaded"}, status=400)

        field_mapping = {
            "name": "name",
            "short_name": "short_name",
            "company": "company_id",         
            
        }

        print("FIle mapped : ",field_mapping)

        result = import_excel_to_model(file, BusinessType, field_mapping)

        if result["status"] == "success":
            return Response({"success": f"{result['count']} business type imported"}, status=201)
        else:
            return Response({"error": result["message"]}, status=400)
    def perform_destroy(self, instance):
        try:
            instance.delete(user=self.request.user)
        except ValidationError as e:
            raise ValidationError({"detail": e.messages})