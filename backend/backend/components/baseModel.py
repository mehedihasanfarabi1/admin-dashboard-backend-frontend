from django.db import models
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework.exceptions import ValidationError as DRFValidationError
from backend.middleware.current_user import get_current_user

class SoftDeleteQuerySet(models.QuerySet):
    def alive(self):
        return self.filter(is_deleted=False)

    def deleted(self):
        return self.filter(is_deleted=True)

class SoftDeleteManager(models.Manager):
    def get_queryset(self):
        return SoftDeleteQuerySet(self.model, using=self._db).alive()

    def all_with_deleted(self):
        return SoftDeleteQuerySet(self.model, using=self._db).all()

    def only_deleted(self):
        return SoftDeleteQuerySet(self.model, using=self._db).deleted()

class BaseModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.BigIntegerField(blank=True, null=True, db_index=True)
    
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.BigIntegerField(blank=True, null=True, db_index=True)

    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(blank=True, null=True)
    deleted_by = models.BigIntegerField(blank=True, null=True, db_index=True)

    _key = models.CharField(max_length=32, unique=True, blank=True)

    # Managers
    objects = SoftDeleteManager()      # Default: alive only
    all_objects = models.Manager()     # Includes deleted

    class Meta:
        abstract = True
        ordering = ["id"]

    # ----- Soft Delete -----
    def delete(self, using=None, keep_parents=False):
        user = get_current_user()
        for rel in self._meta.related_objects:
            accessor = rel.get_accessor_name()
            related_qs = getattr(self, accessor).all()
            # Only filter if related model has 'is_deleted'
            if hasattr(related_qs.model, 'is_deleted'):
                if related_qs.filter(is_deleted=False).exists():
                    raise DRFValidationError("You need to delete child records first.")

        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.deleted_by = getattr(user, "id", None)
        self.save(update_fields=["is_deleted", "deleted_at", "deleted_by"])


        def hard_delete(self, using=None, keep_parents=False):
            return super().delete(using=using, keep_parents=keep_parents)

    def _generate_key(self):
        while True:
            key = get_random_string(length=16)
            if not self.__class__.objects.filter(_key=key).exists():
                self._key = key
                break

    # ----- Save -----
    def save(self, *args, **kwargs):
        user = get_current_user()

        # Audit fields
        if not self.pk:
            self.created_by = getattr(user, "id", None)
        else:
            self.updated_by = getattr(user, "id", None)

        # Generate key if missing
        if not self._key:
            self._generate_key()

        super().save(*args, **kwargs)
