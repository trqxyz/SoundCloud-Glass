# SoundCloud Glass

Неофициальный настольный клиент на основе [SoundCloud Desktop от zxcloli666](https://github.com/zxcloli666/SoundCloud-Desktop/tree/a411c9b4aeb1231c861d41900f47935f63c0f934). Исходная лицензия [MIT](LICENSE) сохранена.

В разделе **Настройки → Оформление → Liquid Glass** можно выбрать один из двух режимов. Выбор сохраняется при перезапуске и работает с любой выбранной цветовой темой.

### Vinyl Glass

Обложка с вращающейся пластинкой, интерактивная волна, рекомендации и очередь в соседних колонках.

![Vinyl Glass](docs/glass/vinyl.png)

### Cinema Glass

Фоном служит обложка текущего трека без дублирующих мини-обложек. Очередь прокручивается горизонтально под плеером.

![Cinema Glass](docs/glass/cinema.png)

Обе главные страницы показаны на тестовых данных с одной иллюстрацией для всех треков. [Экран входа](docs/glass/login.png) и [настройки](docs/glass/settings.png) сняты при локальном запуске.

### Что важно перед установкой

Предложения STAR удалены, платёжный модуль в обычной сборке отключён. Условия доступа к контенту SoundCloud остаются прежними. Клиент сохраняет совместимый профиль (`com.soundcloud.desktop`), а проверка обновлений переведена на релизы [trqxyz/SoundCloud-Glass](https://github.com/trqxyz/SoundCloud-Glass/releases).

### Автоматические сборки и установка

Релизные пакеты собираются в [GitHub Actions](https://github.com/trqxyz/SoundCloud-Glass/actions/workflows/glass-build.yml) при пуше тегов `glass-v*` / `v*` или вручную через **Run workflow** (с опцией публикации релиза и Flatpak-репозитория). Готовые пакеты и `SHA256SUMS.txt` публикуются в [GitHub Releases](https://github.com/trqxyz/SoundCloud-Glass/releases).

| Система | Архитектура | Форматы |
| --- | --- | --- |
| Linux | x64, ARM64 | DEB, RPM, AppImage, Arch (`.pkg.tar.zst`), Portable `tar.gz` (с `install.sh`) |
| Linux (Flatpak) | x64 | `.flatpak` bundle + Flatpak-репозиторий (`io.github.trqxyz.SoundCloudGlass`) |
| Windows | x64 | Setup EXE, MSI, Portable ZIP, Portable EXE |
| macOS | Apple Silicon, Intel | DMG, `.app.tar.gz` |

#### Установка через Flatpak

```sh
flatpak remote-add --if-not-exists --user soundcloud-glass https://trqxyz.github.io/SoundCloud-Glass/soundcloud-glass.flatpakrepo
flatpak install --user soundcloud-glass io.github.trqxyz.SoundCloudGlass
flatpak run io.github.trqxyz.SoundCloudGlass
```

Либо скачайте `soundcloud-glass.flatpak` со страницы [Releases](https://github.com/trqxyz/SoundCloud-Glass/releases/latest):

```sh
flatpak install --user ./soundcloud-glass.flatpak
```

#### Установка на Arch Linux

```sh
sudo pacman -U ./soundcloud-glass-*.pkg.tar.zst
```

### Локальная сборка

Установите Rust через rustup, Node.js 24 и pnpm 10.28.0. Системные библиотеки для каждой платформы перечислены в [workflow](.github/workflows/glass-build.yml).

```sh
cd ui
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
cd ..
cargo build --locked --release --bin soundcloud-desktop
```

Исполняемый файл появится в `target/release`.
