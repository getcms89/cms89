"""Exercise the standalone ZIP or the Composer project over HTTP."""
from http.client import HTTPConnection
from pathlib import Path
from contextlib import contextmanager
import hashlib
import json
import secrets
import re
import os
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.parse
import zipfile


key = secrets.token_hex()
fields = dict(key=key, driver="sqlite", name="Test journal", language="fr", timezone="Europe/Paris",
              email="owner@example.com", password=secrets.token_hex(16))
fields["confirm"] = fields["password"]
driver = os.environ.get("TEST_DRIVER", "sqlite")
if driver != "sqlite":
    fields.update(driver=driver, host="127.0.0.1", port=os.environ["TEST_PORT"],
                  dbname="cms89", user=os.environ["TEST_USER"], dbpassword=os.environ["TEST_PASSWORD"])
cookies = {}


def request(path, status, data=None):
    client = HTTPConnection("127.0.0.1", port, timeout=60)
    headers = {"Content-Type": "application/x-www-form-urlencoded", "Origin": f"http://127.0.0.1:{port}",
               "Cookie": "; ".join(f"{k}={v}" for k, v in cookies.items())}
    client.request("GET" if data is None else "POST", path,
                   None if data is None else urllib.parse.urlencode(data),
                   headers)
    response = client.getresponse()
    for header, value in response.getheaders():
        if header.lower() == "set-cookie":
            name, content = value.split(";")[0].split("=", 1)
            cookies[name] = content
    body = response.read().decode()
    client.close()
    assert response.status == status, (path, response.status, body[:300])
    assert key not in body and fields["password"] not in body
    if status == 303:
        assert response.getheader("Location") == "/login"
    return body


@contextmanager
def serve(app):
    global port
    cookies.clear()
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    server = subprocess.Popen(["php", "-S", f"127.0.0.1:{port}", "-t", "public", "public/index.php"], cwd=app)
    try:
        for attempt in range(100):
            try:
                socket.create_connection(("127.0.0.1", port)).close()
                break
            except ConnectionRefusedError:
                time.sleep(.05)
        yield
    finally:
        server.terminate()
        server.wait()


def sign_in():
    login = request("/login", 200)
    csrf = re.search('name="_csrf_token" value="([^"]+)"', login)[1]
    request("/login", 302, {"_username": fields["email"], "_password": fields["password"], "_csrf_token": csrf})
    request("/admin", 200)


def check_project(work):
    repository = {"type": "path", "url": "./website",
                  "options": {"symlink": False, "versions": {"cms89/website": "dev-main"}}}
    app = work / "website"
    subprocess.run(["composer", "create-project", "--no-interaction", "--no-progress",
                    "--repository=" + json.dumps(repository), "cms89/website", str(app), "dev-main"], check=True)
    assert (app / "public/bundles/cms89cms/site.css").is_file()
    for method in ["web", "cli"]:
        if method == "cli":
            # Use a fresh private data directory with the same installed dependencies.
            (app / "var").rename(work / "web-site-data")
            (app / "var").mkdir()
        token = app / "var/setup.key"
        state = app / "var/site.json"
        setup = ["php", "bin/console", "cms89:setup"]
        with serve(app):
            if method == "web":
                assert "Install CMS89" in request("/setup", 200)
                request("/setup", 422, dict(fields, key="wrong"))
                request("/setup", 303, dict(fields, key=token.read_text()))
            else:
                answers = [f"http://127.0.0.1:{port}", "sqlite", fields["name"], "fr", "Europe/Paris",
                           fields["email"], fields["password"], fields["password"]]
                run = subprocess.run(setup, cwd=app, input="\n".join(answers)+"\n", text=True, capture_output=True)
                assert fields["password"] not in run.stdout + run.stderr
                assert run.returncode == 0, run.stderr
            assert not token.exists()
            saved = state.read_bytes()
            request("/setup", 404)
            token.write_text(key)
            request("/setup?retry=1", 404)
            request("/setup", 405, dict(fields, email="other@example.com"))
            assert subprocess.run(setup, cwd=app, stdin=subprocess.DEVNULL).returncode != 0
            assert state.read_bytes() == saved
            assert "Test journal" in request("/login", 200)
            sign_in()
        print("Composer", method, "setup, lockout and administrator login passed")


if sys.argv[1] == "--composer":
    with tempfile.TemporaryDirectory() as work:
        check_project(Path(work))
    sys.exit(0)

