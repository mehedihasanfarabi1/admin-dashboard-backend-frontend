def get_client_ip(request):
    """Client IP address বের করা"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def get_browser_info(request):
    """Browser user-agent বের করা"""
    return request.META.get('HTTP_USER_AGENT', '')
