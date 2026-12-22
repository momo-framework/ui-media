export interface Size {
  width: number
  height: number
}

export interface Area extends Size {
  x: number
  y: number
}

export type Turn = 0 | 90 | 180 | 270

export interface Framing {
  turn: Turn
  flipX: boolean
  flipY: boolean
  zoom: number
  centerX: number
  centerY: number
}

export const MAX_ZOOM = 5
export const FRAME_MARGIN = 24
export const LARGEST_CANVAS = 16_777_216

export function startFraming(): Framing {
  return { turn: 0, flipX: false, flipY: false, zoom: 1, centerX: 0.5, centerY: 0.5 }
}

export function turned(image: Size, turn: Turn): Size {
  return turn % 180 === 0 ? { width: image.width, height: image.height } : { width: image.height, height: image.width }
}

export function frameIn(stage: Size, aspect: number): Size {
  const room = { width: Math.max(1, stage.width - FRAME_MARGIN * 2), height: Math.max(1, stage.height - FRAME_MARGIN * 2) }
  return room.width / room.height > aspect
    ? { width: room.height * aspect, height: room.height }
    : { width: room.width, height: room.width / aspect }
}

export function coverScale(frame: Size, image: Size): number {
  return Math.max(frame.width / image.width, frame.height / image.height)
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(1, zoom))
}

export function clampCenter(framing: Framing, frame: Size, image: Size): Framing {
  const shown = turned(image, framing.turn)
  const scale = coverScale(frame, shown) * framing.zoom
  const halfX = frame.width / scale / shown.width / 2
  const halfY = frame.height / scale / shown.height / 2
  return {
    ...framing,
    centerX: Math.min(1 - halfX, Math.max(halfX, framing.centerX)),
    centerY: Math.min(1 - halfY, Math.max(halfY, framing.centerY)),
  }
}

export function areaOf(framing: Framing, frame: Size, image: Size): Area {
  const shown = turned(image, framing.turn)
  const scale = coverScale(frame, shown) * framing.zoom
  const width = frame.width / scale
  const height = frame.height / scale
  return { x: framing.centerX * shown.width - width / 2, y: framing.centerY * shown.height - height / 2, width, height }
}

export function outputSize(area: Size, longest: number): Size {
  const ratio = Math.min(1, longest / Math.max(area.width, area.height), Math.sqrt(LARGEST_CANVAS / (area.width * area.height)))
  return { width: Math.max(1, Math.round(area.width * ratio)), height: Math.max(1, Math.round(area.height * ratio)) }
}

export function imageTransform(framing: Framing, frame: Size, stage: Size, image: Size): string {
  const shown = turned(image, framing.turn)
  const scale = coverScale(frame, shown) * framing.zoom
  const x = stage.width / 2 + (0.5 - framing.centerX) * shown.width * scale - image.width / 2
  const y = stage.height / 2 + (0.5 - framing.centerY) * shown.height * scale - image.height / 2
  return `translate(${x}px, ${y}px) rotate(${framing.turn}deg) scale(${scale * (framing.flipX ? -1 : 1)}, ${scale * (framing.flipY ? -1 : 1)})`
}

export function moveBy(framing: Framing, frame: Size, image: Size, dx: number, dy: number): Framing {
  const shown = turned(image, framing.turn)
  const scale = coverScale(frame, shown) * framing.zoom
  return clampCenter({ ...framing, centerX: framing.centerX - dx / scale / shown.width, centerY: framing.centerY - dy / scale / shown.height }, frame, image)
}

export function zoomTo(framing: Framing, frame: Size, image: Size, zoom: number): Framing {
  return clampCenter({ ...framing, zoom: clampZoom(zoom) }, frame, image)
}

export function turnBy(framing: Framing, frame: Size, image: Size, quarter: 1 | -1): Framing {
  const turn = ((framing.turn + quarter * 90 + 360) % 360) as Turn
  const centerX = quarter === 1 ? 1 - framing.centerY : framing.centerY
  const centerY = quarter === 1 ? framing.centerX : 1 - framing.centerX
  return clampCenter({ ...framing, turn, centerX, centerY }, frame, image)
}

export function flip(framing: Framing, axis: 'x' | 'y'): Framing {
  const local = (axis === 'x') === (framing.turn % 180 === 0) ? 'flipX' : 'flipY'
  const center = axis === 'x' ? { centerX: 1 - framing.centerX } : { centerY: 1 - framing.centerY }
  return { ...framing, [local]: !framing[local], ...center }
}
