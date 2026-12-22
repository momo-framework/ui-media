<script setup lang="ts">
import { Button, FileUpload, Icon, Stack, useLocale, usePart } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import { ref, watch } from 'vue'
import { formatBytes } from '../bytes.ts'
import { ICONS } from '../icons.ts'
import { useMediaText } from '../messages.ts'
import ImageEditor from './ImageEditor.vue'

const props = withDefaults(defineProps<{
  src?: string | null
  alt?: string
  label?: string
  hint?: string
  accept?: string
  maxBytes?: number
  aspect?: number
  aspects?: number[]
  round?: boolean
  type?: string
  longest?: number
  maxPixels?: number
  title?: string
  loading?: boolean
  removing?: boolean
  removable?: boolean
  removeLabel?: string
  disabled?: boolean
  pt?: PassThrough<'root' | 'preview' | 'image' | 'empty' | 'remove' | 'controls' | 'error'>
  unstyled?: boolean
}>(), { src: null, alt: '', accept: 'image/png,image/jpeg,image/webp', maxBytes: 10_000_000, aspect: undefined, aspects: undefined, type: undefined, longest: undefined, maxPixels: undefined, title: undefined, removeLabel: undefined, removable: true })

const emit = defineEmits<{ change: [file: File], remove: [], refuse: [file: File, reason: 'size' | 'type' | 'count'] }>()

const part = usePart('image-field', props)
const t = useMediaText()
const { code: locale } = useLocale()

const picked = ref<File[]>([])
const editing = ref<File | null>(null)
const refused = ref<string | null>(null)

function refuse(file: File, reason: 'size' | 'type' | 'count'): void {
  refused.value = reason === 'size' ? t('tooBig').replace('{size}', formatBytes(props.maxBytes, locale.value)) : t('wrongType')
  emit('refuse', file, reason)
}

watch(picked, (files) => {
  const [file] = files
  if (file) {
    picked.value = []
    refused.value = null
    editing.value = file
  }
})

function done(file: File): void {
  editing.value = null
  emit('change', file)
}
</script>

<template>
  <Stack
    direction="row"
    gap="md"
    align="center"
    wrap
    v-bind="part('root')"
  >
    <div
      v-bind="part('preview')"
      :data-round="round || undefined"
      :data-busy="loading || undefined"
    >
      <img
        v-if="src"
        :src="src"
        :alt="alt"
        v-bind="part('image')"
      />
      <span
        v-else
        v-bind="part('empty')"
      >
        <Icon :name="ICONS.image" />
        {{ t('empty') }}
      </span>
      <Button
        v-if="src && removable"
        variant="soft"
        tone="negative"
        size="sm"
        square
        :aria-label="removeLabel ?? t('remove')"
        :loading="removing"
        :disabled="disabled || loading"
        v-bind="part('remove')"
        @click="emit('remove')"
      >
        <Icon :name="ICONS.remove" />
      </Button>
    </div>
    <div v-bind="part('controls')">
      <FileUpload
        v-model="picked"
        :accept="accept"
        :max-bytes="maxBytes"
        :label="label ?? (src ? t('replace') : t('upload'))"
        :hint="hint"
        :disabled="disabled || loading"
        :invalid="refused !== null"
        @refuse="refuse"
      />
      <p
        v-if="refused"
        role="alert"
        v-bind="part('error')"
      >
        {{ refused }}
      </p>
    </div>
    <ImageEditor
      :file="editing"
      :aspect="aspect"
      :aspects="aspects"
      :round="round"
      :type="type"
      :longest="longest"
      :max-pixels="maxPixels"
      :title="title"
      @done="done"
      @cancel="editing = null"
    />
  </Stack>
</template>
