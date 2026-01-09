from django.utils import timezone
from django.utils.deprecation import MiddlewareMixin

class UserTrackingMiddleware(MiddlewareMixin):
    def process_request(self, request):
        request.request_time = timezone.now()
