#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
binary=${1:-target/release/soundcloud-desktop}
mode=${2:-both}
[[ -x $binary && $(uname -m) == x86_64 ]] || { echo 'Expected a Linux x86_64 executable' >&2; exit 1; }
[[ $mode == both || $mode == arch || $mode == flatpak ]] || exit 2
version=$(awk -F'"' '/^version = "/ {print $2;exit}' Cargo.toml)
out="$PWD/target/packages"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out"
install -m755 "$binary" "$work/soundcloud-glass"
cp installer/glass/{PKGBUILD,soundcloud-glass.desktop} LICENSE "$work/"
cp assets/icons/128x128.png "$work/icon.png"
cd "$work"
if [[ $mode != flatpak ]]; then
  sed -i "s/^pkgver=.*/pkgver=$version/; /^sha256sums=/d" PKGBUILD
  makepkg -g > hashes
  cat hashes >> PKGBUILD
  PKGDEST="$out" makepkg -f
  pacman -Qlp "$out/soundcloud-glass-$version-1-x86_64.pkg.tar.zst"
fi
if [[ $mode != arch ]]; then
  id=io.github.trqxyz.SoundCloudGlass
  runtime=org.gnome.Platform
  flatpak build-init app "$id" "$runtime" "$runtime" 51
  install -Dm755 soundcloud-glass app/files/bin/soundcloud-desktop
  install -Dm644 LICENSE "app/files/share/licenses/$id/LICENSE"
  install -Dm644 icon.png "app/files/share/icons/hicolor/128x128/apps/$id.png"
  mkdir -p app/files/share/applications
  sed "s/^Icon=.*/Icon=$id/" soundcloud-glass.desktop > "app/files/share/applications/$id.desktop"
  flatpak build app ldd /app/bin/soundcloud-desktop > libs.log 2>&1 || { cat libs.log; exit 1; }
  if grep 'not found' libs.log; then exit 1; fi
  flatpak build-finish --command=soundcloud-desktop --share=network --share=ipc \
    --socket=wayland --socket=fallback-x11 --socket=pulseaudio --device=dri \
    --talk-name=org.freedesktop.secrets --talk-name=org.kde.StatusNotifierWatcher \
    --own-name='org.mpris.MediaPlayer2.soundcloud_desktop' app
  flatpak build-export repo app stable
  flatpak build-bundle --runtime-repo=https://flathub.org/repo/flathub.flatpakrepo \
    repo "$out/SoundCloud-Glass-x86_64.flatpak" "$id" stable
fi
