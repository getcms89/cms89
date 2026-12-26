"""Exercise the standalone ZIP or the Composer project over HTTP."""
from http.client import HTTPConnection
from pathlib import Path
from contextlib import contextmanager
import hashlib
import io
import json
import secrets
import shutil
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


def request(path, status, data=None, upload=None, field="release", redirect=None):
    client = HTTPConnection("127.0.0.1", port, timeout=120)
    headers = {"Content-Type": "application/x-www-form-urlencoded", "Origin": f"http://{host}", "Host": host,
               "Cookie": "; ".join(f"{k}={v}" for k, v in cookies.items())}
    body = None if data is None else urllib.parse.urlencode(data)
    if upload is not None:
        boundary = secrets.token_hex()
        headers["Content-Type"] = "multipart/form-data; boundary=" + boundary
        body = b"".join(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
                        for k, v in data.items())
        body += f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="cms89.zip"\r\n\r\n'.encode()
        body += upload + f"\r\n--{boundary}--\r\n".encode()
    client.request("GET" if data is None else "POST", path, body, headers)
    response = client.getresponse()
    for header, value in response.getheaders():
        if header.lower() == "set-cookie":
            name, content = value.split(";")[0].split("=", 1)
            cookies[name] = content
    body = response.read().decode()
    client.close()
    assert response.status == status, (path, response.status, body[-550:])
    assert key not in body and fields["password"] not in body
    if status == 303:
        assert response.getheader("Location") == (redirect or ("/setup" if upload is not None else "/login"))
    return body


@contextmanager
def serve(app, hostname=None, restricted=False):
    global port, host
    cookies.clear()
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    host = hostname or f"127.0.0.1:{port}"
    server = subprocess.Popen(["php", "-d", "disable_functions=proc_open,popen,exec,shell_exec,passthru,system,pcntl_exec",
                               "-d", f"error_log={app}/var/php-errors.log", "-d", "opcache.enable_cli=1",
                               "-d", "opcache.revalidate_freq=" + ("1" if restricted else "600"),
                               "-d", "opcache.restrict_api=" + ("/restricted/" if restricted else ""),
                               "-d", "upload_max_filesize=32M", "-d", "post_max_size=36M", "-S", f"127.0.0.1:{port}", "-t", "public", "public/index.php"], cwd=app)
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


def sign_in(prefix=""):
    login = request(prefix + "/login", 200)
    csrf = re.search('name="_csrf_token" value="([^"]+)"', login)[1]
    request(prefix + "/login", 302, {"_username": fields["email"], "_password": fields["password"], "_csrf_token": csrf})
    request(prefix + "/admin", 200)


def upload_plugin(page, path, archive):
    csrf = re.search(r'name="plugin_upload\[_token\]"[^>]*value="([^"]+)"', page)[1]
    form = request(path, 200, {"plugin_upload[_token]": csrf, "plugin_upload[trusted]": "1"},
                   archive, "plugin_upload[archive]")
    return confirmation(form)


def confirmation(form):
    return {name: re.search(f'name="{name}" value="([^"]+)"', form)[1] for name in ("ticket", "_token")}


def check_plugins(app, version, prefix):
    finish = prefix + "/admin/plugins/finish"
    upload = prefix + "/admin/plugins/upload"
    registry = app / "plugins/installed.json"
    for manifest in sorted(Path("packages").glob("*/composer.json")):
        name = manifest.parent.name
        if name == "cms":
            continue
        archive = Path(f"var/plugin-zips/cms89-{name}.zip")
        confirm = upload_plugin(request(prefix + "/admin/plugins", 200), upload, archive.read_bytes())
        if name == "ai-moderation":
            request("/wrong/admin/plugins/finish", 404, {})
            request("/wrong/admin/plugins/finish", 403, confirm)
            request(finish, 403, dict(confirm, _token="invalid"))
            assert not registry.exists()
        request(finish, 303, confirm, redirect=f"{prefix}/admin/plugins#plugin-{name}")
        request(finish, 410, confirm)
        entry = json.loads((app / "plugins/installed.json").read_text())[name]
        assert entry["package"] == f"cms89/{name}" and entry["version"] == version
        if name == "directory":
            license_file = app / "plugins" / entry["directory"] / "licenses/leaflet/LICENSE"
            assert license_file.read_bytes() == (manifest.parent / "public/vendor/leaflet/LICENSE").read_bytes()
        print("Installed", name, version, flush=True)
    subprocess.run(["php", "bin/console", "cms89:plugins:check"], cwd=app, check=True)


