# SoundCloud Glass

Неофициальный клиент SoundCloud для Linux, Windows и macOS. Управляйте музыкой по форме волны, переключайте треки в мини-плеере и выбирайте между двумя вариантами оформления в **Настройки → Оформление → Liquid Glass**.

[Скачать последнюю версию](https://github.com/trqxyz/SoundCloud-Glass/releases/latest) · [История выпусков](https://github.com/trqxyz/SoundCloud-Glass/releases) · [Состояние сборок](https://github.com/trqxyz/SoundCloud-Glass/actions/workflows/glass-build.yml)

![Главная страница в режиме Vinyl Glass](docs/glass/vinyl.png)

## Установка одной командой

Выберите один способ. Обе команды сами скачивают приложение. Пакеты публикуются проектом на GitHub.

### Arch Linux, CachyOS и EndeavourOS

```sh
curl -fsSL https://raw.githubusercontent.com/trqxyz/SoundCloud-Glass/main/arch.sh | bash
```

[Скрипт установки](arch.sh) определяет архитектуру (x86_64 или aarch64), скачивает пакет из последнего выпуска, проверяет ключ и подпись через `gpgv`, затем вызывает `sudo pacman -U` для проверенного файла. Системная связка ключей и настройки pacman остаются прежними. Нужны curl, gnupg и sudo.

Для проверки без установки добавьте к команде после `bash` аргументы `-s -- --check`. Для запуска откройте **SoundCloud Glass** или выполните `soundcloud-desktop`. Для обновления повторите установку. Для удаления выполните `sudo pacman -R soundcloud-glass`. Пакет может заменить конфликтующий исходный клиент. Проверьте список изменений перед подтверждением.

<details>
<summary>Установка напрямую через pacman для систем с доверенным ключом проекта</summary>

Если администратор уже добавил ключ проекта в доверенные ключи pacman, доступна прямая установка по URL. На чистой системе используйте скрипт выше. Прямой URL не добавляет репозиторий для автоматических обновлений.

```sh
sudo pacman -U "https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-glass-$(uname -m).pkg.tar.zst"
```

</details>

### Flatpak для Linux x86_64

```sh
flatpak install --user --from https://trqxyz.github.io/SoundCloud-Glass/soundcloud-glass.flatpakref
```

Flatpak предложит добавить подписанный репозиторий проекта и установить среду GNOME из Flathub, если она нужна. Если Flathub ещё не подключён, выполните `flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo`, затем повторите установку.

| Действие | Команда |
| --- | --- |
| Запустить | `flatpak run io.github.trqxyz.SoundCloudGlass` |
| Обновить | `flatpak update --user io.github.trqxyz.SoundCloudGlass` |
| Удалить | `flatpak uninstall --user io.github.trqxyz.SoundCloudGlass` |

Отпечаток [ключа Arch и Flatpak](installer/glass/release.gpg) — `3B21 3F0C 640A 02C5 B627 C434 CF55 2A4B 893B E617`.

## Другие варианты установки

| Система | Пакеты последнего выпуска |
| --- | --- |
| Windows x64 | [Установщик](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_x64-setup.exe) · [MSI](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_x64_en-US.msi) · [Portable ZIP](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/SoundCloud-Glass-x64-portable.zip) |
| macOS Apple Silicon | [DMG](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_aarch64.dmg) |
| Linux x64 | [DEB](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_amd64.deb) · [RPM](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop.x86_64.rpm) · [AppImage](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_amd64.AppImage) · [tar.gz](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-glass_linux-x64.tar.gz) |
| Linux ARM64 | [DEB](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_arm64.deb) · [RPM](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop.aarch64.rpm) · [AppImage](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-desktop_aarch64.AppImage) · [tar.gz](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/soundcloud-glass_linux-arm64.tar.gz) |

[Контрольные суммы SHA-256](https://github.com/trqxyz/SoundCloud-Glass/releases/latest/download/SHA256SUMS.txt) доступны для каждого выпуска. Для обновлённых пакетов Arch версии 9.1.1-2 есть [отдельный список SHA-256](https://github.com/trqxyz/SoundCloud-Glass/releases/download/glass-v9.1.1/SHA256SUMS-Arch-9.1.1-2.txt). Системная подпись установщиков Windows и нотарификация macOS не настроены.

## Интерфейс

**Vinyl Glass** показывает вращающуюся пластинку, рекомендации и очередь в соседних колонках. **Cinema Glass** использует обложку трека как фон. Под плеером видны ближайшие треки и переход к полной очереди.

![Cinema Glass](docs/glass/cinema.png)

<details>
<summary>Мини-плеер, прокрутка, библиотека, чаты и моменты</summary>

![Мини-плеер](docs/glass/mini.png)
![Плеер после прокрутки](docs/glass/scroll.png)
![Библиотека](docs/glass/library.png)
![Чаты](docs/glass/chats.png)
![Моменты](docs/glass/moments.png)

</details>

Снимки сделаны на тестовых данных. Клиент сохраняет выбранное оформление. Обычная установка может использовать профиль исходного приложения. Flatpak хранит данные отдельно. Предложения STAR удалены. Условия доступа к музыке определяет SoundCloud.

## Сборка из исходников

Используйте Node.js 24, pnpm 10.28.0 и rustup. Версия Rust закреплена в [rust-toolchain.toml](rust-toolchain.toml). Системные зависимости перечислены в [конфигурации сборки](.github/workflows/glass-build.yml).

```sh
cd ui
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
cd ..
cargo build --locked --release --bin soundcloud-desktop
```

Исполняемый файл появится в `target/release`. Для локальной упаковки на Linux x86_64 используйте `scripts/package-glass-linux.sh target/release/soundcloud-desktop arch` или замените последний аргумент на `flatpak`. Локальному скрипту нужны makepkg с base-devel для Arch или GNOME Platform 51 для Flatpak. Локальные тестовые пакеты не подписываются.

Для выпуска обновите версию в Cargo.toml и Cargo.lock. Отправьте тег вида `glass-v9.1.1`. GitHub Actions собирает пакеты, публикует релиз и обновляет репозиторий Flatpak на GitHub Pages.

Основано на [SoundCloud Desktop от zxcloli666](https://github.com/zxcloli666/SoundCloud-Desktop/tree/a411c9b4aeb1231c861d41900f47935f63c0f934). [Лицензия MIT](LICENSE).
