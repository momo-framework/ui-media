import { mount } from '@vue/test-utils'
import { toRaw } from 'vue'
import { describe, expect, it } from 'vitest'
import { Button, FileUpload } from '@momo-framework/ui'
import { ImageEditor, ImageField } from '../src/index.ts'

const file = new File(['x'], 'logo.png', { type: 'image/png' })

describe('ImageField', () => {
  it('shows an empty preview and offers to upload', () => {
    const wrapper = mount(ImageField, { props: { round: true, loading: true } })
    expect(wrapper.text()).toContain('No image')
    expect(wrapper.find('[data-part="preview"]').attributes()).toMatchObject({ 'data-round': 'true', 'data-busy': 'true' })
    expect(wrapper.findComponent(FileUpload).props()).toMatchObject({ label: 'Upload', disabled: true, accept: 'image/png,image/jpeg,image/webp', maxBytes: 10_000_000 })
    expect(wrapper.findComponent(Button).exists()).toBe(false)
  })

  it('shows the image, offers to replace and to remove it', async () => {
    const wrapper = mount(ImageField, { props: { src: '/logo.webp', alt: 'Logo', label: 'Logo', hint: 'PNG', removing: true } })
    expect(wrapper.get('img').attributes()).toMatchObject({ src: '/logo.webp', alt: 'Logo' })
    expect(wrapper.findComponent(FileUpload).props()).toMatchObject({ label: 'Logo', hint: 'PNG' })
    const remove = wrapper.findComponent(Button)
    expect(remove.props('loading')).toBe(true)
    expect(remove.attributes('aria-label')).toBe('Remove')
    expect(wrapper.find('[data-part="preview"] [data-part="remove"]').exists()).toBe(true)
    await wrapper.setProps({ removeLabel: 'Remove logo' })
    expect(remove.attributes('aria-label')).toBe('Remove logo')
    await remove.trigger('click')
    expect(wrapper.emitted('remove')).toBeUndefined()
    await wrapper.setProps({ removing: false })
    await remove.trigger('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
    await wrapper.setProps({ removable: false, label: undefined })
    expect(wrapper.findComponent(Button).exists()).toBe(false)
    expect(wrapper.findComponent(FileUpload).props('label')).toBe('Replace')
  })

  it('opens the editor with the picked file and gives back the cut one', async () => {
    const wrapper = mount(ImageField, { props: { aspect: 3, type: 'image/png', longest: 512, title: 'Logo' } })
    const editor = wrapper.findComponent(ImageEditor)
    expect(editor.props()).toMatchObject({ file: null, aspect: 3, type: 'image/png', longest: 512, title: 'Logo' })
    wrapper.findComponent(FileUpload).vm.$emit('update:modelValue', [])
    wrapper.findComponent(FileUpload).vm.$emit('update:modelValue', [file])
    await wrapper.vm.$nextTick()
    expect(toRaw(editor.props('file'))).toBe(file)
    expect(wrapper.findComponent(FileUpload).props('modelValue')).toEqual([])
    const cut = new File(['y'], 'logo.webp', { type: 'image/webp' })
    editor.vm.$emit('done', cut)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('change')).toEqual([[cut]])
    expect(editor.props('file')).toBeNull()
    wrapper.findComponent(FileUpload).vm.$emit('update:modelValue', [file])
    await wrapper.vm.$nextTick()
    editor.vm.$emit('cancel')
    await wrapper.vm.$nextTick()
    expect(editor.props('file')).toBeNull()
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('says why a file is refused and forgets it on the next pick', async () => {
    const wrapper = mount(ImageField, { props: { maxBytes: 5_000_000 } })
    wrapper.findComponent(FileUpload).vm.$emit('refuse', file, 'size')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('refuse')).toEqual([[file, 'size']])
    expect(wrapper.get('[role="alert"]').text()).toBe('The file is larger than 5 MB.')
    expect(wrapper.findComponent(FileUpload).props('invalid')).toBe(true)
    wrapper.findComponent(FileUpload).vm.$emit('refuse', file, 'type')
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[role="alert"]').text()).toBe('This file type does not fit.')
    wrapper.findComponent(FileUpload).vm.$emit('update:modelValue', [file])
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
})
