import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "configs" / "settings_schema.json"
DATA_PATH = ROOT / "configs" / "settings_data.json"


def collect_schema_defs(schema):
    defs = {}

    def walk(node):
        if isinstance(node, dict):
            if isinstance(node.get("settings"), dict):
                for key, value in node["settings"].items():
                    defs[key] = value
            if "group" in node:
                walk(node["group"])
            if isinstance(node.get("values"), list):
                for item in node["values"]:
                    walk(item)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(schema)
    return defs


def default_for(defn):
    field_type = defn.get("type")
    if field_type == "checkbox_group":
        return {item["value"]: 0 for item in defn.get("items", [])}
    if field_type == "device_status":
        return {"desktop": 1, "mobile": 1}
    return defn.get("default_value", "")


def normalize_value(defn, value):
    field_type = defn.get("type")
    if field_type == "checkbox":
        return 1 if value in (1, True, "1") else 0
    if field_type == "checkbox_group":
        items = [item["value"] for item in defn.get("items", [])]
        source = value if isinstance(value, dict) else {}
        return {
            item_key: 1 if source.get(item_key) in (1, True, "1") else 0
            for item_key in items
        }
    if field_type == "device_status" and isinstance(value, dict):
        return {
            "desktop": 1 if value.get("desktop") in (1, True, "1") else 0,
            "mobile": 1 if value.get("mobile") in (1, True, "1") else 0,
        }
    return value


def clean_data(raw_data, schema_defs):
    cleaned = {
        key: value
        for key, value in raw_data.items()
        if not key.startswith("delivery_") and key != "layout_mappings"
    }

    for key, defn in schema_defs.items():
        if key not in cleaned:
            cleaned[key] = default_for(defn)
        else:
            cleaned[key] = normalize_value(defn, cleaned[key])

    return {key: cleaned[key] for key in schema_defs if key in cleaned}


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DATA_PATH
    with SCHEMA_PATH.open(encoding="utf-8") as handle:
        schema = json.load(handle)
    with source.open(encoding="utf-8") as handle:
        content = handle.read().strip()
    raw_data, _ = json.JSONDecoder().raw_decode(content)

    schema_defs = collect_schema_defs(schema)
    cleaned = clean_data(raw_data, schema_defs)

    removed = sorted(
        key
        for key in raw_data
        if key.startswith("delivery_") or key == "layout_mappings"
    )

    with DATA_PATH.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(cleaned, handle, ensure_ascii=False, separators=(",", ":"))

    print(f"source: {source}")
    print(f"removed keys: {len(removed)}")
    if removed:
        print("removed sample:", ", ".join(removed[:15]))
        if len(removed) > 15:
            print(f"... and {len(removed) - 15} more")
    print(f"final keys: {len(cleaned)}")


if __name__ == "__main__":
    main()
