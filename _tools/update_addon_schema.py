import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
schema_path = ROOT / "configs" / "settings_schema.json"

with schema_path.open(encoding="utf-8") as f:
    schema = json.load(f)

addon_tab = {
    "name": "Ek Ürünler",
    "group": {
        "type": "tab",
        "values": [
            {
                "name": "Genel Ayarlar",
                "settings": {
                    "addon_products_status": {
                        "type": "checkbox",
                        "default_value": 0,
                        "label": "Ek Ürünler Modülünü Aktif Et",
                    },
                    "addon_products_title": {
                        "type": "text",
                        "default_value": "Ek Ürünler",
                        "label": "Ürün Detay Başlığı",
                        "info": "Ürün detay sayfasında görünen bölüm başlığı (örn: BALONLAR).",
                    },
                    "addon_products_group_title": {
                        "type": "text",
                        "default_value": "Ek Ürünler",
                        "label": "Grup Başlığı",
                        "info": "Tüm ek ürünler tek grupta listelenir. Accordion başlığı olarak kullanılır.",
                    },
                },
            },
            {
                "name": "Ürün Seçimi",
                "settings": {
                    "addon_products_data": {
                        "type": "textarea",
                        "default_value": "[]",
                        "label": "Seçili Ek Ürünler (JSON)",
                        "info": "Bu alan otomatik dolar. Üstteki arama kutusundan ürün seçin. Manuel düzenlemeyin.",
                    },
                    "addon_products_picker_note": {
                        "type": "text",
                        "default_value": "",
                        "label": "Ürün Arama",
                        "info": "Ürün adı veya stok kodu yazarak arayın. Sonuçlara tıklayınca ürün seçilir. Seçilenler JSON alanına kaydedilir.",
                    },
                },
            },
        ],
    },
}

values = schema["group"]["values"]
if not any(v.get("name") == "Ek Ürünler" for v in values):
    values.append(addon_tab)
    with schema_path.open("w", encoding="utf-8") as f:
        json.dump(schema, f, ensure_ascii=False, indent="\t")
    print("Ek Ürünler sekmesi eklendi.")
else:
    print("Ek Ürünler sekmesi zaten var.")
