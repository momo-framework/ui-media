# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.3.1] - 2026-12-27

### Fixed

- `ImageField` keeps the preview and the zone in one row on a phone. The zone went under the preview and took half of the screen.

## [0.3.0] - 2026-12-22

### Added

- Four buttons in `ImageEditor` move the frame without a drag or a keyboard.
- `maxPixels` of `ImageEditor` and `ImageField`, 50 million by default: a larger image is refused with a message before it is drawn.
- A test in Chromium compares the pixels of the corners after a turn, a mirror and a change of format.

### Changed

- The Nuxt module needs `@momo-framework/nuxt` 0.12 and shares its base with the other packages of the kit. `@nuxt/kit` is no longer installed with the package, so an app on plain Vue gets no Nuxt.
- Works with `@momo-framework/ui` 0.21 and 0.22.
- The limit in "The file is larger than" is written in the language of the kit: `2,5 МБ`, `2.5 MB`.
- A cut image has at most 16,777,216 pixels, the most Safari on a phone can draw.
- The package no longer holds source maps, so the archive is 33 KB instead of 47 KB. The sources are in the repository under the tag of the release.

### Fixed

- `styles: false` of the Nuxt module leaves out the CSS of the package, and `styles: true` keeps it with `unstyled: true` of the kit. The option used to do nothing.
- A cut that finishes after its file was replaced no longer sends `done` with the old image and no longer unlocks the dialog of the new one.
- A cut that fails shows a message and keeps the frame and the zoom. It used to end in an unhandled error.

## [0.2.1] - 2026-12-08

### Changed

- Works with `@momo-framework/ui` 0.20: the peer range takes `^0.20.0` too.
- The logo in the READMEs is the mark of Momo again, `png/mark/momo-mark-480.png` from `momo-framework/design-assets`.

### Fixed

- Storybook opens the stories on the colours of the preset again: Primary and Surface start on `default` and switch the colours of the components. `noir` and `neutral` stay in the sidebar, the toolbar and the docs pages of Storybook.

## [0.2.0] - 2026-12-07

### Added

- The skill `momo-media` for AI agents in `dist/skills/momo-media`, installed by `momo-ui-skills` of the kit. The note of each component sits next to it in `src/components/<Name>.md`, the build adds the API from the code.

### Changed

- Storybook opens on neutral greys and a black primary colour, shows the drawn logo of Momo, and the Language switch translates Storybook itself into Russian.
- Works with `@momo-framework/ui` 0.19.

## [0.1.4] - 2026-12-07

### Added

- Storybook with every component and its variants at https://momo-framework.github.io/ui-media/, also shown in the Storybook of the kit. `pnpm test` runs each story in Chromium with an accessibility check.
`README.ru.md` and `README.hy.md`.

### Changed

- Works with `@momo-framework/ui` 0.18.

### Fixed

- A tall image stretched the preview of `ImageField` out of its 8rem square, and with `round` it turned into an oval.

## [0.1.3] - 2026-12-06

### Changed

- Works with `@momo-framework/ui` 0.17.
- `SECURITY.md`: how to report a vulnerability privately on GitHub.

## [0.1.2] - 2026-12-06

### Changed

- `MImageField`: the remove icon of a round preview is a round badge on the circle's lower edge, on the surface colour with a ring and a shadow, like an avatar badge; a square preview keeps the icon in its upper corner.

## [0.1.1] - 2026-12-06

### Fixed

- `MImageField`: the remove icon of a round preview is no longer cut by the circle; the preview does not clip, the image takes the preview's corners.

## [0.1.0] - 2026-12-06

### Added

- `MImageEditor`: crop with a fixed or chosen shape or a circle, drag, wheel, pinch and keyboard, zoom slider, quarter turns, flips, reset; the result is a `File` (webp by default, transparency kept, longer side capped).
- `MImageField`: preview with a remove icon in its corner, pick through the kit `MFileUpload`, edit; says itself why a file is refused.
- Geometry functions and `renderCrop` for a custom editor; texts in Armenian, Russian and English.
- Nuxt module `@momo-framework/media/nuxt` that follows the kit prefix and `unstyled`.
