#!/usr/bin/env bash
set -euo pipefail

repo="$1"
site="$2"
branch=master
app_id="${FLATPAK_APP_ID:-io.github.trqxyz.SoundCloudGlass}"
title="SoundCloud Glass"
homepage="https://github.com/trqxyz/SoundCloud-Glass"
runtime_repo="https://dl.flathub.org/repo/flathub.flatpakrepo"
bundle="${FLATPAK_BUNDLE:-soundcloud-glass.flatpak}"
site_url="${FLATPAK_SITE_URL:-https://trqxyz.github.io/SoundCloud-Glass}"
repo_url="${site_url%/}/repo/"

rm -rf "$site"
mkdir -p "$site"

if [ -n "${GPG_FPR:-}" ]; then
  keyring="$(mktemp)"
  gpg --export "$GPG_FPR" > "$keyring"
  gpg_key="$(base64 -w0 "$keyring")"

  # flatpak-builder exported the app before the signing key was imported.
  ostree gpg-sign --repo="$repo" "app/$app_id/$(flatpak --default-arch)/$branch" "$GPG_FPR"
  flatpak build-update-repo \
    --gpg-sign="$GPG_FPR" \
    --title="$title" \
    --default-branch="$branch" \
    --generate-static-deltas \
    --prune \
    "$repo"

  flatpak build-bundle "$repo" "$bundle" "$app_id" "$branch" \
    --runtime-repo="$runtime_repo" \
    --repo-url="$repo_url" \
    --gpg-keys="$keyring"

  cat > "$site/soundcloud-glass.flatpakrepo" <<REPO
[Flatpak Repo]
Title=$title
Url=$repo_url
Homepage=$homepage
Comment=SoundCloud Glass Flatpak repository
DefaultBranch=$branch
GPGKey=$gpg_key
REPO

  cat > "$site/soundcloud-glass.flatpakref" <<REF
[Flatpak Ref]
Name=$app_id
Branch=$branch
Title=$title
Url=$repo_url
Homepage=$homepage
RuntimeRepo=$runtime_repo
SuggestRemoteName=soundcloud-glass
IsRuntime=false
GPGKey=$gpg_key
REF

  rm -f "$keyring"
  signed=true
else
  flatpak build-update-repo \
    --title="$title" \
    --default-branch="$branch" \
    --generate-static-deltas \
    --prune \
    "$repo"

  flatpak build-bundle "$repo" "$bundle" "$app_id" "$branch" \
    --runtime-repo="$runtime_repo" \
    --repo-url="$repo_url"

  cat > "$site/soundcloud-glass.flatpakrepo" <<REPO
[Flatpak Repo]
Title=$title
Url=$repo_url
Homepage=$homepage
Comment=SoundCloud Glass Flatpak repository
DefaultBranch=$branch
GPGVerify=false
REPO

  cat > "$site/soundcloud-glass.flatpakref" <<REF
[Flatpak Ref]
Name=$app_id
Branch=$branch
Title=$title
Url=$repo_url
Homepage=$homepage
RuntimeRepo=$runtime_repo
SuggestRemoteName=soundcloud-glass
IsRuntime=false
GPGVerify=false
REF

  signed=false
fi

cp -r "$repo" "$site/repo"
rm -rf "$site/repo/tmp" "$site/repo/.lock"

cat > "$site/index.html" <<HTML
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>SoundCloud Glass — Flatpak Repository</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; font: 15px/1.6 system-ui, -apple-system, sans-serif; background: #141415; color: #ededed; padding: 48px 24px; }
    main { max-width: 720px; margin: 0 auto; }
    h1 { font-size: 32px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 8px; }
    p { color: #a1a1a6; }
    pre { background: #19191b; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 16px; overflow-x: auto; font-size: 13px; }
    a.btn { display: inline-block; margin-right: 12px; margin-top: 8px; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 500; background: #ff5500; color: #fff; }
    a.btn.sec { background: #232325; color: #ededed; border: 1px solid rgba(255,255,255,0.1); }
  </style>
</head>
<body>
  <main>
    <h1>SoundCloud Glass</h1>
    <p>Flatpak repository for <code>$app_id</code> (Vinyl Glass &amp; Cinema Glass desktop client).</p>
    <p>
      <a class="btn" href="./soundcloud-glass.flatpakref">Install (.flatpakref)</a>
      <a class="btn sec" href="./soundcloud-glass.flatpakrepo">Add Repository (.flatpakrepo)</a>
      <a class="btn sec" href="$homepage/releases/latest">GitHub Releases</a>
    </p>
    <h2>Install from terminal</h2>
    <pre><code>flatpak install --user --from ${site_url%/}/soundcloud-glass.flatpakref
flatpak run $app_id</code></pre>
    <h2>Update</h2>
    <pre><code>flatpak update --user $app_id</code></pre>
  </main>
</body>
</html>
HTML

if [ -n "${GITHUB_OUTPUT:-}" ]; then
  echo "repo=true" >> "$GITHUB_OUTPUT"
  echo "signed=$signed" >> "$GITHUB_OUTPUT"
fi
