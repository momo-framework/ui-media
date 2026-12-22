import { describe, expect, it } from 'vitest'
import { startFraming, turnBy } from '../../src/crop.ts'
import type { Framing } from '../../src/crop.ts'
import { loadImage, renamed, renderCrop } from '../../src/render.ts'

const SIDE = 40
const RED = [255, 0, 0, 255]
const GREEN = [0, 255, 0, 255]
const BLUE = [0, 0, 255, 255]
const CLEAR = [0, 0, 0, 0]
const WHITE = [255, 255, 255, 255]
const frame = { width: 100, height: 100 }

function canvasOf(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, context: canvas.getContext('2d') as CanvasRenderingContext2D }
}

async function picture(): Promise<HTMLImageElement> {
  const { canvas, context } = canvasOf(SIDE, SIDE)
  const half = SIDE / 2
  for (const [colour, x, y] of [['#f00', 0, 0], ['#0f0', half, 0], ['#00f', 0, half]] as const) {
    context.fillStyle = colour
    context.fillRect(x, y, half, half)
  }
  return loadImage(canvas.toDataURL('image/png'))
}

async function cornersOf(blob: Blob): Promise<number[][]> {
  const bitmap = await createImageBitmap(blob)
  const { context } = canvasOf(bitmap.width, bitmap.height)
  context.drawImage(bitmap, 0, 0)
  const far = bitmap.width - 4
  return [[3, 3], [far, 3], [3, far], [far, far]].map(([x, y]) => [...context.getImageData(x as number, y as number, 1, 1).data])
}

const cut = async (framing: Framing, type = 'image/png') => renderCrop(await picture(), framing, frame, { type, quality: 1, longest: 2048 })

function expectClose(found: number[][], wanted: number[][]) {
  found.flat().forEach((value, at) => expect(Math.abs(value - (wanted.flat()[at] as number))).toBeLessThanOrEqual(6))
}

describe('the pixels of a cut image', () => {
  it('keeps the corners in place, turned and mirrored', async () => {
    const natural = { width: SIDE, height: SIDE }
    const start = startFraming()
    expect(await cornersOf(await cut(start))).toEqual([RED, GREEN, BLUE, CLEAR])
    expect(await cornersOf(await cut(turnBy(start, frame, natural, 1)))).toEqual([BLUE, RED, CLEAR, GREEN])
    expect(await cornersOf(await cut(turnBy(start, frame, natural, -1)))).toEqual([GREEN, CLEAR, RED, BLUE])
    expect(await cornersOf(await cut({ ...start, flipX: true }))).toEqual([GREEN, RED, CLEAR, BLUE])
    expect(await cornersOf(await cut({ ...start, flipY: true }))).toEqual([BLUE, CLEAR, RED, GREEN])
  })

  it('puts white under the clear parts of a JPEG and keeps them clear in WebP', async () => {
    const jpeg = await cut(startFraming(), 'image/jpeg')
    expectClose((await cornersOf(jpeg)).slice(3), [WHITE])
    const webp = await cut(startFraming(), 'image/webp')
    expect((await cornersOf(webp))[3]?.[3]).toBe(0)
    expect([jpeg, webp].map(blob => renamed('logo.png', blob.type))).toEqual(['logo.jpg', 'logo.webp'])
  })

  it('names the file after the format the browser gave when it has no encoder for the asked one', async () => {
    const blob = await cut(startFraming(), 'image/tiff')
    expect(blob.type).toBe('image/png')
    expect(renamed('logo.jpg', blob.type)).toBe('logo.png')
  })
})
