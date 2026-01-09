from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.contrib.auth.hashers import make_password
from django.db.models.signals import post_migrate
from django.dispatch import receiver
from django.utils.translation import gettext_lazy as _
from django.apps import apps
from backend.components.baseModel import BaseModel, SoftDeleteManager

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email must be provided")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.password = make_password(password)
        else:
            user.password = None
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        return self.create_user(email, password, **extra_fields)

class User(PermissionsMixin, AbstractBaseUser,BaseModel):
    role_id = models.BigIntegerField(db_index=True,null=True,blank=True)
    fullname = models.CharField(max_length=100,null=True ,blank=True)
    username = models.CharField(max_length=100,null=True,blank=True)
    email = models.EmailField(unique=True, max_length=100)
    password = models.CharField(_("password"), max_length=255)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    gender = models.CharField(blank=True, null=True, max_length=50)
    last_login = models.DateTimeField(_("last login"), blank=True, null=True)
    is_logged_in = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    
    objects = UserManager() 
    all_objects = SoftDeleteManager()
    
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["fullname"]

    class Meta(BaseModel.Meta):
        db_table = "user"

    def __str__(self):
        return self.email

    # Permissions
    def has_perm(self, perm, obj=None):
        return self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_superuser
    
    def role(self):
        if self.role_id:
            from .role import Role  
            try:
                return Role.objects.get(id=self.role_id)
            except Role.DoesNotExist:
                return None
        return None   

FULL_ACTIONS = ["create", "view", "edit", "delete"]

MODULES = {
    
    "company_module": [
        "company", "business_type", "factory"
    ],
    "user_module":[
        "users","permissions","roles"
    ]
    
    # "product_module": [
    #     "product_type", "category", "product", "unit",
    #     "unit_size", "unit_conversion", "product_size_setting"
    # ],
    # "party_module": ["party", "party_type"],
    # "booking_module": ["booking_type","booking"],
    # "loan_module": ["loan_type", "loan_unpaid", "loan_unpaid_payment", "loan_unpaid_receive", "loan_adjust", "loan_adjust_item", "loan_advance_payment", "loan_advance_payment_item", "loan_advance_receive", "loan_advance_receive_item", "loan_payment_sr", "loan_payment_sr_item", "loan_receive_sr", "loan_receive_sr_item"],
    # "pallot_module": ["pallot","chamber","floor","pocket"],
    # "delivery_module": ["delivery"],
    # "ledger_module": ["ledger"],
    # "hr_module": ["employee", "attendance"],
    # "accounts_module": ["cash_account", "cash_account_item"],
    # "bank_setting_module": ["bank", "bank_account"],
    # "account_setting_module": ["head", "subhead", "custom_account", "report_type", "title_setting"],
    # "inventory_module": ["stock", "warehouse"],
    # "sr_module": ["sr"]
}

@receiver(post_migrate)
def create_default_users(sender, **kwargs):
    if sender.name != "users":
        return

    User = apps.get_model("users", "User")
    UserPermissionSet = apps.get_model("users", "UserPermissionSet")
    UserSetting = apps.get_model("users", "UserSetting")

    default_password = "legend@Admin#15"

    default_users = [
        {
            "fullname": "Legend IT Solution",
            "username": "Legend IT",
            "email": "legendit@gmail.com",
            "is_staff": True,
            "is_superuser": True,
        },
        {
            "fullname": "Legend IT Admin",
            "username": "Legend Admin",
            "email": "legenditsolution@gmail.com",
            "is_staff": True,
            "is_superuser": False,
        }
    ]

    for user_data in default_users:
        email = user_data["email"]

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "fullname": user_data["fullname"],
                "username": user_data["username"],
                "password": make_password(default_password),
                "is_staff": user_data["is_staff"],
                "is_superuser": user_data["is_superuser"],
                "is_active": True,
            }
        )

        # -----------------------------
        # Permission Set
        # -----------------------------
        if not UserPermissionSet.objects.filter(user=user).exists():
            data = {}
            for module_field, module_list in MODULES.items():
                module_perms = {}
                for module_name in module_list:
                    module_perms[module_name] = {
                        action: True for action in FULL_ACTIONS
                    }
                data[module_field] = module_perms

            UserPermissionSet.objects.create(
                user=user,
                role=None,
                **data
            )

        # -----------------------------
        # User Settings
        # -----------------------------
        if not UserSetting.objects.filter(user=user).exists():
            UserSetting.objects.create(
                user=user,
                item_per_page=50,
                theme="full",
                lang="en"
            )


# ----------------------------
# Signal to create default superuser + full permission
# ----------------------------
# @receiver(post_migrate)
# def create_default_superuser(sender, **kwargs):
#     if sender.name != "users":
#         return

#     User = apps.get_model("users", "User")
#     UserPermissionSet = apps.get_model("users", "UserPermissionSet")
#     UserSetting = apps.get_model("users", "UserSetting")

#     default_email = "legendit@gmail.com"
#     default_password = "legend@Admin#15"

#     if not User.objects.filter(email=default_email).exists():
#         superuser = User.objects.create(
#             fullname="Legend IT Solution",
#             username="Legend IT",
#             email=default_email,
#             password=make_password(default_password),
#             is_staff=True,
#             is_superuser=True,
#             is_active=True
#         )
#     else:
#         superuser = User.objects.get(email=default_email)

#     if not UserPermissionSet.objects.filter(user=superuser).exists():
#         data = {}
#         for module_field, module_list in MODULES.items():
#             module_perms = {}
#             for module_name in module_list:
#                 module_perms[module_name] = {action: True for action in FULL_ACTIONS}
#             data[module_field] = module_perms

#         UserPermissionSet.objects.create(
#             user=superuser,
#             role=None,
#             **data
#         )

#     if not UserSetting.objects.filter(user=superuser).exists():
#         UserSetting.objects.create(
#             user=superuser,
#             item_per_page=50,
#             theme='full',
#             lang='en'
#         )
