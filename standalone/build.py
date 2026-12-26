"""Build from a clean checkout. Only distribution files enter the archive."""
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile

root = Path(__file__).resolve().parents[1]
version = sys.argv[1].removeprefix("v")
if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?", version):
    sys.exit("Expected a release version like v1.2.3")
out = root / "var" / "cms89.zip"
out.parent.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as work:
    app = Path(work)
    for name in ("composer.json", "composer.lock", "LICENSE", ".env", "bin/console", "src/Kernel.php", "public/index.php"):
        (app / name).parent.mkdir(exist_ok=True)
        shutil.copy2(root / name, app / name)
    tracked = subprocess.check_output(["git", "ls-files", "-z", "--", "config", "packages"], cwd=root)
    for name in tracked.decode().split("\0")[:-1]:
        source = root / name
        if source.resolve() != source:
            raise RuntimeError(f"Unexpected symlink {name}")
        (app / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, app / name)

    # Path packages inherit the development branch in the monorepo lockfile.
    lockfile = app / "composer.lock"
    lock = json.loads(lockfile.read_text())
    for package in lock["packages"]:
        if package["name"].startswith("cms89/") and package["dist"]["type"] == "path":
            package["version"] = version
    lockfile.write_text(json.dumps(lock))

    subprocess.run(["composer", "audit", "--locked", "--no-dev"], cwd=app, check=True)
    subprocess.run(["composer", "install", "--no-dev", "--no-scripts", "--prefer-dist", "--no-interaction", "--no-progress"],
                   cwd=app, check=True, env={**os.environ, "COMPOSER_ROOT_VERSION": version})
    subprocess.run(["php", "bin/console", "assets:install", "public"], cwd=app, check=True,
                   env={**os.environ, "APP_ENV": "prod", "APP_DEBUG": "0", "APP_SECRET": secrets.token_hex()})
    # Composer links path packages back to the monorepo. Ship plain directories.
    for package in (app / "vendor/cms89").iterdir():
        if package.is_symlink():
            src = package.resolve()
            package.unlink()
            shutil.copytree(src, package)
    shutil.rmtree(app / "packages")
    if (app / "var").exists():
        shutil.rmtree(app / "var")
    for name in ("bootstrap.php", "setup.php", "form.php", "cli.php", "src/InstallSite.php", "public/.htaccess", "public/index.php", "bin/console"):
        shutil.copyfile(root / "website" / name, app / name)
    shutil.copyfile(root / "standalone/update.php", app / "update.php")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        timestamp = time.localtime()[:6]

        def write(name, data):
            entry = zipfile.ZipInfo(name, timestamp)
            entry.create_system = 3
            entry.external_attr = (0o100755 if name == "bin/console" else 0o100644) << 16
            archive.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED)

        manifest = {}
        for file in sorted(app.rglob("*")):
            if file.is_symlink():
                raise RuntimeError(f"Unexpected symlink {file}")
            if not file.is_file() or ".git" in file.parts:
                continue
            name = file.relative_to(app).as_posix()
            data = file.read_bytes()
            write(name, data)
            manifest[name] = hashlib.sha256(data).hexdigest()
        payload = json.dumps(manifest, separators=(",", ":")).encode()
        write("manifest.json", payload)
        write("release.json", json.dumps({"version": version, "digest": hashlib.sha256(payload).hexdigest()}))
print(out)
