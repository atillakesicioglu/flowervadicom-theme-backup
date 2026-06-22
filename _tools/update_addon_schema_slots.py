import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
schema_path = ROOT / "configs" / "settings_schema.json"
data_path = ROOT / "configs" / "settings_data.json"


def slot_settings(start, end):
    settings = {}
    for i in range(start, end + 1):
        settings[f"addon_product_{i}_id"] = {
            "type": "text",
            "default_value": "",
            "label": f"Ürün {i} - Ürün ID",
            "info": "Panel → Ürünler → ürünü aç. Adres çubuğundaki numara (örn: .../edit/788 → 788).",
        }
        settings[f"addon_product_{i}_name"] = {
            "type": "text",
            "default_value": "",
            "label": f"Ürün {i} - Görünen Ad",
            "info": "Ürün detayda görünecek isim (örn: TEKLİ KALP BALON).",
        }
        settings[f"addon_product_{i}_price"] = {
            "type": "text",
            "default_value": "",
            "label": f"Ürün {i} - Ek Fiyat (TL)",
            "info": "Sadece rakam yazın (örn: 399).",
        }
        settings[f"addon_product_{i}_image"] = {
            "type": "image",
            "default_value": "",
            "filename": f"addon_product_{i}_image",
            "label": f"Ürün {i} - Görsel",
        }
    return settings


with schema_path.open(encoding="utf-8") as f:
    schema = json.load(f)

product_selection_tab = {
    "name": "Ürün Seçimi",
    "group": {
        "type": "tab",
        "values": [
            {"name": "Ürünler 1-4", "settings": slot_settings(1, 4)},
            {"name": "Ürünler 5-8", "settings": slot_settings(5, 8)},
            {"name": "Ürünler 9-12", "settings": slot_settings(9, 12)},
        ],
    },
}

for tab in schema["group"]["values"]:
    if tab.get("name") == "Ek Ürünler":
        tab["group"]["values"] = [
            tab["group"]["values"][0],
            product_selection_tab,
        ]
        break

with schema_path.open("w", encoding="utf-8") as f:
    json.dump(schema, f, ensure_ascii=False, indent="\t")

if data_path.exists():
    with data_path.open(encoding="utf-8") as f:
        data = json.load(f)

    remove_keys = [k for k in list(data.keys()) if k.startswith("addon_products_data") or k.startswith("addon_products_picker")]
    for key in remove_keys:
        data.pop(key, None)

    for i in range(1, 13):
        data.setdefault(f"addon_product_{i}_id", "")
        data.setdefault(f"addon_product_{i}_name", "")
        data.setdefault(f"addon_product_{i}_price", "")
        data.setdefault(f"addon_product_{i}_image", "")

    with data_path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)

print("Schema ve settings_data guncellendi.")
