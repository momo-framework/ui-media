<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/media
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-media/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-media/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Файлы Momo UI, браузерная сторона momo-media: редактор изображения (обрезка, масштаб, поворот, отражение) и поле изображения, которое берёт файл, открывает редактор и отдаёт обрезанный файл.</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

Пакет живёт отдельно от кита: приложение без загрузки изображений его не грузит.

## Установка

```bash
pnpm add @momo-framework/media
```

Пакету нужны `@momo-framework/ui` и Vue 3.5. В Nuxt его модуль ставится рядом с `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/media/nuxt'],
})
```

Без Nuxt:

```ts
import MomoMedia from '@momo-framework/media'
import '@momo-framework/media/styles.css'

app.use(MomoMedia)
```

## Использование

```vue
<MImageField
  :src="logoUrl"
  :loading="uploading"
  :removing="removing"
  @change="upload"
  @remove="remove"
/>
```

- `MImageField` показывает текущее изображение с иконкой удаления в углу (`remove-label`, событие `remove`; спросите перед удалением в приложении), берёт файл через `MFileUpload` кита (перетаскивание, выбор, `accept`, `maxBytes`), пишет под зоной, почему файл отклонён (и шлёт `refuse`), открывает `MImageEditor` и шлёт `change` с обрезанным `File`. `round` даёт круг (аватары), `aspect` фиксированную форму, `aspects` формы на выбор (`0` сохраняет форму изображения).
- `MImageEditor` открыт, пока задан `file`: перетаскивание или стрелки двигают, колесо, щипок, ползунок или плюс и минус масштабируют; поворот на четверть, отражение, сброс. `done` отдаёт `File`, `cancel` закрывает.
- Результат по умолчанию `image/webp` и сохраняет прозрачность; `type` меняет формат (`image/jpeg` получает белый фон), `longest` (по умолчанию 2048) ограничивает длинную сторону, `quality` равно 0.92.
- Геометрия собрана из обычных функций (`frameIn`, `moveBy`, `zoomTo`, `turnBy`, `flip`, `areaOf`), а `renderCrop` рисует область на canvas, для своего редактора.
- Тексты следуют языку кита: армянский, русский, английский.

Сервер хранит файл через momo-media, как любую другую загрузку: поле только готовит его.

## Storybook

Каждый компонент со всеми вариантами есть в [Storybook](https://momo-framework.github.io/ui-media/). [Storybook кита](https://momo-framework.github.io/ui/) тоже показывает его в боковой панели.

## Скилл для ИИ-агентов

Пакет поставляет скилл `momo-media` в `dist/skills/momo-media`. Установщик кита копирует его в `.claude/skills` вместе со скиллом кита:

```bash
pnpm exec momo-ui-skills
```

Заметки `ImageField` и `ImageEditor` лежат рядом с ними в `src/components`, сборка добавляет API из кода. Правила в [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Разработка

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` запускает unit-тесты и каждую историю в Chromium с проверкой доступности и падает, если покрытие ниже 100%.

## Лицензия

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
