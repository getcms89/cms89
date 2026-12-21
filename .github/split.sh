#!/usr/bin/env bash
set -euo pipefail

case "$1" in
  check) flags=(--dry-run) ;;
  publish) flags=() ;;
  *) exit 2 ;;
esac
if [[ -z "$DEPLOY_KEY" ]]; then
  echo "::error::Publishing $PACKAGE needs its deploy key"
  exit 1
fi

umask 077
key=$(mktemp)
hosts=$(mktemp)
trap 'rm -f -- "$key" "$hosts"' EXIT
printf '%s\n' "$DEPLOY_KEY" > "$key"
unset DEPLOY_KEY
# https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints
echo 'github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' > "$hosts"
export GIT_SSH_COMMAND="ssh -i '$key' -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile='$hosts'"
git config user.name 'CMS89 split'
git config user.email 'split@users.noreply.github.com'
split=$(git subtree split --prefix="packages/$PACKAGE" HEAD)
ref=refs/heads/main
if [[ "$GITHUB_REF_TYPE" == tag ]]; then
  ref="refs/tags/$GITHUB_REF_NAME"
fi
# A rerun publishes the same subtree commit and leaves already successful pushes alone.
git push "${flags[@]}" "$TARGET" "$split:$ref"
