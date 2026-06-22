import re
import urllib.request

base = "https://www.flowervadi.com"
html = urllib.request.urlopen(base, timeout=20).read().decode("utf-8", "replace")
for m in re.findall(r'src="([^"]*auto[^"]*)"', html, re.I)[:20]:
    print("script", m)

candidates = [
    "/auto-complete?type=product&q=balon",
    "/auto-complete/product?term=balon",
    "/auto-complete/product/balon",
    "/auto-complete/balon",
    "/api/auto-complete/product?q=balon",
    "/storefront/auto-complete/product?q=balon",
]
for p in candidates:
    try:
        req = urllib.request.Request(
            base + p,
            headers={"Accept": "application/json, text/javascript, */*; q=0.01", "X-Requested-With": "XMLHttpRequest"},
        )
        data = urllib.request.urlopen(req, timeout=15).read(500)
        text = data.decode("utf-8", "replace")
        print("OK", p, text[:200].replace("\n", " "))
    except Exception as e:
        print("FAIL", p, e)
