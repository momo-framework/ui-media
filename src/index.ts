import type { App, Plugin } from 'vue'
import ImageEditor from './components/ImageEditor.vue'
import ImageField from './components/ImageField.vue'

declare module '@momo-framework/ui' {
  interface PartNames {
    'image-editor': 'root' | 'stage' | 'image' | 'frame' | 'tools' | 'moves' | 'error'
    'image-field': 'root' | 'preview' | 'image' | 'empty' | 'remove' | 'controls' | 'error'
  }
}

export const components = { ImageEditor, ImageField }

export interface MomoMediaOptions {
  prefix?: string
}

export const MomoMedia: Plugin<[MomoMediaOptions?]> = {
  install(app: App, options: MomoMediaOptions = {}) {
    const prefix = options.prefix ?? 'M'
    for (const [name, component] of Object.entries(components)) {
      app.component(`${prefix}${name}`, component)
    }
  },
}

export default MomoMedia

export { ImageEditor, ImageField }
export { areaOf, clampCenter, coverScale, flip, frameIn, imageTransform, MAX_ZOOM, moveBy, outputSize, startFraming, turnBy, turned, zoomTo } from './crop.ts'
export type { Area, Framing, Size, Turn } from './crop.ts'
export { loadImage, renamed, renderCrop } from './render.ts'
export type { RenderOptions } from './render.ts'
