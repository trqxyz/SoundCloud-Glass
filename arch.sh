#!/usr/bin/env bash
# One-shot Arch installer. No permanent keyring or repository changes.
set -euo pipefail
install_glass() {
  local arch pkg base key_sha release
  arch=$(uname -m)
  case "$arch" in
    x86_64|aarch64) ;;
    *) echo "Unsupported architecture: $arch" >&2; return 1 ;;
  esac
  for tool in pacman gpgv sha256sum curl; do
    command -v "$tool" >/dev/null || { echo "Missing $tool" >&2; return 1; }
  done
  pkg="soundcloud-glass-$arch.pkg.tar.zst"
  # Resolve once so a new release cannot split the package and its signature.
  base=https://github.com/trqxyz/SoundCloud-Glass/releases
  release=$(curl --proto '=https' -fsS --retry 3 -o /dev/null -w '%{redirect_url}' "$base/latest")
  [[ $release == "$base/tag/glass-v"* ]] || { echo "Cannot resolve latest release: $release" >&2; return 1; }
  base="$base/download/${release##*/}"
  echo "SoundCloud Glass: ${release##*/} ($arch)"
  key_sha=a8317cbefe01412ecb4fd9b9791088e02ec51b555a655ad4df289a04e7df7493
  tmp=$(mktemp -d)
  trap 'rm -rf -- "$tmp"' EXIT
  cd "$tmp"
  curl --proto '=https' --proto-redir '=https' -fsSL --retry 3 "$base/release.gpg?download=1" -o release.gpg || { echo "Failed to download release.gpg from $base" >&2; return 1; }
  printf '%s  release.gpg\n' "$key_sha" | sha256sum -c -
  curl --proto '=https' --proto-redir '=https' -fsSL --retry 3 "$base/$pkg.sig?download=1" -o detached.sig || { echo "Failed to download $pkg.sig from $base" >&2; return 1; }
  curl --proto '=https' --proto-redir '=https' -fL --retry 3 --progress-bar "$base/$pkg?download=1" -o "$pkg" || { echo "Failed to download $pkg from $base" >&2; return 1; }
  gpgv --keyring "$tmp/release.gpg" detached.sig "$pkg"
  if [[ ${1:-} == --check ]]; then
    pacman -Up --print-format '%n %v %a' "./$pkg"
  else
    sudo pacman -U "./$pkg" </dev/tty
  fi
}
install_glass "$@"
