---
name: momo-media
description: Images of Momo UI, package @momo-framework/media (MImageField, MImageEditor, renderCrop). Use when a form uploads an avatar, a logo, a cover or any picture that needs cropping, zoom, rotation or a fixed shape, in a project where @momo-framework/media is installed, instead of a plain file input or another cropper.
---

# @momo-framework/media

An image field and an image editor that prepare a file in the browser: the person crops, zooms, rotates and flips, the app gets a ready `File`. The server stores it like any other upload.

## Rules

1. **An image in a form is `MImageField`.** It shows the current picture, takes a file by drop or pick, opens the editor and emits `change` with the cut file. Do not chain `MFileUpload` and `MImageEditor` by hand.
2. **Upload in `change`**, show the request with `loading`. Removing goes through `remove` and `removing`; ask before removing in the app.
3. **Say why a file is refused.** The field does it under the zone and emits `refuse` with `size`, `type` or `count`, so a toast is not needed.
4. **The shape is a prop**: `round` for avatars, `aspect` for a fixed shape, `aspects` for a choice, `0` keeps the shape of the image.
5. **The output** is `image/webp` with transparency by default, the longer side at most 2048 px. `type` changes the format, `image/jpeg` gets a white ground.
6. **Texts follow the language of the kit**: English, Russian, Armenian.

## Setup

```ts
import MomoMedia from '@momo-framework/media'
import '@momo-framework/media/styles.css'

app.use(MomoMedia)
```

In Nuxt add `@momo-framework/media/nuxt` to `modules` next to `@momo-framework/nuxt`.

## Components

{{components}}

## Functions

The geometry of the editor is plain functions, for an editor of your own.

{{functions}}
