import pandas as pd
from django.db import transaction
from django.utils.crypto import get_random_string
from django.utils import timezone

from company.models import Company, BusinessType, Factory
from backend.middleware.current_user import get_current_user  

FK_LOOKUP = {
    "company_id": (Company, "name"),
    "business_type_id": (BusinessType, "name"),
    "factory_id": (Factory, "name"),

}

def generate_unique_key(model_class):
    while True:
        key = get_random_string(length=16)
        if not model_class.objects.filter(_key=key).exists():
            return key

def import_excel_to_model(file, model_class, field_mapping):
    try:
        df = pd.read_excel(file)
        df = df.fillna("")
        file_columns = df.columns.tolist()

        # ✅ Check missing columns
        missing_cols = [col for col in field_mapping.keys() if col not in file_columns]
        if missing_cols:
            return {
                "status": "error",
                "message": f"Missing columns: {', '.join(missing_cols)}",
            }

        objects = []
        errors = []
        user = get_current_user() 

        for i, row in df.iterrows():
            data = {}

            # Excel → Model field mapping
            for excel_col, model_field in field_mapping.items():
                value = row.get(excel_col, None)
                data[model_field] = value.strip() if isinstance(value, str) else value

            # 🔹 Resolve ForeignKey fields
            for fk_field, (model, lookup_field) in FK_LOOKUP.items():
                if fk_field in data and data[fk_field]:
                    obj = model.objects.filter(**{lookup_field: data[fk_field]}).first()
                    if not obj:
                        errors.append(
                            f"Row {i+2}: {model.__name__} '{data[fk_field]}' not found"
                        )
                        data[fk_field] = None
                    else:
                        data[fk_field] = obj.id

            data["_key"] = generate_unique_key(model_class)
            data["created_at"] = timezone.now()
            # data["updated_at"] = timezone.now()

            if user and hasattr(user, "id"):
                data["created_by"] = user.id
                # data["updated_by"] = user.id

            objects.append(model_class(**data))

        # ✅ If any errors found, return them
        if errors:
            return {"status": "error", "message": "\n".join(errors)}

        # ✅ Atomic bulk insert
        with transaction.atomic():
            model_class.objects.bulk_create(objects)

        return {"status": "success", "count": len(objects)}

    except Exception as e:
        return {"status": "error", "message": str(e)}

# def import_excel_to_model(file, model_class, field_mapping, fk_lookup=None):
#     if fk_lookup is None:
#         fk_lookup = {}

#     try:
#         import pandas as pd
#         from django.db import transaction

#         df = pd.read_excel(file)
#         df = df.fillna("")
#         file_columns = df.columns.tolist()

#         missing_cols = [col for col in field_mapping.keys() if col not in file_columns]
#         if missing_cols:
#             return {"status": "error", "message": f"Missing columns: {', '.join(missing_cols)}"}

#         objects = []
#         errors = []

#         for i, row in df.iterrows():
#             data = {}
#             for excel_col, model_field in field_mapping.items():
#                 value = row.get(excel_col, None)
#                 data[model_field] = value.strip() if isinstance(value, str) else value

#             # 🔹 Resolve ForeignKeys
#             for fk_field, (model, lookup_field) in fk_lookup.items():
#                 if fk_field in data and data[fk_field]:
#                     obj = model.objects.filter(**{lookup_field: data[fk_field]}).first()
#                     if not obj:
#                         errors.append(f"Row {i+2}: {model.__name__} '{data[fk_field]}' not found")
#                         data[fk_field] = None
#                     else:
#                         data[fk_field] = obj.id

#             objects.append(model_class(**data))

#         if errors:
#             return {"status": "error", "message": "\n".join(errors)}

#         with transaction.atomic():
#             model_class.objects.bulk_create(objects)

#         return {"status": "success", "count": len(objects)}

#     except Exception as e:
#         return {"status": "error", "message": str(e)}
