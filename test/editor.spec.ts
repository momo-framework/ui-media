import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Dialog, SegmentedControl, Slider } from '@momo-framework/ui'
import { ImageEditor } from '../src/index.ts'

const pending: { src: string, done: (ok: boolean) => void }[] = []
let observed: ((entries: { target: Element }[]) => void) | null = null
let toBlob: (done: (blob: Blob | null) => void) => void

class FakeImage {
  naturalWidth = 400
  naturalHeight = 200
  decoding = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  set src(value: string) {
    pending.push({ src: value, done: ok => (ok ? this.onload?.() : this.onerror?.()) })
  }
}

class FakeObserver {
  constructor(callback: (entries: { target: Element }[]) => void) {
    observed = callback
  }

  observe() {}
  unobserve() {}
  disconnect() {}
}

const context = { fillStyle: '', imageSmoothingQuality: '', fillRect: vi.fn(), scale: vi.fn(), translate: vi.fn(), rotate: vi.fn(), drawImage: vi.fn() }

beforeEach(() => {
  let next = 0
  pending.length = 0
  toBlob = done => done(new Blob(['x'], { type: 'image/webp' }))
  vi.stubGlobal('Image', FakeImage)
  vi.stubGlobal('ResizeObserver', FakeObserver)
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => `blob:${++next}`), revokeObjectURL: vi.fn() }))
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 448 })
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 248 })
  HTMLElement.prototype.setPointerCapture = vi.fn()
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string, options?: ElementCreationOptions) => (tag === 'canvas'
    ? { width: 0, height: 0, getContext: () => context, toBlob: (done: (blob: Blob | null) => void) => toBlob(done) }
    : create(tag, options))) as typeof document.createElement)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const file = (name = 'logo.png') => new File(['x'], name, { type: 'image/png' })

async function open(props: Record<string, unknown> = {}) {
  const wrapper = mount(ImageEditor, { props: { file: file(), ...props }, attachTo: document.body })
  await flushPromises()
  pending.at(-1)?.done(true)
  await flushPromises()
  return wrapper
}

const stage = () => document.querySelector<HTMLElement>('[data-scope="image-editor"][data-part="stage"]')!
const picture = () => document.querySelector<HTMLImageElement>('[data-scope="image-editor"][data-part="image"]')
const frame = () => document.querySelector<HTMLElement>('[data-scope="image-editor"][data-part="frame"]')!
const button = (label: string) => document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
const pointer = (type: string, id: number, x: number, y: number) => stage().dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true }))

