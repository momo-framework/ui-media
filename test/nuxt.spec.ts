import { describe, expect, it, vi } from 'vitest'
import { components } from '../src/index.ts'
import { catalog } from '../src/catalog.ts'

vi.mock('@momo-framework/nuxt/extension', () => ({ defineExtension: (definition: unknown) => definition }))

const { default: extension } = await import('../src/nuxt.ts')

describe('the Nuxt module of the images', () => {
  it('names every component of the package', () => {
    expect(catalog.map(entry => entry.name).sort()).toEqual(Object.keys(components).sort())
  })

  it('gives its name, its key and its components to the base of the modules', () => {
    expect(extension).toMatchObject({ name: '@momo-framework/media', configKey: 'momoMedia', components: catalog.map(entry => entry.name) })
    expect((extension as unknown as { from: string }).from).toMatch(/\/src\/nuxt\.ts$/)
  })
})
