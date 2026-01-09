from rest_framework import serializers
from users.models.user import User
from backend.components.BaseSerializer import BaseSerializer

class UserSerializer(BaseSerializer, serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = [
            "id", "username", "fullname", "email", "password","phone", "address","role","is_superuser","role_id",
            "is_active", "is_logged_in"
        ]
    def get_role(self, obj):
        roles = obj.role()  
        return {"id": roles.id, "name": roles.name} if roles else None

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id", "email", "fullname", "username" ,"password", "phone", "address","role_id"
        ]

    def create(self, validated_data):
        request = self.context.get('request')
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        
        return user
