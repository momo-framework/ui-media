import { describe, expect, it } from 'vitest'
import { areaOf, clampCenter, clampZoom, coverScale, flip, FRAME_MARGIN, frameIn, imageTransform, MAX_ZOOM, moveBy, outputSize, startFraming, turnBy, turned, zoomTo } from '../src/crop.ts'

const image = { width: 400, height: 200 }
const frame = { width: 100, height: 100 }

describe('crop geometry', () => {
  it('swaps the sides of a turned image', () => {
    expect(turned(image, 0)).toEqual(image)
    expect(turned(image, 90)).toEqual({ width: 200, height: 400 })
    expect(turned(image, 180)).toEqual(image)
  })

  it('fits the frame into the stage with a margin', () => {
    const stage = { width: 600 + FRAME_MARGIN * 2, height: 300 + FRAME_MARGIN * 2 }
    expect(frameIn(stage, 1)).toEqual({ width: 300, height: 300 })
    expect(frameIn(stage, 4)).toEqual({ width: 600, height: 150 })
    expect(frameIn({ width: 0, height: 0 }, 1)).toEqual({ width: 1, height: 1 })
  })

  it('covers the frame and keeps zoom in bounds', () => {
    expect(coverScale(frame, image)).toBe(0.5)
    expect(clampZoom(0.2)).toBe(1)
    expect(clampZoom(MAX_ZOOM + 3)).toBe(MAX_ZOOM)
    expect(clampZoom(2)).toBe(2)
  })

  it('cuts the middle of the image at the start', () => {
    expect(areaOf(startFraming(), frame, image)).toEqual({ x: 100, y: 0, width: 200, height: 200 })
  })

  it('moves within the image and no further', () => {
    const left = moveBy(startFraming(), frame, image, 1000, 0)
    expect(areaOf(left, frame, image).x).toBe(0)
    const right = moveBy(startFraming(), frame, image, -20, 0)
    expect(areaOf(right, frame, image).x).toBe(140)
    expect(moveBy(startFraming(), frame, image, 0, 50).centerY).toBe(0.5)
  })

  it('zooms around the centre and clamps the centre again', () => {
    const near = zoomTo(startFraming(), frame, image, 2)
    expect(areaOf(near, frame, image)).toEqual({ x: 150, y: 50, width: 100, height: 100 })
    const corner = clampCenter({ ...near, centerX: 0, centerY: 1 }, frame, image)
    expect(areaOf(corner, frame, image)).toEqual({ x: 0, y: 100, width: 100, height: 100 })
  })

  it('turns a quarter both ways and keeps the spot under the frame', () => {
    const moved = { ...zoomTo(startFraming(), frame, image, 4), centerX: 0.25, centerY: 0.25 }
    const right = turnBy(moved, frame, image, 1)
    expect(right).toMatchObject({ turn: 90, centerX: 0.75, centerY: 0.25 })
    const back = turnBy(right, frame, image, -1)
    expect(back).toMatchObject({ turn: 0, centerX: 0.25, centerY: 0.25 })
    expect(turnBy(startFraming(), frame, image, -1).turn).toBe(270)
  })

  it('flips along the screen axis whatever the turn', () => {
    const moved = { ...startFraming(), centerX: 0.3, centerY: 0.4 }
    expect(flip(moved, 'x')).toMatchObject({ flipX: true, flipY: false, centerX: 0.7, centerY: 0.4 })
    expect(flip(moved, 'y')).toMatchObject({ flipX: false, flipY: true, centerX: 0.3, centerY: 0.6 })
    const sideways = { ...moved, turn: 90 as const }
    expect(flip(sideways, 'x')).toMatchObject({ flipX: false, flipY: true })
    expect(flip(sideways, 'y')).toMatchObject({ flipX: true, flipY: false })
  })

  it('caps the longer side of the result', () => {
    expect(outputSize({ width: 4000, height: 1000 }, 2000)).toEqual({ width: 2000, height: 500 })
    expect(outputSize({ width: 300, height: 100 }, 2000)).toEqual({ width: 300, height: 100 })
    const capped = outputSize({ width: 20_000, height: 20_000 }, 50_000)
    expect(capped).toEqual({ width: 4096, height: 4096 })
    expect(outputSize({ width: 0.2, height: 0.1 }, 2000)).toEqual({ width: 1, height: 1 })
  })

  it('places the image on the stage as the frame sees it', () => {
    const stage = { width: 300, height: 300 }
    expect(imageTransform(startFraming(), frame, stage, image)).toBe('translate(-50px, 50px) rotate(0deg) scale(0.5, 0.5)')
    const mirrored = { ...startFraming(), turn: 90 as const, flipX: true, flipY: true }
    expect(imageTransform(mirrored, frame, stage, image)).toBe('translate(-50px, 50px) rotate(90deg) scale(-0.5, -0.5)')
  })
})
