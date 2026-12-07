<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/logo/momo-logo-256.png" height="144px" alt="Momo">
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
  <b>Files of Momo UI, the browser side of momo-media: an image editor (crop, zoom, rotate, flip) and an image field that picks a file, opens the editor and hands back the cut file.</b>
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

It lives apart from the kit: an app without image uploads does not load it.

## Install

```bash
pnpm add @momo-framework/media
```

The package needs `@momo-framework/ui` and Vue 3.5. In Nuxt add its module next to `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/media/nuxt'],
})
```

Without Nuxt:

```ts
import MomoMedia from '@momo-framework/media'
import '@momo-framework/media/styles.css'

app.use(MomoMedia)
```

## Use

```vue
<MImageField
  :src="logoUrl"
  :loading="uploading"
  :removing="removing"
  @change="upload"
  @remove="remove"
/>
```

- `MImageField` shows the current image with a remove icon in its corner (`remove-label`, emits `remove`; ask before removing in the app), takes a file through the kit `MFileUpload` (drop, pick, `accept`, `maxBytes`), says under the zone why a file is refused (and emits `refuse`), opens `MImageEditor` and emits `change` with the cut `File`. `round` gives a circle (avatars), `aspect` a fixed shape, `aspects` the shapes to choose from (`0` keeps the shape of the image).
- `MImageEditor` is open while `file` is set: drag or arrow keys move, the wheel, a pinch, the slider or plus and minus zoom; rotate a quarter, flip, reset. `done` gives a `File`, `cancel` closes.
- The result is `image/webp` by default and keeps transparency; `type` changes it (`image/jpeg` gets a white ground), `longest` (default 2048) caps the longer side, `quality` is 0.92.
- The geometry is plain functions (`frameIn`, `moveBy`, `zoomTo`, `turnBy`, `flip`, `areaOf`) and `renderCrop` draws the area on a canvas, for a custom editor.
- Texts follow the kit locale: Armenian, Russian, English.

The server stores the file through momo-media like any other upload: the field only prepares it.

## Storybook

Every component with its variants is in the [Storybook](https://momo-framework.github.io/ui-media/). The [Storybook of the kit](https://momo-framework.github.io/ui/) shows it in the sidebar too.

## Skill for AI agents

The package ships the skill `momo-media` in `dist/skills/momo-media`. The installer of the kit copies it into `.claude/skills` with the skill of the kit:

```bash
pnpm exec momo-ui-skills
```

The notes of `ImageField` and `ImageEditor` sit next to them in `src/components`, the build adds the API from the code. The rules are in [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Development

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` runs the unit tests and every story in Chromium with an accessibility check, and fails below 100% coverage.

## License

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
