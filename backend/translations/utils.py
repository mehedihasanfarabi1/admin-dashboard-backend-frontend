import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LANG_DIR = os.path.join(BASE_DIR, "languages")


def load_lang(lang):
    file_path = os.path.join(LANG_DIR, f"{lang}.json")

    if not os.path.exists(file_path):
        return {}

    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_lang(lang, data):
    file_path = os.path.join(LANG_DIR, f"{lang}.json")

    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    return data
