import json
import re
from pathlib import Path

packages = []
for manifest in sorted(Path("packages").glob("*/composer.json")):
    name = manifest.parent.name
    if not re.fullmatch(r"[a-z][a-z0-9-]*", name) or json.loads(manifest.read_text())["name"] != f"cms89/{name}":
        raise ValueError(f"Unexpected package name in {manifest}")
    packages.append({"package": name, "secret": "SPLIT_KEY_" + name.upper().replace("-", "_")})
if not packages:
    raise ValueError("No packages to publish")
print(json.dumps({"include": packages}))
