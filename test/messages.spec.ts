import { CONFIG, createConfig } from '@momo-framework/ui'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ImageField } from '../src/index.ts'

function textIn(locale: string): string {
  const config = Object.assign(createConfig(), { motion: false })
  config.i18n.locale.value = locale
  return mount(ImageField, { global: { provide: { [CONFIG as symbol]: config } } }).text()
}

describe('texts', () => {
  it('follow the kit locale and fall back to English', () => {
    expect(textIn('ru-RU')).toContain('Нет изображения')
    expect(textIn('hy')).toContain('Պատկեր չկա')
    expect(textIn('de')).toContain('No image')
  })
})
