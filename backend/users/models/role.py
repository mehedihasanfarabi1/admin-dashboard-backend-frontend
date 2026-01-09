from django.db import models
from backend.components.baseModel import BaseModel

class Role(BaseModel):
    name = models.CharField(max_length=100, unique=True,null=True ,blank=True)

    class Meta(BaseModel.Meta):
        db_table = "users_role"
        ordering=["id"]

    def __str__(self):
        return self.name
