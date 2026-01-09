from rest_framework.views import APIView
from rest_framework.response import Response
from users.permissions import get_all_user_permissions
from rest_framework.permissions import IsAuthenticated

class UserModulePermissionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        permissions = get_all_user_permissions() 
        return Response(permissions)
