#!/usr/bin/env bash
set -euo pipefail
out=${1:?Provide the directory containing the Arch packages}
key=3B213F0C640A02C5B627C434CF552A4B893BE617
cp installer/glass/release.gpg "$out/"
for arch in x86_64 aarch64; do
  test -s "$out/soundcloud-liquid-$arch.pkg.tar.zst"
done
for pkg in "$out"/*.pkg.tar.zst; do
  gpg --batch --yes --local-user "$key" --detach-sign "$pkg"
  gpgv --keyring "$PWD/installer/glass/release.gpg" "$pkg.sig" "$pkg"
done
