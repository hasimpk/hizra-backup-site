"""CSV (Shopify product export) -> products.js + local images.

Usage: python3 build.py /path/to/products_export.csv
Re-run whenever the product list changes. Images are downloaded once (skipped if present)
so the site keeps working after the Shopify store (and its CDN) is shut down.
"""
import csv, json, os, sys, urllib.request
from collections import OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
IMG_DIR = os.path.join(HERE, "images")


def money(s):
    return float(s) if s else None


def download(url, name):
    os.makedirs(IMG_DIR, exist_ok=True)
    path = os.path.join(IMG_DIR, name)
    if not os.path.exists(path):
        sep = "&" if "?" in url else "?"
        urllib.request.urlretrieve(url + sep + "width=900", path)  # Shopify CDN resizes on the fly
    return "images/" + name


def build(csv_path):
    groups = OrderedDict()
    for r in csv.DictReader(open(csv_path, encoding="utf-8-sig")):
        groups.setdefault(r["Handle"], []).append(r)

    products = []
    for handle, rows in groups.items():
        first = rows[0]
        if first["Status"] != "active":  # skip archived / unlisted
            continue
        variants = [
            {"name": "" if r["Option1 Value"] == "Default Title" else r["Option1 Value"],
             "price": money(r["Variant Price"]),
             "compare": money(r["Variant Compare At Price"]),
             "sku": r["Variant SKU"]}
            for r in rows if r["Option1 Value"]
        ]
        images = []
        for i, r in enumerate(r for r in rows if r["Image Src"]):
            ext = os.path.splitext(r["Image Src"].split("?")[0])[1] or ".jpg"
            images.append(download(r["Image Src"], f"{handle}-{i}{ext}"))
        products.append({
            "handle": handle,
            "title": first["Title"],
            "type": {"Seed": "Seeds"}.get(first["Type"], first["Type"] or "Other"),
            "tags": [t.strip().lower() for t in first["Tags"].split(",") if t.strip()],
            "html": first["Body (HTML)"],
            "images": images,
            "variants": variants,
        })

    with open(os.path.join(HERE, "products.js"), "w", encoding="utf-8") as f:
        f.write("window.PRODUCTS = " + json.dumps(products, ensure_ascii=False, indent=1) + ";\n")
    print(f"{len(products)} products, {sum(len(p['images']) for p in products)} images")


if __name__ == "__main__":
    build(sys.argv[1])
