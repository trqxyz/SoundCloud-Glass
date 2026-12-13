# SoundCloud Glass

Неофициальный настольный клиент на основе [SoundCloud Desktop от zxcloli666](https://github.com/zxcloli666/SoundCloud-Desktop/tree/a411c9b4aeb1231c861d41900f47935f63c0f934). Исходная лицензия [MIT](LICENSE) сохранена.

В разделе **Настройки → Оформление → Liquid Glass** можно выбрать один из двух режимов. Выбор сохраняется при перезапуске.

### Vinyl Glass

Обложка с вращающейся пластинкой, интерактивная волна, рекомендации и очередь в соседних колонках.

![Vinyl Glass](docs/glass/vinyl.png)

### Cinema Glass

Фоном служит обложка текущего трека. Очередь прокручивается горизонтально под плеером.

![Cinema Glass](docs/glass/cinema.png)

Обе главные страницы показаны на тестовых данных с одной иллюстрацией для всех треков. [Экран входа](docs/glass/login.png) и [настройки](docs/glass/settings.png) сняты при локальном запуске.

### Что важно перед установкой

Предложения STAR удалены, платёжный модуль в обычной сборке отключён. Условия доступа к контенту SoundCloud остаются прежними. Клиент сохраняет идентификаторы исходного приложения, поэтому установка поверх него может заменить файлы или использовать тот же профиль. Автообновление из исходного репозитория отключено.

### Сборки

В [GitHub Actions](https://github.com/trqxyz/SoundCloud-Glass/actions/workflows/glass-build.yml) выберите **Run workflow** для ветки main. Сборка также запускается по тегам вида `glass-v1.0.0`. Готовые пакеты доступны в Artifacts соответствующего запуска. Подпись и нотарификация не настроены.

| Система | Архитектура | Форматы |
| --- | --- | --- |
| Linux | x64, ARM64 | tar.gz, DEB, RPM, AppImage |
| Windows | x64 | Portable EXE, Setup EXE, MSI |
| macOS | Intel, Apple Silicon | .app в tar.gz, DMG |

### Локальная сборка

Установите Rust через rustup, Node.js 24 и pnpm 10.28.0. Системные библиотеки для каждой платформы перечислены в [workflow](.github/workflows/glass-build.yml).

```sh
cd ui
pnpm install --frozen-lockfile
pnpm test
pnpm build
cd ..
cargo build --locked --release --bin soundcloud-desktop
```

Исполняемый файл появится в `target/release`.