with tempfile.TemporaryDirectory() as work, zipfile.ZipFile(sys.argv[1]) as release:
    app = Path(work)
    assert not any(name.startswith(("var/", "plugins/", "node_modules/", "vendor/phpunit/")) for name in release.namelist())
    assert [name for name in release.namelist() if name.startswith("public/") and name.endswith(".php")] == ["public/index.php"]
    for entry in release.infolist():
        assert entry.date_time[0] > 1980  # FTP tools can preserve timestamps used by OPcache.
        assert entry.external_attr >> 16 == (0o100755 if entry.filename == "bin/console" else 0o100644)
    assert "config/secrets/prod/prod.decrypt.private.php" not in release.namelist()
    release.extractall(app)
    storage = app / "var"
    storage.mkdir()
    token = storage / "setup.key"
    state = storage / "site.json"
    db = storage / "site.db"
    with serve(app):
        assert "setup.key" in request("/setup", 200)
        token.write_text(key)
        assert "Install CMS89" in request("/setup", 200)
        assert "Check the key" in request("/setup", 422, dict(fields, key="incorrect"))
        assert "do not match" in request("/setup", 422, dict(fields, confirm="mistake"))
        assert not db.exists() and not state.exists()
        if driver == "sqlite":
            connection = sqlite3.connect(db)
            connection.execute("CREATE TABLE unrelated (id INTEGER)")
            assert "empty database" in request("/setup", 422, fields)
            assert not state.exists()
            connection.close()
            db.unlink()
        # Simulate the release before the Events migration. Updating must create its
        # table while preserving the original administrator and site settings.
        if driver == "sqlite":
            previous = json.loads((app / "release.json").read_text())
            manifest = json.loads((app / "manifest.json").read_text())
            migration = "vendor/cms89/events/migrations/Version20261221120640.php"
            (app / migration).unlink()
            del manifest[migration]
            payload = json.dumps(manifest).encode()
            (app / "manifest.json").write_bytes(payload)
            previous.update(version="0.0.0", digest=hashlib.sha256(payload).hexdigest())
            (app / "release.json").write_text(json.dumps(previous))
        request("/setup", 303, fields)
        assert not token.exists()
        assert "Test journal" in request("/login", 200)
        request("/admin", 302)
        request("/setup", 404)
        request("/setup", 405, fields)
        original = json.loads(state.read_text())
        assert original["secret"] and original["url"] == f"http://127.0.0.1:{port}"
        if driver == "sqlite":
            connection = sqlite3.connect(db)
            assert connection.execute("SELECT email FROM identity_users").fetchall() == [(fields["email"],)]
            assert not connection.execute("SELECT name FROM sqlite_master WHERE name='plugin_events'").fetchall()
            before = {name: connection.execute(f'SELECT * FROM "{name}"').fetchall()
                      for name, in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")
                      if name not in ("doctrine_migration_versions", "sqlite_sequence")}
            connection.close()
        sentinel = storage / "images_prod" / "example.txt"
        sentinel.parent.mkdir(exist_ok=True)
        sentinel.write_text("Preserved upload")
        token.write_text(key)
        request("/", 503)
        (app / "release.json").unlink()
        request("/", 503)
        request("/setup", 503, {"key": key})
        assert subprocess.run(["php", "bin/console", "about"], cwd=app).returncode != 0
        release.extractall(app)
        stale = app / "config/packages/removed.yaml"
        stale.write_text("# Old configuration")
        assert "Unexpected file" in request("/setup", 422, {"key": key})
        stale.unlink()
        (app / "vendor/composer/autoload_real.php").unlink()
        assert "Incomplete upload" in request("/setup", 422, {"key": key})
        release.extract("vendor/composer/autoload_real.php", app)
        assert "Finish your update" in request("/setup", 200)
        request("/setup", 422, {"key": "wrong"})
        assert token.exists() and json.loads(state.read_text()) == original
        request("/setup", 303, dict(fields, email="other@example.com"))
        assert not token.exists()
        assert json.loads(state.read_text()) == {**original, **json.loads(release.read("release.json"))}
        assert sentinel.read_text() == "Preserved upload"
        if driver == "sqlite":
            connection = sqlite3.connect(db)
            assert connection.execute("SELECT count(*) FROM plugin_events").fetchone() == (0,)
            for name, rows in before.items():
                assert connection.execute(f'SELECT * FROM "{name}"').fetchall() == rows, name
            connection.close()
        sign_in()
        print(driver, "standalone installation, FTP update and administrator login passed")
