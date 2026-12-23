"""Build the official plugin archives from a clean checkout."""
import json
from pathlib import Path
import re
import subprocess
import sys
import zipfile

version = sys.argv[1].removeprefix("v")
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
    sys.exit("Plugin ZIPs require a numeric version like v1.2.3")

out = Path("var/plugin-zips")
out.mkdir(parents=True, exist_ok=True)
for manifest in sorted(Path("packages").glob("*/composer.json")):
    root = manifest.parent
    name = root.name
    if name == "cms":
        continue
    composer = json.loads(manifest.read_text())
    if composer["name"] != f"cms89/{name}":
        sys.exit(f"Unexpected package name in {manifest}")
    namespace, = composer["autoload"]["psr-4"]
    bundle, = (root / "src").glob("*Bundle.php")
    plugin = {"id": name, "version": version, "bundle": namespace + bundle.stem}
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode().split("\0")[:-1]
    with zipfile.ZipFile(out / f"cms89-{name}.zip", "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr(zipfile.ZipInfo("plugin.json"), json.dumps(plugin))
        for path in tracked:
            if any(part.startswith(".") for part in Path(path).parts) or path.startswith("vendor/"):
                continue
            source = root / path
            if source.is_symlink() or path == "plugin.json":
                sys.exit(f"Unexpected file: {source}")
            # Keep third-party licenses in the ZIP, outside the static asset directory.
            if path.startswith("public/vendor/") and path.endswith("/LICENSE"):
                path = "licenses/" + path.removeprefix("public/vendor/")
            archive.writestr(zipfile.ZipInfo(path), source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