def check_project(work, plugin_version):
    repository = {"type": "path", "url": "./website",
                  "options": {"symlink": False, "versions": {"cms89/website": "dev-main"}}}
    if plugin_version:
        os.environ["TMPDIR"] = str(work)  # Keep Symfony file locks private to this test.
        # Test against the matching core before the split tag exists.
        starter = shutil.copytree("website", work / "starter")
        repository["url"] = str(starter)
        manifest = starter / "composer.json"
        project = json.loads(manifest.read_text())
        project["repositories"] = [{"type": "path", "url": str(Path("packages/cms").resolve()),
                                    "options": {"symlink": False, "versions": {"cms89/cms": "dev-main"}}}]
        manifest.write_text(json.dumps(project))
    app = work / "website"
    subprocess.run(["composer", "create-project", "--no-interaction", "--no-progress",
                    "--repository=" + json.dumps(repository), "cms89/website", str(app), "dev-main"], check=True)
    # Run only the hook against a known affected lock. Never install the old code.
    lock = app / "composer.lock"
    original = lock.read_bytes()
    affected = json.loads(original)
    next(p for p in affected["packages"] if p["name"] == "symfony/http-foundation")["version"] = "v8.2.0"
    lock.write_text(json.dumps(affected))
    rejected = subprocess.run(["composer", "run-script", "pre-install-cmd"], cwd=app,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    assert rejected.returncode and "symfony/http-foundation" in rejected.stdout, rejected.stdout
    lock.write_bytes(original)

    # Exercise a production install from the starter's own lock, independent of the monorepo.
    subprocess.run(["composer", "install", "--no-dev", "--no-interaction", "--no-progress"], cwd=app, check=True)
    subprocess.run(["composer", "audit", "--locked", "--no-dev"], cwd=app, check=True)
    assert (app / "public/bundles/cms89cms/site.css").is_file()
    for method in ["web", "cli"]:
        prefix = "/cms" if method == "cli" and plugin_version else ""
        if prefix:
            # Exercise a Symfony host that imports CMS routes with a prefix.
            with (app / "config/routes.yaml").open("a") as routes:
                routes.write(f"\n    prefix: {prefix}\n")
        if method == "cli":
            # Use a fresh private data directory with the same installed dependencies.
            (app / "var").rename(work / "web-site-data")
            (app / "var").mkdir()
        token = app / "var/setup.key"
        state = app / "var/site.json"
        setup = ["php", "bin/console", "cms89:setup"]
        with serve(app, "example.org" if method == "cli" else None):
            if method == "web":
                assert "Install CMS89" in request("/setup", 200)
                request("/setup", 422, dict(fields, key="wrong"))
                request("/setup", 303, dict(fields, key=token.read_text()))
            else:
                answers = ["http://EXAMPLE.org:80", "sqlite", fields["name"], "fr", "Europe/Paris",
                           fields["email"], fields["password"], fields["password"]]
                run = subprocess.run(setup, cwd=app, input="\n".join(answers)+"\n", text=True, capture_output=True)
                assert fields["password"] not in run.stdout + run.stderr
                assert run.returncode == 0, run.stderr
            assert not token.exists()
            saved = state.read_bytes()
            if method == "cli":
                assert json.loads(saved)["url"] == "http://example.org"
            db = app / "var/site.db"
            backup = db.with_suffix(".backup")
            db.rename(backup)
            assert "Restore your backup" in request("/", 503)
            migrate = ["php", "bin/console", "doctrine:migrations:migrate", "--no-interaction"]
            assert subprocess.run(migrate, cwd=app).returncode != 0
            assert not db.exists() and state.read_bytes() == saved
            backup.rename(db)
            request("/setup", 404)
            token.write_text(key)
            request("/setup?retry=1", 404)
            request("/setup", 404 if prefix else 405, dict(fields, email="other@example.com"))
            assert subprocess.run(setup, cwd=app, stdin=subprocess.DEVNULL).returncode != 0
            assert state.read_bytes() == saved
            assert "Test journal" in request(prefix + "/login", 200)
            sign_in(prefix)
            if method == "cli" and plugin_version:
                check_plugins(app, plugin_version, prefix)
        print("Composer", method, "setup, lockout and administrator login passed")


if sys.argv[1] == "--composer":
    plugin_version = sys.argv[2].removeprefix("v") if len(sys.argv) > 2 else None
    if plugin_version:
        os.environ["CMS89_PLUGIN_UPLOADS"] = "1"
    with tempfile.TemporaryDirectory() as work:
        check_project(Path(work), plugin_version)
    sys.exit(0)

def sample_zip(version, plugin_id="sample"):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w") as archive:
        archive.writestr("plugin.json", json.dumps({
            "id": "sample", "bundle": "Example\\SampleBundle", "version": version}))
        archive.writestr("composer.json", json.dumps({
            "name": "example/sample", "type": "symfony-bundle", "require": {"cms89/plugin-api": "^1.0"},
            "autoload": {"psr-4": {"Example\\": "src/"}}}))
        archive.writestr("public/site.css", f"/* {version} */")
        archive.writestr("src/SampleBundle.php", r"""<?php
namespace Example;
use Cms89\Cms\Plugins\Contracts\{PluginBundle, PluginProvider, PluginDefinition};
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;
final class SampleBundle extends AbstractBundle implements PluginBundle, PluginProvider {
    public function boot(): void {
        if ('fail-boot' === $this->pluginId()) {
            throw new \RuntimeException('Failed after container compilation');
        }
    }
    public function pluginId(): string { return 'PLUGIN_ID'; }
    public function loadExtension(array $config, ContainerConfigurator $builder, ContainerBuilder $container): void {
        $builder->services()->set(self::class)->tag('cms89.plugin');
    }
    public function definition(): PluginDefinition {
        return new PluginDefinition('sample', 'Sample VERSION', 'example/sample', '');
    }
    public function normalizeSettings(array $settings): array { return $settings; }
}
""".replace("VERSION", version).replace("PLUGIN_ID", plugin_id))
    return stream.getvalue()


os.environ["CMS89_PLUGIN_UPLOADS"] = "1"
with tempfile.TemporaryDirectory() as work, zipfile.ZipFile(sys.argv[1]) as release:
    app = Path(work)
    assert not any(name.startswith(("var/", "plugins/", "node_modules/", "vendor/phpunit/")) for name in release.namelist())
    assert [name for name in release.namelist() if name.startswith("public/") and name.endswith(".php")] == ["public/index.php"]
    for entry in release.infolist():
        assert entry.date_time[0] > 1980  # ZIP tools can preserve timestamps used by OPcache.
        assert entry.external_attr >> 16 == (0o100755 if entry.filename == "bin/console" else 0o100644)
    assert "config/secrets/prod/prod.decrypt.private.php" not in release.namelist()
    release.extractall(app)
    version = json.loads(release.read("release.json"))["version"]
    installed = json.loads(subprocess.check_output([
        "php", "-r", r'require "vendor/autoload.php"; echo json_encode(Composer\InstalledVersions::getRawData()["versions"]);'
    ], cwd=app))
    for manifest in (Path(__file__).resolve().parents[1] / "packages").glob("*/composer.json"):
        name = json.loads(manifest.read_text())["name"]
        assert installed[name]["pretty_version"] == version, name
    storage = app / "var"
    storage.mkdir()
    token = storage / "setup.key"
    state = storage / "site.json"
    db = storage / "site.db"
    previous = json.loads((app / "release.json").read_text())
    previous["version"] = "0.0.0"
    if driver == "sqlite":
        # Simulate two builds with identical ZIP timestamps.
        form_file = app / "form.php"
        form_file.write_bytes(form_file.read_bytes() + b"<!-- old form -->")
        timestamp = time.mktime(release.getinfo("form.php").date_time + (0, 0, -1))
        os.utime(form_file, (timestamp, timestamp))
        manifest = json.loads((app / "manifest.json").read_text())
        # The previous release lacks the Events migration. Updating must create its table.
        migration = "vendor/cms89/events/migrations/Version20261221120640.php"
        (app / migration).unlink()
        del manifest[migration]
        manifest["form.php"] = hashlib.sha256(form_file.read_bytes()).hexdigest()
        payload = json.dumps(manifest).encode()
        (app / "manifest.json").write_bytes(payload)
        previous["digest"] = hashlib.sha256(payload).hexdigest()
    (app / "release.json").write_text(json.dumps(previous))
    with serve(app, restricted=os.getenv("TEST_RESTRICT_OPCACHE") == "1"):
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
        request("/setup", 303, fields)
        assert not token.exists()
        assert "Test journal" in request("/login", 200)
        request("/admin", 302)
        request("/setup", 404)
        request("/setup", 405, fields)
        original = json.loads(state.read_text())
        assert original["secret"] and original["url"] == f"http://127.0.0.1:{port}"
        sign_in()
        finish = "/admin/plugins/finish"
        registry = app / "plugins/installed.json"
        form = upload_plugin(request("/admin/plugins", 200), "/admin/plugins/upload", sample_zip("1.0.0"))
        request(finish, 303, form, redirect="/admin/plugins#plugin-sample")
        plugin = app / "plugins" / json.loads(registry.read_text())["sample"]["directory"]
        cookies.clear()
        if driver == "sqlite":
            connection = sqlite3.connect(db)
            assert connection.execute("SELECT email FROM identity_users").fetchall() == [(fields["email"],)]
            assert not connection.execute("SELECT name FROM sqlite_master WHERE name='plugin_events'").fetchall()
            before = {name: connection.execute(f'SELECT * FROM "{name}"').fetchall()
                      for name, in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")
                      if name not in ("doctrine_migration_versions", "sqlite_sequence")}
            connection.close()
        old_assets = app / "public/bundles/sample"
        (old_assets / "site.css").write_text("old copy")
        sentinel = storage / "images_prod" / "example.txt"
        sentinel.parent.mkdir(exist_ok=True)
        sentinel.write_text("Preserved upload")
        token.write_text(key)
        request("/", 503)
        marker = storage / "update.pending"
        marker.write_text("interrupted")
        request("/", 503)
        request("/setup", 503, {"key": key})
        assert subprocess.run(["php", "bin/console", "about"], cwd=app).returncode != 0
        marker.unlink()
        assert "Upload a release" in request("/setup", 200)
        archive = Path(sys.argv[1]).read_bytes()
        checksum = hashlib.sha256(archive).hexdigest()
        assert "Check the key" in request("/setup", 422, {"key": "wrong", "checksum": checksum}, archive)
        assert "does not match" in request("/setup", 422, {"key": key, "checksum": "0"*64}, archive)
        invalid = io.BytesIO()
        with zipfile.ZipFile(invalid, "w") as bad:
            bad.writestr("release.json", release.read("release.json"))
            bad.writestr("../site.json", "bad")
        corrupt = invalid.getvalue()
        assert "Invalid release archive" in request("/setup", 422, {
            "key": key, "checksum": hashlib.sha256(corrupt).hexdigest()}, corrupt)
        assert json.loads((app / "release.json").read_text()) == previous
        assert not marker.exists() and token.exists()
        if driver == "sqlite":
            # Reject local files and edits before replacing any shipped directory.
            vault = app / "config/secrets/prod/prod.decrypt.private.php"
            vault.parent.mkdir(parents=True, exist_ok=True)
            vault.write_text("private sentinel")
            assert "Local configuration" in request("/setup", 422, {"key": key, "checksum": checksum}, archive)
            assert vault.read_text() == "private sentinel" and not marker.exists()
            vault.unlink()
            for config in [app / "config/bundles.php", app / "public/.htaccess"]:
                shipped = config.read_bytes()
                custom = shipped + b"\n# site override\n"
                config.write_bytes(custom)
                assert "Local configuration" in request("/setup", 422, {"key": key, "checksum": checksum}, archive)
                assert config.read_bytes() == custom and not marker.exists()
                assert token.exists() and json.loads(state.read_text()) == original
                config.write_bytes(shipped)
            # Force a rename failure after vendor, config and public assets have switched.
            (app / "LICENSE").rename(storage / "held-license")
            assert "Could not move LICENSE" in request("/setup", 422, {"key": key, "checksum": checksum}, archive)
            assert not marker.exists() and not (app / migration).exists()
            assert (old_assets / "site.css").read_text() == "old copy"
            assert json.loads(state.read_text()) == original
            (storage / "held-license").rename(app / "LICENSE")
        if driver == "sqlite":
            assert "old form" in request("/setup", 200)
        (app / ".env.local").write_text("# Private configuration")
        request("/setup", 303, {"key": key, "checksum": checksum}, archive)
        assert "already staged" in request("/setup", 422, {"key": key, "checksum": checksum}, archive)
        assert marker.exists() and json.loads(state.read_text()) == original
        assert (app / ".env.local").read_text() == "# Private configuration"
        request("/", 503)
        saved = state.read_bytes()
        state.rename(storage / "held-site.json")
        assert "Restore the full backup" in request("/setup", 503)
        request("/setup", 503, fields)
        blocked = subprocess.run(["php", "bin/console", "cms89:setup", "--prepare"], cwd=app,
                                 capture_output=True, text=True)
        assert blocked.returncode != 0 and "Restore the full backup" in blocked.stdout
        assert not state.exists() and token.exists() and marker.exists()
        (storage / "held-site.json").rename(state)
        stale = app / "config/packages/removed.yaml"
        stale.write_text("# Old configuration")
        assert "Unexpected file" in request("/setup", 422, {"key": key})
        stale.unlink()
        (app / "vendor/composer/autoload_real.php").unlink()
        assert "Incomplete upload" in request("/setup", 422, {"key": key})
        release.extract("vendor/composer/autoload_real.php", app)
        page = request("/setup", 200)
        assert "Finish your update" in page and "old form" not in page
        request("/setup", 422, {"key": "wrong"})
        assert token.exists() and json.loads(state.read_text()) == original
        # Plugin validation can stop Doctrine with a nonzero exit and no exception.
        (plugin / "composer.json").rename(plugin / "held.json")
        failure = request("/setup", 422, {"key": key})
        reason = "Include valid plugin.json and composer.json"
        assert "Migration failed" in failure and reason not in failure
        log = (storage / "php-errors.log").read_text()
        assert "CMS89 migration failed" in log and reason in log
        assert all(secret not in log for secret in [key, original["secret"], original["database"], fields["password"]])
        assert marker.exists() and token.exists() and state.read_bytes() == saved
        request("/", 503)
        (plugin / "held.json").rename(plugin / "composer.json")
        request("/setup", 303, dict(fields, email="other@example.com"))
        assert not token.exists()
        assert not marker.exists()
        assert json.loads(state.read_text()) == {**original, **json.loads(release.read("release.json"))}
        assert (app / "public/bundles/sample/site.css").read_bytes() == (plugin / "public/site.css").read_bytes()
        assert sentinel.read_text() == "Preserved upload"
        if driver == "sqlite":
            connection = sqlite3.connect(db)
            assert connection.execute("SELECT count(*) FROM plugin_events").fetchone() == (0,)
            for name, rows in before.items():
                assert connection.execute(f'SELECT * FROM "{name}"').fetchall() == rows, name
            connection.close()
        token.write_text(key)
        assert "newer" in request("/setup", 422, {"key": key, "checksum": checksum}, archive)
        token.unlink()
        sign_in()
        update = "/admin/plugins/sample/zip/update"
        original_registry = registry.read_bytes()
        bad = upload_plugin(request(update, 200), update, sample_zip("1.1.0", "wrong"))
        request(finish, 303, bad, redirect="/admin/plugins")
        assert registry.read_bytes() == original_registry
        assert (old_assets / "site.css").read_text() == "/* 1.0.0 */"
        # A bundle which cannot boot must not affect other requests or active code.
        active_caches = set((storage / "cache").glob("**/*_zip_*/"))
        broken = upload_plugin(request(update, 200), update, sample_zip("1.1.0", "fail-boot"))
        saved_cookies = cookies.copy()
        cookies.clear()
        request(finish, 403, broken)
        cookies.update(saved_cookies)
        request(finish, 403, dict(broken, _token="invalid"))
        assert "Plugin startup failed" in request(finish, 422, broken)
        failed_caches = set((storage / "cache").glob("**/*_zip_*/")) - active_caches
        assert failed_caches and active_caches
        assert registry.read_bytes() == original_registry
        assert "Sample 1.0.0" in request("/admin/plugins", 200)
        expired = registry.parent / hashlib.sha256(broken["ticket"].encode()).hexdigest()[:32]
        unrelated = registry.parent / "backup/.change.json"
        unrelated.parent.mkdir()
        unrelated.write_text("keep")
        for path in (unrelated, expired / ".change.json"):
            os.utime(path, (1, 1))
        request(finish, 410, broken)
        stale = upload_plugin(request(update, 200), update, sample_zip("1.1.0"))
        assert not any(path.exists() for path in failed_caches)
        assert all(path.exists() for path in active_caches)
        assert not expired.exists() and unrelated.read_text() == "keep"
        good = upload_plugin(request(update, 200), update, sample_zip("1.1.0"))
        request(finish, 303, good, redirect="/admin/plugins#plugin-sample")
        request(finish, 409, stale)
        assert "Sample 1.1.0" in request("/admin/plugins", 200)
        assert (old_assets / "site.css").read_text() == "/* 1.1.0 */"
        remove = "/admin/plugins/sample/zip/uninstall"
        csrf = re.search(r'name="form\[_token\]"[^>]*value="([^"]+)"', request(remove, 200))[1]
        form = request(remove, 200, {"form[_token]": csrf, "form[confirm]": "1"})
        request(finish, 303, confirmation(form), redirect="/admin/plugins#plugin-sample")
        assert "sample" not in json.loads(registry.read_text()) and not old_assets.exists()
        print(driver, "standalone installation, browser ZIP update and administrator login passed")
