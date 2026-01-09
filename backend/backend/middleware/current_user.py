import threading
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.contrib.auth.models import AnonymousUser

_user = threading.local()

class CurrentUserMiddleware:
    """Stores the current authenticated user (supports DRF + JWT) in thread-local storage."""
    def __init__(self, get_response):
        self.get_response = get_response
        self.jwt_auth = JWTAuthentication()

    def __call__(self, request):
        user = getattr(request, "user", None)

        # Try to get DRF JWT user if user is not yet authenticated
        if user is None or isinstance(user, AnonymousUser) or not user.is_authenticated:
            try:
                jwt_user, _ = self.jwt_auth.authenticate(request)
                if jwt_user:
                    user = jwt_user
            except Exception:
                pass

        _user.value = user
        response = self.get_response(request)
        _user.value = None  # clear after request
        return response


def get_current_user():
    """Get the current logged-in user (or None)."""
    return getattr(_user, "value", None)
