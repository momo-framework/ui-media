import { createApp } from 'vue'
import { describe, expect, it } from 'vitest'
import MomoMedia from '../src/index.ts'

describe('the Vue plugin', () => {
  it('registers the components with the kit prefix or its own', () => {
    const app = createApp({})
    app.use(MomoMedia)
    expect(app.component('MImageEditor')).toBeDefined()
    const own = createApp({})
    own.use(MomoMedia, { prefix: 'Ui' })
    expect(own.component('UiImageField')).toBeDefined()
  })
})
