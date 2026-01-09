from users.models import UserPermissionSet

def filter_by_user_permission(user, queryset, company_field="company_id", factory_field="factory_id"):
    if user.is_superuser or user.is_staff:
        return queryset

    try:
        perms = UserPermissionSet.objects.get(user=user)
    except UserPermissionSet.DoesNotExist:
        return queryset.none()

    # companies filter
    if company_field and perms.companies:
        queryset = queryset.filter(**{f"{company_field}__in": perms.companies})

    # factories filter
    if factory_field and perms.factories:
        factory_ids = []
        for f_list in perms.factories.values():
            for f in f_list:
                if isinstance(f, dict) and "factory_id" in f:
                    factory_ids.append(f["factory_id"])
                elif isinstance(f, int):
                    factory_ids.append(f)
        if factory_ids:
            queryset = queryset.filter(**{f"{factory_field}__in": factory_ids})

    # # business_type filter
    # if factory_field and perms.business_types:
    #     bt_ids = []
    #     for bt_list in perms.business_types.values():
    #         if isinstance(bt_list, list):
    #             bt_ids.extend(bt_list)
    #     if bt_ids:
    #         from company.models import Factory
    #         factories_with_bt = Factory.objects.filter(business_type_id__in=bt_ids).values_list('id', flat=True)
    #         if factories_with_bt:
    #             queryset = queryset.filter(**{f"{factory_field}__in": factories_with_bt})

    return queryset

