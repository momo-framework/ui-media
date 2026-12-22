A crop dialog for one image: move, zoom, rotate a quarter, flip and reset, then `done` with a `File`.

- `MImageField` opens it by itself. Use it alone only when the image comes from somewhere else, such as a paste or a camera.
- It is open while `file` is set: put the file in to open, set `null` in `done` and `cancel` to close.
- Drag or the arrow keys move the image, the wheel, a pinch, the slider or plus and minus zoom up to 5 times.
- Four buttons move the frame by a tenth, for a person who cannot drag.
- An image over `maxPixels` (50 million by default) is refused before it is drawn. A cut that fails keeps the frame and the zoom and says so; Apply tries again.
- `round` draws a round frame; the file is a square with its corners, round it with CSS where it is shown.
- `type` is `image/webp`, `quality` 0.92, `longest` 2048 px, `aspects` 0, 1, 4:3 and 16:9.

```vue
<MImageEditor :file="picked" :aspect="16 / 9" @done="save" @cancel="picked = null" />
```
