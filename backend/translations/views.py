from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .utils import load_lang, save_lang


# ---------------------------------------
# Load Language File (en.json / bn.json)
# ---------------------------------------
@api_view(['GET'])
def get_translations(request, lang):
    data = load_lang(lang)
    return Response(data)


# ---------------------------------------
# Update or Add key-value in language file
# ---------------------------------------
@api_view(['PUT'])
def update_translation(request, lang):
    key = request.data.get("key")
    value = request.data.get("value")

    if not key or not value:
        return Response({"message": "Invalid data"}, status=status.HTTP_400_BAD_REQUEST)

    data = load_lang(lang)
    data[key] = value

    updated = save_lang(lang, data)

    return Response({"message": "Updated", "data": updated})


# ---------------------------------------
# Delete a translation by key
# ---------------------------------------
@api_view(['DELETE'])
def delete_translation(request, lang, key):
    data = load_lang(lang)

    if key not in data:
        return Response({"message": "Key not found"}, status=status.HTTP_404_NOT_FOUND)

    del data[key]

    updated = save_lang(lang, data)

    return Response({"message": "Deleted", "data": updated})
