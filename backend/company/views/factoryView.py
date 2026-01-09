from django.db.models import Q
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from users.models import UserPermissionSet
from company.models.factory import Factory
from company.serializers.factorySerializers import FactorySerializer
from utils.excel_import import import_excel_to_model

class FactoryViewSet(viewsets.ModelViewSet):
    queryset = Factory.objects.all()
    serializer_class = FactorySerializer
    permission_classes = [IsAuthenticated]
    # module_name = "factory"

    def get_queryset(self):
        user = self.request.user
        qs = Factory.objects.all().order_by("name")

        if user.is_superuser or user.is_staff:
            return qs

        perms = UserPermissionSet.objects.filter(user=user)
        query = Q()
        for p in perms:
            for company_id_str, factories_list in (p.factories or {}).items():
                company_id = int(company_id_str)
                if factories_list:  
                    for factory_id in factories_list:
                        query |= Q(company_id=company_id, id=factory_id)
                else:
                    pass

        return qs.filter(query).distinct() if query else Factory.objects.none()

    @action(detail=True, methods=["post"], url_path="toggle-active")
    def toggle_active(self, request, pk=None):
        try:
            factory = self.get_object()
            factory.is_active = not factory.is_active
            factory.save()
            return Response(
                {"id": factory.id, "is_active": factory.is_active},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=["post"], url_path="bulk-import")
    def bulk_import(self, request):
        file = request.FILES.get("file")
        if not file:
            return Response({"error": "No file uploaded"}, status=400)

        # Field mapping: Excel column → Model field
        field_mapping = {
            "name": "name",
            "short_name": "short_name",
            "address": "address",
            "company": "company_id",
            "business_type": "business_type_id",
        }

        result = import_excel_to_model(file, Factory, field_mapping)

        if result["status"] == "success":
            return Response({"success": f"{result['count']} Factory imported"}, status=201)
        else:
            return Response({"error": result["message"]}, status=400)
