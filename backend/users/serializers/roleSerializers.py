from rest_framework import serializers
from users.models.role import Role
from backend.components.BaseSerializer import BaseSerializer

# ------------------------------
# Role Serializer
# ------------------------------
class RoleSerializer(BaseSerializer, serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = [
            "id", "name",
            # audit + soft delete fields
            "created_at", "created_by",
            "updated_at", "updated_by",
            "is_deleted", "deleted_at", "deleted_by",
        ]
