#!/usr/bin/env python3
"""Ideasoft Admin API dokümantasyonunu tek dosyada birleştirir."""

from __future__ import annotations

import html
import json
import re
import textwrap
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

BASE = "https://apidoc.ideasoft.dev"
PROJECT = "cHJqOjIzODAzMw"
TOC_URL = f"https://stoplight.io/api/v1/projects/{PROJECT}/table-of-contents?branch=main"
OPENAPI_URL = (
    "https://stoplight.io/api/v1/projects/idea-soft/admin-api/nodes/"
    "admin-swagger-prod.json?fromExportButton=true&snapshotType=http_service"
)
NODE_URL = f"https://stoplight.io/api/v1/projects/{PROJECT}/nodes/{{slug}}"
OUT = Path(__file__).parent / "admin-api-documentation.md"

ARTICLE_SLUGS = [
    "3x74avtrv8u23-authentication",
    "tgud7ed6hobch-sikca-sorulan-sorular",
    "fv28c0m0lxznk-http-durum-kodlari",
]


def fetch_json(url: str) -> dict | list:
    req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(req, timeout=180) as resp:
        return json.loads(resp.read().decode("utf-8"))


def strip_html(text: str | dict | None) -> str:
    if text is None:
        return ""
    if isinstance(text, dict):
        return json.dumps(text, ensure_ascii=False)
    if not isinstance(text, str):
        return str(text)
    text = html.unescape(text)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = re.sub(r"</p>\s*<p>", "\n\n", text, flags=re.I)
    text = re.sub(r"<li[^>]*>", "\n- ", text, flags=re.I)
    text = re.sub(r"<h[1-6][^>]*>", "\n\n## ", text, flags=re.I)
    text = re.sub(r"</h[1-6]>", "\n", text, flags=re.I)
    text = re.sub(r"<code[^>]*>(.*?)</code>", r"`\1`", text, flags=re.I | re.S)
    text = re.sub(r"<a[^>]*href=\"([^\"]+)\"[^>]*>(.*?)</a>", r"[\2](\1)", text, flags=re.I | re.S)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def md_code_block(content: str, lang: str = "json") -> str:
    return f"```{lang}\n{content.rstrip()}\n```"


def schema_ref_name(ref: str) -> str:
    return ref.rsplit("/", 1)[-1]


def resolve_ref(spec: dict, ref: str, seen: set | None = None) -> dict:
    seen = seen or set()
    if ref in seen:
        return {"$ref": ref, "_circular": True}
    seen.add(ref)
    if not ref.startswith("#/"):
        return {"$ref": ref}
    parts = ref.lstrip("#/").split("/")
    node = spec
    for part in parts:
        part = part.replace("~1", "/")
        node = node[part]
    if isinstance(node, dict) and "$ref" in node and len(node) == 1:
        return resolve_ref(spec, node["$ref"], seen)
    return node


def schema_to_md(spec: dict, schema: dict, indent: int = 0) -> list[str]:
    lines: list[str] = []
    pad = "  " * indent

    if "$ref" in schema:
        lines.append(f"{pad}- `$ref`: `{schema['$ref']}`")
        return lines

    if "allOf" in schema:
        for i, part in enumerate(schema["allOf"]):
            lines.append(f"{pad}- allOf[{i}]:")
            lines.extend(schema_to_md(spec, part, indent + 1))
        return lines

    if "oneOf" in schema:
        for i, part in enumerate(schema["oneOf"]):
            lines.append(f"{pad}- oneOf[{i}]:")
            lines.extend(schema_to_md(spec, part, indent + 1))
        return lines

    if "type" in schema:
        lines.append(f"{pad}- type: `{schema['type']}`")
    if "format" in schema:
        lines.append(f"{pad}- format: `{schema['format']}`")
    if "description" in schema:
        desc = strip_html(schema["description"]).replace("\n", " ")
        lines.append(f"{pad}- description: {desc}")
    if "enum" in schema:
        lines.append(f"{pad}- enum: `{schema['enum']}`")
    if "default" in schema:
        lines.append(f"{pad}- default: `{json.dumps(schema['default'], ensure_ascii=False)}`")
    if "required" in schema and isinstance(schema["required"], list):
        lines.append(f"{pad}- required fields: `{schema['required']}`")
    if "properties" in schema:
        lines.append(f"{pad}- properties:")
        for name, prop in schema["properties"].items():
            req = name in schema.get("required", [])
            mark = " *(required)*" if req else ""
            lines.append(f"{pad}  - **{name}**{mark}:")
            lines.extend(schema_to_md(spec, prop, indent + 2))
    if "items" in schema:
        lines.append(f"{pad}- items:")
        lines.extend(schema_to_md(spec, schema["items"], indent + 1))
    return lines


