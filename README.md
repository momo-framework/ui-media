# @anidzen/momo-media

Files of Momo UI, the browser side of momo-media: an image editor (crop, zoom, rotate, flip) and an image field that picks a file, opens the editor and hands back the cut file. It lives apart from the kit: an app without image uploads does not load it.

## Install

```bash
pnpm add @anidzen/momo-media
```

The package needs `@anidzen/momo-ui` and Vue 3.5. In Nuxt add its module next to `@anidzen/momo-nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@anidzen/momo-nuxt', '@anidzen/momo-media/nuxt'],
})
```

Without Nuxt:

```ts
import MomoMedia from '@anidzen/momo-media'
import '@anidzen/momo-media/styles.css'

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
