An image in a form: the current picture, a drop zone, the editor and a remove button, with a cut `File` in `change`.

- Use it for avatars, logos and covers. A document or any file that is not cropped is `MFileUpload` of the kit.
- `src` is the stored picture, `null` shows the empty zone. `label` and `hint` describe the zone, `accept` is PNG, JPEG and WebP, `maxBytes` 10 MB.
- `round`, `aspect` and `aspects` set the shape in the editor. `type`, `longest` and `maxPixels` go to the editor.
- `loading` while the upload runs, `removing` while the delete runs, `removable` `false` hides the remove button.

```vue
<MImageField
  :src="clinic.logo"
  :label="t('clinic.logo')"
  :aspect="1"
  :loading="uploading"
  :removing="removing"
  @change="upload"
  @remove="confirmRemove"
/>
```
