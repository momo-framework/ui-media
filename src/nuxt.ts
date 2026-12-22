import { defineExtension } from '@momo-framework/nuxt/extension'
import type { ExtensionOptions } from '@momo-framework/nuxt/extension'
import { catalog } from './catalog.ts'

export type ModuleOptions = ExtensionOptions

export default defineExtension<ModuleOptions>({
  name: '@momo-framework/media',
  configKey: 'momoMedia',
  from: import.meta.url,
  components: catalog.map(entry => entry.name),
})
