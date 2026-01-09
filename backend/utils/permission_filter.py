from users.models.userPermission import UserPermissionSet

def get_user_allowed_factories(user):
    if user.is_superuser or user.is_staff:
        from company.models.factory import Factory
        return Factory.objects.values_list("id", flat=True)  # all factories

    perms = UserPermissionSet.objects.filter(user=user)
    allowed_factories = set()
    for p in perms:
        company_module = p.company_module or {}
        factory_perms = company_module.get("factory", {})
        if factory_perms.get("view"):
            if getattr(p, "factory_id", None):
                allowed_factories.update(p.factory_id)
    return list(allowed_factories)
