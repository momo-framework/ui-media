export interface Sample {
  width: number
  height: number
  from: string
  to: string
  text: string
}

export const landscape: Sample = { width: 1600, height: 1000, from: '#0b3d91', to: '#38bdf8', text: 'Smile clinic' }

export const portrait: Sample = { width: 900, height: 1300, from: '#14532d', to: '#a3e635', text: 'Anna' }

export const logo: Sample = { width: 800, height: 800, from: '#7c2d12', to: '#fbbf24', text: 'S' }

function paint({ width, height, from, to, text }: Sample): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d') as CanvasRenderingContext2D
  const gradient = context.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, from)
  gradient.addColorStop(1, to)
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  context.fillStyle = 'rgba(255, 255, 255, 0.9)'
  context.beginPath()
  context.arc(width / 2, height / 2, Math.min(width, height) / 4, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = from
  context.font = `700 ${Math.min(width, height) / 8}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, width / 2, height / 2)
  return canvas
}

export function sampleUrl(sample: Sample): string {
  return paint(sample).toDataURL('image/png')
}

export function sampleFile(sample: Sample, name = 'photo.png'): Promise<File> {
  return new Promise((resolve) => {
    paint(sample).toBlob(blob => resolve(new File([blob as Blob], name, { type: 'image/png' })), 'image/png')
  })
}
