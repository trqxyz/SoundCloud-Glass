#!/usr/bin/env bash
set -euo pipefail

# Build an Arch Linux .pkg.tar.zst package without requiring makepkg on Ubuntu runners.
# Usage: package-arch.sh <binary> <version> <arch: x86_64|aarch64> <out_dir> [tag]

bin="$1"
ver="${2#v}"
arch="$3"
out_dir="$4"
tag="${5:-}"

pkgver="${ver//-/.}"
pkgrel=1
pkgname="soundcloud-glass"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

root="$work/pkg"
mkdir -p \
  "$root/usr/bin" \
  "$root/usr/share/applications" \
  "$root/usr/share/metainfo" \
  "$root/usr/share/licenses/$pkgname" \
  "$root/usr/share/icons/hicolor/32x32/apps" \
  "$root/usr/share/icons/hicolor/64x64/apps" \
  "$root/usr/share/icons/hicolor/128x128/apps" \
  "$root/usr/share/icons/hicolor/256x256/apps"

install -Dm755 "$bin" "$root/usr/bin/soundcloud-desktop"
install -Dm644 LICENSE "$root/usr/share/licenses/$pkgname/LICENSE"
install -Dm644 assets/icons/32x32.png "$root/usr/share/icons/hicolor/32x32/apps/soundcloud-desktop.png"
install -Dm644 assets/icons/64x64.png "$root/usr/share/icons/hicolor/64x64/apps/soundcloud-desktop.png"
install -Dm644 assets/icons/128x128.png "$root/usr/share/icons/hicolor/128x128/apps/soundcloud-desktop.png"
install -Dm644 assets/icons/128x128@2x.png "$root/usr/share/icons/hicolor/256x256/apps/soundcloud-desktop.png"

cat > "$root/usr/share/applications/soundcloud-desktop.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Version=1.0
Name=SoundCloud Glass
Comment=Native SoundCloud desktop client with Vinyl and Cinema Liquid Glass modes
Comment[ru]=Нативный клиент SoundCloud с режимами Vinyl и Cinema Glass
Exec=soundcloud-desktop %u
Icon=soundcloud-desktop
Terminal=false
Categories=AudioVideo;Audio;Music;Player;
MimeType=x-scheme-handler/sc;
Keywords=soundcloud;music;audio;player;glass;
StartupWMClass=com.soundcloud.desktop
Actions=safe-render;

[Desktop Action safe-render]
Name=Safe render mode
Name[ru]=Безопасный режим отрисовки
Exec=soundcloud-desktop --safe-render
DESKTOP

if [ -x target/release/scd-package ]; then
  if [ -n "$tag" ]; then
    target/release/scd-package metainfo --version "$ver" --tag "$tag" --out "$root/usr/share/metainfo/com.soundcloud.desktop.metainfo.xml"
  else
    target/release/scd-package metainfo --version "$ver" --out "$root/usr/share/metainfo/com.soundcloud.desktop.metainfo.xml"
  fi
else
  install -Dm644 installer/linux/com.soundcloud.desktop.metainfo.xml "$root/usr/share/metainfo/com.soundcloud.desktop.metainfo.xml"
fi

installed_size="$(du -sb "$root" | cut -f1)"
builddate="$(date -u +%s)"

cat > "$root/.PKGINFO" <<PKGINFO
pkgname = $pkgname
pkgbase = $pkgname
pkgver = $pkgver-$pkgrel
pkgdesc = Native SoundCloud desktop client with Vinyl and Cinema Liquid Glass modes
url = https://github.com/trqxyz/SoundCloud-Glass
builddate = $builddate
packager = trqxyz
size = $installed_size
arch = $arch
license = MIT
provides = soundcloud-desktop
conflicts = soundcloud-desktop
conflicts = soundcloud-bin
depend = alsa-lib
depend = libdbus
depend = xdg-utils
depend = gtk3
depend = webkit2gtk-4.1
PKGINFO

mkdir -p "$out_dir"
out_file="$out_dir/${pkgname}-${pkgver}-${pkgrel}-${arch}.pkg.tar.zst"
tar --numeric-owner --owner=0 --group=0 -C "$root" -cf - .PKGINFO usr | zstd -q -T0 -19 -o "$out_file"
# Keep one filename per architecture for pacman -U and releases/latest.
cp "$out_file" "$out_dir/soundcloud-liquid-$arch.pkg.tar.zst"
echo "arch=$out_file"
