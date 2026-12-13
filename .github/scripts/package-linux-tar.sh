#!/usr/bin/env bash
set -euo pipefail

# Build a portable Linux tar.gz bundle with binary, desktop entry, icons, and install/uninstall scripts.
# Usage: package-linux-tar.sh <binary> <version> <arch_label: linux-x64|linux-arm64> <out_dir>

bin="$1"
ver="${2#v}"
label="$3"
out_dir="$4"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

dir="$work/SoundCloud-Glass-${ver}-${label}"
mkdir -p "$dir/icons"

install -Dm755 "$bin" "$dir/soundcloud-desktop"
install -Dm644 LICENSE "$dir/LICENSE"
install -Dm644 assets/icons/32x32.png "$dir/icons/32x32.png"
install -Dm644 assets/icons/64x64.png "$dir/icons/64x64.png"
install -Dm644 assets/icons/128x128.png "$dir/icons/128x128.png"
install -Dm644 assets/icons/128x128@2x.png "$dir/icons/256x256.png"

cat > "$dir/soundcloud-desktop.desktop" <<'DESKTOP'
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

cat > "$dir/install.sh" <<'INSTALL'
#!/usr/bin/env bash
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
prefix="${PREFIX:-$HOME/.local}"
install -Dm755 "$src/soundcloud-desktop" "$prefix/bin/soundcloud-desktop"
install -Dm644 "$src/soundcloud-desktop.desktop" "$prefix/share/applications/soundcloud-desktop.desktop"
sed -i "s|^Exec=soundcloud-desktop|Exec=$prefix/bin/soundcloud-desktop|g" "$prefix/share/applications/soundcloud-desktop.desktop"
for sz in 32 64 128 256; do
  install -Dm644 "$src/icons/${sz}x${sz}.png" "$prefix/share/icons/hicolor/${sz}x${sz}/apps/soundcloud-desktop.png"
done
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$prefix/share/applications" || true
command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -f "$prefix/share/icons/hicolor" || true
echo "Installed SoundCloud Glass to $prefix/bin/soundcloud-desktop"
INSTALL
chmod +x "$dir/install.sh"

cat > "$dir/uninstall.sh" <<'UNINSTALL'
#!/usr/bin/env bash
set -euo pipefail
prefix="${PREFIX:-$HOME/.local}"
rm -f "$prefix/bin/soundcloud-desktop" "$prefix/share/applications/soundcloud-desktop.desktop"
for sz in 32 64 128 256; do
  rm -f "$prefix/share/icons/hicolor/${sz}x${sz}/apps/soundcloud-desktop.png"
done
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$prefix/share/applications" || true
echo "Removed SoundCloud Glass from $prefix"
UNINSTALL
chmod +x "$dir/uninstall.sh"

mkdir -p "$out_dir"
out_file="$out_dir/soundcloud-glass_${label}.tar.gz"
tar -C "$work" -czf "$out_file" "$(basename "$dir")"
echo "tar=$out_file"
