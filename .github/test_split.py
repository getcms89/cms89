"""Exercise the release commands with a local repository and no real credentials."""

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
matrix = json.loads(subprocess.check_output([sys.executable, here / "split_matrix.py"]))
assert {row["package"] for row in matrix["include"]} == {
    path.parent.name for path in Path("packages").glob("*/composer.json")
}
for row in matrix["include"]:
    assert row["secret"] == "SPLIT_KEY_" + row["package"].upper().replace("-", "_")

with tempfile.TemporaryDirectory() as directory:
    repo = Path(directory)
    target = repo / "remote.git"

    def git(*args):
        return subprocess.check_output(["git", *args], cwd=repo, text=True).strip()

    def split(action, key="fixture", ref_type="branch", ref_name="main"):
        env = dict(os.environ, PACKAGE="cms", TARGET=str(target), DEPLOY_KEY=key,
                   GITHUB_REF_TYPE=ref_type, GITHUB_REF_NAME=ref_name, GIT_ALLOW_PROTOCOL="file")
        return subprocess.run(["bash", here / "split.sh", action], cwd=repo, env=env, stdout=subprocess.PIPE if not key else None)

    git("init", "-q", "-b", "main")
    git("init", "-q", "--bare", str(target))
    package = repo / "packages/cms"
    package.mkdir(parents=True)
    (package / "fixture").write_text("content")
    git("add", "packages")
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.org", "commit", "-qm", "fixture")
    assert split("check", key="").returncode != 0
    split("check").check_returncode()
    assert not git("--git-dir=remote.git", "for-each-ref")
    split("publish").check_returncode()
    split("publish").check_returncode()
    assert git("--git-dir=remote.git", "show", "main:fixture") == "content"
    split("check", ref_type="tag", ref_name="v0.0.0").check_returncode()
    assert not git("--git-dir=remote.git", "tag")
    split("publish", ref_type="tag", ref_name="v0.0.0").check_returncode()
    assert git("--git-dir=remote.git", "rev-parse", "main") == git("--git-dir=remote.git", "rev-parse", "v0.0.0")
