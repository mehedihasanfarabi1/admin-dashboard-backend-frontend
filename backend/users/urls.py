from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from users.views.rolesView import RoleViewSet
from users.views.userPermissionsView import UserPermissionSetViewSet
from users.views.userView import UserViewSet,RegisterView,UserListView,CustomLoginView,LogoutView
from users.views.rolesView import RoleViewSet
from users.views.userSettingsView import UserSettingViewSet
from users.views.permissionView import UserModulePermissionView

router = DefaultRouter()

router.register(r'roles', RoleViewSet, basename='roles')

router.register(r'permission-sets', UserPermissionSetViewSet, basename='permission-sets')
router.register(r'users', UserViewSet, basename='user')
router.register(r"user-settings", UserSettingViewSet, basename="user-setting")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("me/", UserViewSet.as_view({"get": "me"}), name="me"),  
    path("users/", UserListView.as_view(), name="user-list"),
    path("login/", CustomLoginView.as_view(), name="custom_login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("jwt-login/", TokenObtainPairView.as_view(), name="jwt_login"),
    path("users/permissions/", UserModulePermissionView.as_view(), name="user-permissions-list"),
    path("", include(router.urls)),
]
