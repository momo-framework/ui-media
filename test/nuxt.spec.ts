import { beforeEach, describe, expect, it, vi } from 'vitest'
import { components } from '../src/index.ts'
import { mediaNames } from '../src/names.ts'

const kit = vi.hoisted(() => ({
  addComponent: vi.fn(),
  defineNuxtModule: vi.fn((definition: unknown) => definition),
}))
vi.mock('@nuxt/kit', () => kit)

const { mediaSetup, default: module } = await import('../src/nuxt.ts')

function nuxtWith(momoUI?: Record<string, unknown>) {
  return { options: { alias: {} as Record<string, string>, css: [] as string[], build: { transpile: [] as (string | RegExp)[] }, ...(momoUI ? { momoUI } : {}) } }
}

describe('the Nuxt module of the media package', () => {
  beforeEach(() => kit.addComponent.mockClear())

  it('names every component of the package', () => {
    expect([...mediaNames]).toEqual(Object.keys(components))
  })

  it('registers the components with the prefix of the kit and its styles', () => {
    const nuxt = nuxtWith()
    mediaSetup('/pkg/dist', nuxt)
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'MImageEditor', export: 'ImageEditor', filePath: '/pkg/dist/index.js' })
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'MImageField', export: 'ImageField', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual(['/pkg/dist/styles.css'])
    expect(nuxt.options.alias['@momo-framework/media']).toBe('/pkg')
    expect(nuxt.options.build.transpile).toEqual(['@momo-framework/media', '/pkg'])
  })

  it('follows the prefix and the unstyled kit of momo-nuxt', () => {
    const nuxt = nuxtWith({ prefix: 'Ui', unstyled: true })
    mediaSetup('/pkg/dist', nuxt)
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'UiImageField', export: 'ImageField', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual([])
  })

  it('is a module of its own that needs momo-nuxt', () => {
    const definition = module as unknown as { meta: { name: string }, moduleDependencies: Record<string, unknown>, setup: (options: unknown, nuxt: unknown) => void }
    expect(definition.meta.name).toBe('@momo-framework/media')
    expect(Object.keys(definition.moduleDependencies)).toEqual(['@momo-framework/nuxt'])
    const nuxt = nuxtWith()
    definition.setup({}, nuxt)
    expect(nuxt.options.css[0]).toMatch(/styles\.css$/)
  })
})
