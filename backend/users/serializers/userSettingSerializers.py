from rest_framework import serializers
from users.models.userSetting import UserSetting  

class UserSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSetting
        fields = [
            "id", "user",
            "item_per_page", "theme", "lang",
            "created_at", "created_by",
            "updated_at", "updated_by",
            "deleted_at", "deleted_by",
            "is_deleted"
        ]
        read_only_fields = [
            "created_at", "updated_at", "deleted_at", "is_deleted","is_deleted"
        ]

    def create(self, validated_data):
        request = self.context.get("request")
        user = request.user if request else None
        validated_data["user"] = user
        validated_data["created_by"] = user
        validated_data["updated_by"] = user
        return super().create(validated_data)

    def update(self, instance, validated_data):
        request = self.context.get("request")
        user = request.user if request else None
        validated_data["updated_by"] = user
        return super().update(instance, validated_data)
