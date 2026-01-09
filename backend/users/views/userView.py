from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from utils.request_info import get_client_ip, get_browser_info
from users.serializers.userSerializers import UserSerializer
from users.serializers.roleSerializers import RoleSerializer
from ..models.user import User
from ..models.role import Role
from rest_framework import generics, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from ..models.user import User
from ..serializers.userSerializers import UserSerializer, RegisterSerializer
from utils.request_info import get_client_ip, get_browser_info
from ..models.userLogins import UserLogin
from ..models.userSetting import UserSetting

# ------------------------------
# Custom Login
# ------------------------------
class CustomLoginView(APIView):
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response({"error": "Email and password are required"}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, email=email, password=password)
        if user is None:
            return Response({"error": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

        user.is_logged_in = True
        user.save(update_fields=["is_logged_in"])

        ip = get_client_ip(request) 
        browser = get_browser_info(request)
        
        UserLogin.objects.create(
            user=user,
            ip=ip,
            browser_info=browser,
            # lat=lat_value,
            # lan=lon_value,
        )


        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user).data

        return Response({
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": user_data,
        }, status=status.HTTP_200_OK)


# ------------------------------
# Logout
# ------------------------------
class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response({"error": "Refresh token required"}, status=status.HTTP_400_BAD_REQUEST)
            user = request.user
            user.is_logged_in = False
            user.save(update_fields=["is_logged_in"])
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"detail": "Logged out successfully"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
# ------------------------------
# Register
# ------------------------------
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all().order_by('id')
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            print(serializer.errors)  
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        new_user = serializer.instance

        UserSetting.objects.create(
            user=new_user,
            item_per_page=50,
            theme='full',
            lang='en'
        )
        
        return Response(serializer.data)

# ------------------------------
# User List
# ------------------------------
class UserListView(generics.ListAPIView):
    queryset = User.objects.all().order_by('id').filter(is_superuser=False)
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

# ------------------------------
# User ViewSet
# ------------------------------
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=["post"])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        user.is_active = not user.is_active
        user.save(update_fields=["is_active"])
        return Response({"id": user.id, "is_active": user.is_active})

    @action(detail=False, methods=["get"])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=True, methods=["post"])
    def update_role(self, request, pk=None):
        user = self.get_object()
        role_id = request.data.get("role")

        if not role_id:
            return Response({"error": "Role ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            role = Role.objects.get(id=role_id)
        except Role.DoesNotExist:
            return Response({"error": "Role not found"}, status=status.HTTP_404_NOT_FOUND)

        user.role = role
        user.save(update_fields=["role_id"])

        serializer = UserRoleUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            role_data = RoleSerializer(role).data
            return Response({
                "success": True,
                "role": role_data
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

