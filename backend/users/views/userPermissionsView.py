from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from ..models.userPermission import UserPermissionSet
from ..serializers.userPermissionSerializers import UserPermissionSetSerializer

# ------------------------------
# User Permission Set ViewSet
# ------------------------------
class UserPermissionSetViewSet(viewsets.ModelViewSet):
    queryset = UserPermissionSet.objects.all()
    serializer_class = UserPermissionSetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, "is_superuser", False):
            return UserPermissionSet.objects.all()
        return UserPermissionSet.objects.filter(user=user)

    @action(detail=False, methods=['get'], url_path='user/(?P<user_id>[^/.]+)')
    def by_user(self, request, user_id=None):
        sets = UserPermissionSet.objects.filter(user_id=user_id)
        serializer = self.get_serializer(sets, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='update-or-create')
    def update_or_create_set(self, request):
        user_id = request.data.get("user")
        role = request.data.get("role")
        companies = request.data.get("companies", [])
        business_types = request.data.get("business_types", {})
        factories = request.data.get("factories", {})

        # sanitize factories
        clean_factories = {}
        for company_id, items in (factories or {}).items():
            factory_ids = []
            for f in items:
                if isinstance(f, int):
                    factory_ids.append(f)
                elif isinstance(f, dict):
                    fid = f.get("factory_id") or f.get("id")
                    if fid:
                        factory_ids.append(fid)
            # remove duplicates
            clean_factories[company_id] = list(set(factory_ids))


        # modules
        modules = {k: request.data.get(k, {}) for k in [
            "user_module","product_module", "company_module", "hr_module", "accounts_module", "inventory_module",
            "settings_module", "party_module", "sr_module", "booking_module", "loan_module",
            "pallot_module", "delivery_module", "ledger_module", "account_setting_module",
            "essential_setting_module","project_setting_module","bank_setting_module"
        ]}

        # if not getattr(request.user, "is_superuser", False) and str(request.user.id) != str(user_id):
        #     return Response({"detail": "Access denied"}, status=status.HTTP_403_FORBIDDEN)
        
        # if not getattr(request.user, "is_superuser", False):
        #     if not request.user.has_perm("permissions_view"):
        #         return Response({"detail": "Access denied"}, status=status.HTTP_403_FORBIDDEN)

        obj, created = UserPermissionSet.objects.update_or_create(
            user_id=user_id,
            defaults={"role_id": role, "companies": companies, "business_types": business_types, "factories": clean_factories, **modules}
        )

        serializer = self.get_serializer(obj)
        return Response(serializer.data, status=status.HTTP_200_OK)