describe('ImageEditor', () => {
  it('stays closed without a file', () => {
    const wrapper = mount(ImageEditor, { props: { file: null } })
    expect(wrapper.findComponent(Dialog).props('open')).toBe(false)
    wrapper.unmount()
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
  })

  it('shows the image under a frame of the chosen shape', async () => {
    const wrapper = await open({ aspects: [0, 1, 16 / 9, 1.2345] })
    expect(wrapper.findComponent(Dialog).props()).toMatchObject({ open: true, title: 'Edit image' })
    expect(picture()!.getAttribute('src')).toBe('blob:1')
    expect(picture()!.style.transform).toBe('translate(24px, 24px) rotate(0deg) scale(1, 1)')
    expect(frame().style.inlineSize).toBe('400px')
    expect(frame().getAttribute('aria-label')).toContain('Crop area')
    const shapes = wrapper.findComponent(SegmentedControl)
    expect(((shapes.props() as { options: { label: string }[] }).options).map(option => option.label)).toEqual(['Original', '1:1', '16:9', '1.23'])
    shapes.vm.$emit('update:modelValue', 1)
    await flushPromises()
    expect(frame().style.inlineSize).toBe('200px')
    expect(stage().dataset.ready).toBe('true')
  })

  it('takes a fixed shape or a circle without a choice', async () => {
    const fixed = await open({ aspect: 3, title: 'Logo' })
    expect(fixed.findComponent(SegmentedControl).exists()).toBe(false)
    expect(fixed.findComponent(Dialog).props('title')).toBe('Logo')
    fixed.unmount()
    await open({ round: true, aspects: [0] })
    expect(frame().dataset.round).toBe('true')
    expect(frame().style.inlineSize).toBe('200px')
  })

  it('follows the size of the stage', async () => {
    await open({ aspect: 1 })
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 148 })
    observed!([{ target: stage() }])
    await flushPromises()
    expect(frame().style.inlineSize).toBe('100px')
  })

  it('moves with a pointer, zooms with a pinch and the wheel', async () => {
    await open({ aspect: 1 })
    pointer('pointermove', 1, 0, 0)
    pointer('pointerdown', 1, 100, 100)
    pointer('pointermove', 1, 150, 100)
    await flushPromises()
    expect(picture()!.style.transform).toBe('translate(74px, 24px) rotate(0deg) scale(1, 1)')
    pointer('pointerdown', 2, 150, 100)
    pointer('pointermove', 2, 150, 100)
    pointer('pointermove', 2, 250, 100)
    pointer('pointermove', 2, 350, 100)
    await flushPromises()
    expect(picture()!.style.transform).toContain('scale(2, 2)')
    pointer('pointerup', 2, 350, 100)
    pointer('pointercancel', 1, 150, 100)
    pointer('pointermove', 1, 0, 0)
    stage().dispatchEvent(new WheelEvent('wheel', { deltaY: 10_000, bubbles: true, cancelable: true }))
    await flushPromises()
    expect(picture()!.style.transform).toContain('scale(1, 1)')
  })

  it('moves and zooms from the keyboard', async () => {
    await open({ aspect: 1 })
    const press = (key: string) => frame().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    press('+')
    press('=')
    await flushPromises()
    expect(picture()!.style.transform).toMatch(/scale\(1\.21\d*, 1\.21\d*\)/)
    press('-')
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ArrowRight']) {
      press(key)
    }
    expect(press('Tab')).toBe(true)
    await flushPromises()
    expect(picture()!.style.transform).toMatch(/^translate\(14(\.\d+)?px, 24(\.\d+)?px\) rotate\(0deg\) scale\(1\.(1|09)\d*, 1\.(1|09)\d*\)$/)
  })

  it('zooms, turns, flips and resets from the tools', async () => {
    const wrapper = await open({ aspect: 1 })
    expect(button('Zoom out').disabled).toBe(true)
    button('Zoom in').click()
    await flushPromises()
    expect(button('Zoom out').disabled).toBe(false)
    button('Zoom out').click()
    wrapper.findComponent(Slider).vm.$emit('update:modelValue', 5)
    await flushPromises()
    expect(button('Zoom in').disabled).toBe(true)
    button('Rotate right').click()
    await flushPromises()
    expect(picture()!.style.transform).toContain('rotate(90deg)')
    button('Rotate left').click()
    button('Flip horizontally').click()
    button('Flip vertically').click()
    await flushPromises()
    expect(picture()!.style.transform).toContain('scale(-5, -5)')
    ;[...document.querySelectorAll('button')].find(element => element.textContent?.includes('Reset'))!.click()
    await flushPromises()
    expect(picture()!.style.transform).toBe('translate(24px, 24px) rotate(0deg) scale(1, 1)')
  })

  it('cuts the frame into a file named after the source', async () => {
    const wrapper = await open({ aspect: 1 })
    toBlob = done => done(new Blob(['x']))
    ;[...document.querySelectorAll('button')].find(element => element.textContent?.trim() === 'Apply')!.click()
    await flushPromises()
    const [made] = wrapper.emitted('done')![0] as [File]
    expect(made.name).toBe('logo.webp')
    expect(made.type).toBe('image/webp')
  })

  it('keeps the dialog while the file is being cut', async () => {
    const wrapper = await open({ aspect: 1, type: 'image/jpeg' })
    let finish: (blob: Blob | null) => void = () => {}
    toBlob = done => (finish = done)
    ;[...document.querySelectorAll('button')].find(element => element.textContent?.trim() === 'Apply')!.click()
    await flushPromises()
    wrapper.findComponent(Dialog).vm.$emit('update:open', false)
    expect(wrapper.emitted('cancel')).toBeUndefined()
    finish(new Blob(['x'], { type: 'image/jpeg' }))
    await flushPromises()
    expect((wrapper.emitted('done')![0] as [File])[0].name).toBe('logo.jpg')
    wrapper.findComponent(Dialog).vm.$emit('update:open', true)
    expect(wrapper.emitted('cancel')).toBeUndefined()
    wrapper.findComponent(Dialog).vm.$emit('update:open', false)
    ;[...document.querySelectorAll('button')].find(element => element.textContent?.trim() === 'Cancel')!.click()
    expect(wrapper.emitted('cancel')).toHaveLength(2)
  })

  it('drops a cut whose file was replaced and leaves the new one alone', async () => {
    const wrapper = await open({ aspect: 1 })
    const apply = () => [...document.querySelectorAll('button')].find(element => element.textContent?.trim() === 'Apply')!
    const finish: ((blob: Blob | null) => void)[] = []
    toBlob = done => finish.push(done)
    apply().click()
    await flushPromises()
    await wrapper.setProps({ file: file('second.png') })
    pending.at(-1)!.done(true)
    await flushPromises()
    apply().click()
    await flushPromises()
    finish[0]!(new Blob(['old'], { type: 'image/webp' }))
    await flushPromises()
    expect(wrapper.emitted('done')).toBeUndefined()
    expect(wrapper.findComponent(Dialog).props('closable')).toBe(false)
    finish[1]!(new Blob(['new'], { type: 'image/webp' }))
    await flushPromises()
    expect((wrapper.emitted('done')![0] as [File])[0].name).toBe('second.webp')
  })

  it('says that a cut failed, keeps the frame and cuts again', async () => {
    const wrapper = await open({ aspect: 1 })
    const apply = () => [...document.querySelectorAll('button')].find(element => element.textContent?.trim() === 'Apply')!
    button('Zoom in').click()
    await flushPromises()
    const placed = picture()!.style.transform
    toBlob = done => done(null)
    apply().click()
    await flushPromises()
    expect(document.querySelector('[role="alert"]')!.textContent).toContain('was not saved')
    expect(picture()!.style.transform).toBe(placed)
    toBlob = done => done(new Blob(['x'], { type: 'image/webp' }))
    apply().click()
    await flushPromises()
    expect(document.querySelector('[role="alert"]')).toBeNull()
    expect(wrapper.emitted('done')).toHaveLength(1)
  })

  it('refuses an image with too many pixels and takes the next one', async () => {
    const wrapper = await open({ maxPixels: 79_999 })
    expect(document.querySelector('[role="alert"]')!.textContent).toContain('more than 0.079999 megapixels')
    expect(picture()).toBeNull()
    await wrapper.setProps({ file: file('second.png'), maxPixels: 80_000 })
    pending.at(-1)!.done(true)
    await flushPromises()
    expect(picture()).not.toBeNull()
  })

  it('moves the frame with buttons and never past the image', async () => {
    await open({ aspect: 1 })
    button('Move right').click()
    await flushPromises()
    expect(Number.parseFloat(picture()!.style.transform.slice('translate('.length))).toBeCloseTo(4)
    button('Move left').click()
    button('Move up').click()
    button('Move down').click()
    await flushPromises()
    expect(Number.parseFloat(picture()!.style.transform.slice('translate('.length))).toBeCloseTo(24)
    button('Zoom in').click()
    button('Rotate right').click()
    for (let press = 0; press < 40; press++) {
      button('Move left').click()
      button('Move up').click()
    }
    await flushPromises()
    const [x, y] = picture()!.style.transform.match(/-?[\d.]+px/g)!.map(Number.parseFloat) as [number, number]
    const scale = Number(/scale\((-?[\d.]+)/.exec(picture()!.style.transform)![1])
    expect(x + 200 - 100 * scale).toBeCloseTo(224 - 100, 3)
    expect(y + 100 - 200 * scale).toBeCloseTo(124 - 100, 3)
  })

  it('says when the image cannot be opened and ignores a late answer', async () => {
    const wrapper = mount(ImageEditor, { props: { file: file() }, attachTo: document.body })
    await flushPromises()
    pointer('pointerdown', 1, 0, 0)
    stage().dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true }))
    await wrapper.setProps({ file: file('second.png') })
    await flushPromises()
    pending[0]!.done(true)
    pending[0]!.done(false)
    pending[1]!.done(false)
    await flushPromises()
    expect(document.querySelector('[role="alert"]')!.textContent).toContain('cannot be opened')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1')
    await wrapper.setProps({ file: null })
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:2')
  })

  it('lets the stale load of a replaced file pass by', async () => {
    const wrapper = mount(ImageEditor, { props: { file: file() }, attachTo: document.body })
    await flushPromises()
    await wrapper.setProps({ file: file('second.png') })
    pending[0]!.done(false)
    await flushPromises()
    expect(picture()).toBeNull()
    expect(document.querySelector('[role="alert"]')).toBeNull()
    wrapper.unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:2')
  })
})
