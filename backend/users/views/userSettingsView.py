from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from users.models.userSetting import UserSetting
from users.serializers.userSettingSerializers import UserSettingSerializer

class UserSettingViewSet(viewsets.ModelViewSet):
    queryset = UserSetting.objects.filter(is_deleted=False)
    serializer_class = UserSettingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user,
            created_by=self.request.user,
            updated_by=self.request.user
        )

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_deleted = True
        instance.deleted_by = request.user
        instance.deleted_at = timezone.now()
        instance.save()
        return Response({"detail": "Soft deleted successfully"}, status=status.HTTP_204_NO_CONTENT)

    # ✅ Custom route to get setting by user id
    @action(detail=False, methods=["get"], url_path="user/(?P<user_id>[^/.]+)")
    def get_by_user(self, request, user_id=None):
        setting = UserSetting.objects.filter(user_id=user_id, is_deleted=False).first()
        if not setting:
            return Response({"detail": "Setting not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(setting)
        return Response(serializer.data)