def parameter_to_md(param: dict) -> str:
    parts = [f"**{param.get('name')}** (`{param.get('in')}`)"]
    if param.get("required"):
        parts.append("*required*")
    if param.get("description"):
        parts.append(strip_html(param["description"]))
    schema = param.get("schema") or {}
    if schema.get("type"):
        parts.append(f"type: `{schema['type']}`")
    if schema.get("default") is not None:
        parts.append(f"default: `{schema['default']}`")
    return " | ".join(parts)


def operation_to_md(path: str, method: str, op: dict, spec: dict, doc_url: str | None) -> list[str]:
    lines = [
        f"#### `{method.upper()} {path}`",
        "",
        f"**{op.get('summary', '')}**",
        "",
    ]
    if doc_url:
        lines.append(f"Dokümantasyon: {doc_url}")
        lines.append("")
    if op.get("description"):
        lines.append(strip_html(op["description"]))
        lines.append("")

    params = op.get("parameters") or []
    if params:
        lines.append("**Query / Path parametreleri:**")
        lines.append("")
        for p in params:
            lines.append(f"- {parameter_to_md(p)}")
        lines.append("")

    body = op.get("requestBody")
    if body:
        lines.append("**Request body:**")
        lines.append("")
        for ctype, content in (body.get("content") or {}).items():
            lines.append(f"- Content-Type: `{ctype}`")
            schema = content.get("schema")
            if schema:
                if "$ref" in schema:
                    lines.append(f"  - Schema: `{schema['$ref']}`")
                else:
                    lines.extend(schema_to_md(spec, schema, 1))
        lines.append("")

    responses = op.get("responses") or {}
    if responses:
        lines.append("**Responses:**")
        lines.append("")
        for code, resp in responses.items():
            desc = strip_html(resp.get("description", ""))
            lines.append(f"- `{code}`: {desc}")
            for ctype, content in (resp.get("content") or {}).items():
                schema = content.get("schema")
                if schema and "$ref" in schema:
                    lines.append(f"  - `{ctype}` → `{schema['$ref']}`")
        lines.append("")

    security = op.get("security")
    if security:
        lines.append(f"**Security:** `{json.dumps(security, ensure_ascii=False)}`")
        lines.append("")

    return lines


def fetch_article(slug: str) -> dict:
    node = fetch_json(NODE_URL.format(slug=slug))
    raw = node.get("data") or ""
    body = ""
    if isinstance(raw, str):
        raw = raw.strip()
        if raw.startswith("{"):
            try:
                data = json.loads(raw)
                body = data.get("content") or data.get("description") or ""
            except json.JSONDecodeError:
                body = raw
        else:
            body = re.sub(r"^---\nstoplight-id:.*?\n---\n", "", raw, count=1, flags=re.S)
    elif isinstance(raw, dict):
        body = raw.get("content") or raw.get("description") or ""
    if not body:
        body = strip_html(node.get("summary") or "")
    return {
        "title": node.get("title") or slug,
        "slug": slug,
        "url": f"{BASE}/docs/admin-api/{slug}",
        "body": body.strip(),
    }


def walk_toc(items: list, operations: dict[str, str]):
    for item in items:
        slug = item.get("slug") or ""
        item_type = item.get("type")
        title = item.get("title") or slug
        if item_type == "http_operation" and slug:
            operations[slug] = {
                "title": title,
                "url": f"{BASE}/docs/admin-api/{slug}",
            }
        walk_toc(item.get("items") or [], operations)


