import { afterEach, describe, expect, it, vi } from 'vitest'
import { startFraming } from '../src/crop.ts'
import { loadImage, renamed, renderCrop } from '../src/render.ts'

function fakeCanvas(context: unknown, blob: Blob | null = new Blob(['x'], { type: 'image/webp' })) {
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => context), toBlob: vi.fn((done: (value: Blob | null) => void) => done(blob)) }
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => (tag === 'canvas' ? canvas : create(tag))) as typeof document.createElement)
  return canvas
}

function fakeContext() {
  return { fillStyle: '', imageSmoothingQuality: '', fillRect: vi.fn(), scale: vi.fn(), translate: vi.fn(), rotate: vi.fn(), drawImage: vi.fn() }
}

const picture = { naturalWidth: 400, naturalHeight: 200 } as HTMLImageElement
const frame = { width: 100, height: 100 }

describe('render', () => {
  afterEach(() => vi.restoreAllMocks())

  it('names the result after the source with the new extension', () => {
    expect(renamed('logo.final.PNG', 'image/webp')).toBe('logo.final.webp')
    expect(renamed('photo', 'image/jpeg')).toBe('photo.jpg')
    expect(renamed('.png', 'image')).toBe('image.png')
  })

  it('loads an image or fails', async () => {
    class Loads {
      decoding = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(value: string) {
        queueMicrotask(() => (value === 'good' ? this.onload?.() : this.onerror?.()))
      }
    }
    vi.stubGlobal('Image', Loads)
    await expect(loadImage('good')).resolves.toBeInstanceOf(Loads)
    await expect(loadImage('bad')).rejects.toThrow('image')
    vi.unstubAllGlobals()
  })

  it('draws the framed area turned and flipped, keeping transparency', async () => {
    const context = fakeContext()
    const canvas = fakeCanvas(context)
    const framing = { ...startFraming(), turn: 90 as const, flipX: true }
    const blob = await renderCrop(picture, framing, frame, { type: 'image/webp', quality: 0.9, longest: 100 })
    expect(blob.type).toBe('image/webp')
    expect([canvas.width, canvas.height]).toEqual([100, 100])
    expect(context.fillRect).not.toHaveBeenCalled()
    expect(context.scale).toHaveBeenNthCalledWith(1, 0.5, 0.5)
    expect(context.translate).toHaveBeenCalledWith(100, 100)
    expect(context.rotate).toHaveBeenCalledWith(Math.PI / 2)
    expect(context.scale).toHaveBeenNthCalledWith(2, -1, 1)
    expect(context.drawImage).toHaveBeenCalledWith(picture, -200, -100)
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/webp', 0.9)
  })

  it('puts a white ground under a format without alpha', async () => {
    const context = fakeContext()
    fakeCanvas(context)
    await renderCrop(picture, { ...startFraming(), flipY: true }, frame, { type: 'image/jpeg', quality: 0.9, longest: 2048 })
    expect(context.fillStyle).toBe('#ffffff')
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 200, 200)
    expect(context.scale).toHaveBeenNthCalledWith(2, 1, -1)
  })

  it('fails without a canvas or a blob', async () => {
    fakeCanvas(null)
    await expect(renderCrop(picture, startFraming(), frame, { type: 'image/png', quality: 1, longest: 10 })).rejects.toThrow('canvas')
    vi.restoreAllMocks()
    fakeCanvas(fakeContext(), null)
    await expect(renderCrop(picture, startFraming(), frame, { type: 'image/png', quality: 1, longest: 10 })).rejects.toThrow('blob')
  })
})
