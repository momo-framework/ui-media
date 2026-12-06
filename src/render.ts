import { areaOf, outputSize, turned } from './crop.ts'
import type { Framing, Size } from './crop.ts'

export interface RenderOptions {
  type: string
  quality: number
  longest: number
}

export const KEEPS_ALPHA = new Set(['image/png', 'image/webp', 'image/avif'])

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('image'))
    image.src = src
  })
}

export function renamed(name: string, type: string): string {
  const extension = type.split('/')[1] ?? 'png'
  const stem = name.replace(/\.[^./\\]+$/, '') || 'image'
  return `${stem}.${extension === 'jpeg' ? 'jpg' : extension}`
}

export function renderCrop(image: HTMLImageElement, framing: Framing, frame: Size, options: RenderOptions): Promise<Blob> {
  const natural = { width: image.naturalWidth, height: image.naturalHeight }
  const area = areaOf(framing, frame, natural)
  const out = outputSize(area, options.longest)
  const canvas = document.createElement('canvas')
  canvas.width = out.width
  canvas.height = out.height
  const context = canvas.getContext('2d')
  if (!context) {
    return Promise.reject(new Error('canvas'))
  }
  if (!KEEPS_ALPHA.has(options.type)) {
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, out.width, out.height)
  }
  const shown = turned(natural, framing.turn)
  context.imageSmoothingQuality = 'high'
  context.scale(out.width / area.width, out.height / area.height)
  context.translate(-area.x + shown.width / 2, -area.y + shown.height / 2)
  context.rotate((framing.turn * Math.PI) / 180)
  context.scale(framing.flipX ? -1 : 1, framing.flipY ? -1 : 1)
  context.drawImage(image, -natural.width / 2, -natural.height / 2)
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('blob'))), options.type, options.quality)
  })
}