def main():
    print("OpenAPI indiriliyor...")
    spec = fetch_json(OPENAPI_URL)

    print("TOC indiriliyor...")
    toc = fetch_json(TOC_URL)
    op_urls: dict[str, dict] = {}
    walk_toc(toc.get("items", []), op_urls)

    print("Makale sayfaları indiriliyor...")
    articles = [fetch_article(slug) for slug in ARTICLE_SLUGS]

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    info = spec.get("info", {})
    paths = spec.get("paths", {})
    schemas = spec.get("components", {}).get("schemas", {})
    tags = spec.get("tags") or []
    security_schemes = spec.get("components", {}).get("securitySchemes", {})

    lines: list[str] = [
        "# Ideasoft Admin API — Tam Dokümantasyon",
        "",
        f"> Otomatik derleme: {now}",
        f"> Kaynak: [{BASE}/docs/admin-api/vybqnioh8g80n-ideashop-api]({BASE}/docs/admin-api/vybqnioh8g80n-ideashop-api)",
        f"> OpenAPI `{spec.get('openapi')}` | Sürüm `{info.get('version')}`",
        "",
        "---",
        "",
        "## Genel Bilgi",
        "",
        f"**{info.get('title')}**",
        "",
        strip_html(info.get("description")),
        "",
    ]

    if spec.get("servers"):
        lines.append("**Base URL:**")
        lines.append("")
        for s in spec["servers"]:
            lines.append(f"- `{s.get('url')}`")
        lines.append("")

    if info.get("contact"):
        c = info["contact"]
        lines.extend([
            "**İletişim:**",
            "",
            f"- {c.get('name', '')}",
            f"- {c.get('email', '')}",
            f"- {c.get('url', '')}",
            "",
        ])

    # Articles
    for article in articles:
        lines.extend([
            "---",
            "",
            f"## {article['title']}",
            "",
            f"Kaynak: [{article['url']}]({article['url']})",
            "",
            article["body"],
            "",
        ])

    # Security
    if security_schemes:
        lines.extend(["---", "", "## Güvenlik Şemaları", ""])
        for name, scheme in security_schemes.items():
            lines.append(f"### `{name}`")
            lines.append("")
            if scheme.get("description"):
                lines.append(strip_html(scheme["description"]))
                lines.append("")
            lines.append(md_code_block(json.dumps(scheme, indent=2, ensure_ascii=False)))
            lines.append("")

    # Tags overview
    if tags:
        lines.extend(["---", "", "## API Etiketleri (Kaynak Grupları)", ""])
        for tag in tags:
            name = tag.get("name", "")
            desc = strip_html(tag.get("description", ""))
            lines.append(f"- **{name}**" + (f": {desc}" if desc else ""))
        lines.append("")

    # Endpoints grouped by tag
    lines.extend(["---", "", "## Endpoint'ler", ""])

    ops_by_tag: dict[str, list[tuple[str, str, dict]]] = {}
    untagged: list[tuple[str, str, dict]] = []

    for path, path_item in sorted(paths.items()):
        for method, op in path_item.items():
            if method.startswith("x-") or not isinstance(op, dict):
                continue
            op_tags = op.get("tags") or ["Diğer"]
            slug_match = None
            for slug, meta in op_urls.items():
                if meta["title"] == op.get("summary"):
                    slug_match = meta["url"]
                    break
            entry = (path, method, op, slug_match)
            for tag in op_tags:
                ops_by_tag.setdefault(tag, []).append(entry)

    for tag in sorted(ops_by_tag.keys()):
        lines.extend([f"### {tag}", ""])
        for path, method, op, doc_url in ops_by_tag[tag]:
            lines.extend(operation_to_md(path, method, op, spec, doc_url))
        lines.append("")

    # Schemas
    lines.extend(["---", "", "## Modeller (Schemas)", ""])
    for name in sorted(schemas.keys()):
        schema = schemas[name]
        lines.append(f"### `{name}`")
        lines.append("")
        if schema.get("description"):
            lines.append(strip_html(schema["description"]))
            lines.append("")
        lines.extend(schema_to_md(spec, schema))
        lines.append("")

    # Appendix: link index from TOC
    lines.extend(["---", "", "## Tüm Dokümantasyon Linkleri", ""])
    all_links: list[tuple[str, str, str]] = []

    def walk_links(items, path=None):
        path = path or []
        for item in items:
            title = item.get("title") or item.get("slug") or ""
            slug = item.get("slug") or ""
            current = path + ([title] if title else [])
            if slug:
                all_links.append((" > ".join(current), title, f"{BASE}/docs/admin-api/{slug}"))
            walk_links(item.get("items") or [], current)

    walk_links(toc.get("items", []))
    for section, title, url in all_links:
        lines.append(f"- [{title}]({url}) — {section}")

    OUT.write_text("\n".join(lines), encoding="utf-8")
    size_mb = OUT.stat().st_size / (1024 * 1024)
    print(f"Yazıldı: {OUT}")
    print(f"Boyut: {size_mb:.2f} MB")
    print(f"Paths: {len(paths)} | Schemas: {len(schemas)} | TOC linkleri: {len(all_links)}")


if __name__ == "__main__":
    main()
