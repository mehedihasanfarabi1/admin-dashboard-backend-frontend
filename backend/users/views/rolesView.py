from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from ..models.role import Role
from ..serializers.roleSerializers import RoleSerializer

# ------------------------------
# Role ViewSet
# ------------------------------
class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]
