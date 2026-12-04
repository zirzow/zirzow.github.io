"""Generate responsive journal images; retain original images."""
from pathlib import Path
from PIL import Image, ImageOps
import json, re, hashlib

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "images" / "optimized"
OUT.mkdir(parents=True, exist_ok=True)
manifest = {}
for post in sorted((ROOT / "_posts").glob("*")):
    if not post.is_file():
        continue
    header = post.read_text(encoding="utf-8").split("---", 2)
    if len(header) < 3:
        continue
    match = re.search(r"^image:\s*([^\n]+)", header[1], re.M)
    if not match:
        continue
    url = match.group(1).strip().strip("'\"")
    if not url.startswith("/") or url.startswith("//"):
        continue
    source = ROOT / url.lstrip("/")
    if not source.is_file():
        print("Missing image:", url)
        continue
    if source.suffix.lower() == ".svg":
        continue
    with Image.open(source) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        key = hashlib.sha256(url.encode()).hexdigest()[:12]
        variants = {}
        for width, label in [(480, "small"), (960, "large")]:
            dest = OUT / f"{key}-{width}.webp"
            thumb = ImageOps.fit(im, (width, width * 9 // 16), method=Image.Resampling.LANCZOS)
            thumb.save(dest, "WEBP", quality=78, method=6)
            variants[label] = "/" + dest.relative_to(ROOT).as_posix()
        manifest[url] = variants
data = ROOT / "_data" / "optimized_images.json"
data.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8")
favicon = ROOT / "favicon.png"
original = ROOT / "images" / "favicon-original.png"
if favicon.exists():
    with Image.open(original if original.exists() else favicon) as im:
        if not original.exists():
            original.write_bytes(favicon.read_bytes())
        im = ImageOps.exif_transpose(im).convert("RGBA")
        for size, dest in [(96, favicon), (48, ROOT / "favicon-48.png")]:
            ImageOps.contain(im, (size,size), Image.Resampling.LANCZOS).save(dest, optimize=True)
print(f"Generated responsive images for {len(manifest)} source images.")
