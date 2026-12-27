import { applyPreset } from '@momo-framework/ui'
import { createTheme, presets } from '@momo-framework/themes'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { ImageField } from '../../src/index.ts'
import '@momo-framework/ui/styles.css'
import '../../src/styles.css'

afterEach(() => page.viewport(800, 600))

describe('ImageField on a phone', () => {
  it.each([320, 390])('keeps the preview and the zone in one row at %i px', async (width) => {
    applyPreset(createTheme(presets.material))
    await page.viewport(width, 800)
    const wrapper = mount(ImageField, { attachTo: document.body, props: { label: 'Logo', hint: 'PNG, JPEG or WebP up to 10 MB' } })
    const preview = wrapper.get<HTMLElement>('[data-part="preview"]').element.getBoundingClientRect()
    const controls = wrapper.get<HTMLElement>('[data-part="controls"]').element.getBoundingClientRect()
    expect(controls.left).toBeGreaterThanOrEqual(preview.right)
    expect(controls.top).toBeLessThan(preview.bottom)
    expect(controls.right).toBeLessThanOrEqual(width)
    wrapper.unmount()
  })
})
