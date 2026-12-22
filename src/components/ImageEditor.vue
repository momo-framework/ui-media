<script setup lang="ts">
import { Button, Dialog, Icon, SegmentedControl, Slider, Stack, usePart } from '@momo-framework/ui'
import type { PassThrough, SegmentOption } from '@momo-framework/ui'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { flip, frameIn, imageTransform, MAX_ZOOM, moveBy, startFraming, turnBy, turned, zoomTo } from '../crop.ts'
import type { Framing, Size } from '../crop.ts'
import { ICONS } from '../icons.ts'
import { useMediaText } from '../messages.ts'
import { loadImage, renamed, renderCrop } from '../render.ts'

const KEY_STEP = 10
const KEY_ZOOM = 1.1
const WHEEL_ZOOM = 0.0015
const BUTTON_STEP = 0.1

const props = withDefaults(defineProps<{
  file: File | null
  aspect?: number
  aspects?: number[]
  round?: boolean
  type?: string
  quality?: number
  longest?: number
  maxPixels?: number
  title?: string
  pt?: PassThrough<'root' | 'stage' | 'image' | 'frame' | 'tools' | 'moves' | 'error'>
  unstyled?: boolean
}>(), { aspect: undefined, aspects: () => [0, 1, 4 / 3, 16 / 9], type: 'image/webp', quality: 0.92, longest: 2048, maxPixels: 50_000_000, title: undefined })

const emit = defineEmits<{ done: [file: File], cancel: [] }>()

const part = usePart('image-editor', props)
const t = useMediaText()

const stage = ref<HTMLElement | null>(null)
const room = ref<Size>({ width: 0, height: 0 })
const image = shallowRef<HTMLImageElement | null>(null)
const url = ref<string | null>(null)
const refusal = ref<string | null>(null)
const failed = ref(false)
const busy = ref(false)
const framing = ref<Framing>(startFraming())
const picked = ref(0)

const natural = computed<Size>(() => ({ width: image.value?.naturalWidth ?? 1, height: image.value?.naturalHeight ?? 1 }))
const fixed = computed(() => (props.round ? 1 : props.aspect))
const shapes = computed<SegmentOption<number>[]>(() => props.aspects.map((value, index) => ({ value: index, label: value ? ratioLabel(value) : t('original') })))
const ratio = computed(() => {
  const chosen = fixed.value ?? props.aspects[picked.value]
  if (chosen) {
    return chosen
  }
  const shown = turned(natural.value, framing.value.turn)
  return shown.width / shown.height
})
const frame = computed(() => frameIn(room.value, ratio.value))
const ready = computed(() => image.value !== null && room.value.width > 0)
const placed = computed(() => ({
  inlineSize: `${natural.value.width}px`,
  blockSize: `${natural.value.height}px`,
  transform: imageTransform(framing.value, frame.value, room.value, natural.value),
}))
const opening = computed(() => ({ inlineSize: `${frame.value.width}px`, blockSize: `${frame.value.height}px` }))
const zoom = computed({
  get: () => framing.value.zoom,
  set: (value: number) => change(zoomTo(framing.value, frame.value, natural.value, value)),
})

function ratioLabel(value: number): string {
  for (let height = 1; height <= 16; height++) {
    const width = value * height
    if (Math.abs(width - Math.round(width)) < 0.01) {
      return `${Math.round(width)}:${height}`
    }
  }
  return value.toFixed(2)
}

function change(next: Framing): void {
  framing.value = next
}

function reset(): void {
  change(zoomTo(startFraming(), frame.value, natural.value, 1))
}

watch(() => props.file, async (file) => {
  release()
  image.value = null
  refusal.value = null
  failed.value = false
  busy.value = false
  framing.value = startFraming()
  if (!file) {
    return
  }
  const source = URL.createObjectURL(file)
  url.value = source
  try {
    const loaded = await loadImage(source)
    if (url.value !== source) {
      return
    }
    if (loaded.naturalWidth * loaded.naturalHeight > props.maxPixels) {
      refusal.value = t('tooLarge').replace('{size}', String(props.maxPixels / 1e6))
      return
    }
    image.value = loaded
  }
  catch {
    if (url.value === source) {
      refusal.value = t('broken')
    }
  }
}, { immediate: true })

watch(ratio, () => change(zoomTo(framing.value, frame.value, natural.value, framing.value.zoom)))

function release(): void {
  if (url.value) {
    URL.revokeObjectURL(url.value)
    url.value = null
  }
}

let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(entries => entries.forEach(entry => measure(entry.target as HTMLElement)))
})

watch(stage, (element, previous) => {
  if (previous) {
    observer?.unobserve(previous)
  }
  if (element) {
    observer?.observe(element)
    measure(element)
  }
}, { flush: 'post' })

function measure(element: HTMLElement): void {
  room.value = { width: element.clientWidth, height: element.clientHeight }
}

onBeforeUnmount(() => {
  observer?.disconnect()
  release()
})

const pointers = new Map<number, { x: number, y: number }>()
let spread = 0

function distance(): number {
  const [first, second] = [...pointers.values()]
  return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0
}

function press(event: PointerEvent): void {
  if (!ready.value) {
    return
  }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  spread = distance()
}

function drag(event: PointerEvent): void {
  const last = pointers.get(event.pointerId)
  if (!last) {
    return
  }
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size > 1) {
    const next = distance()
    if (spread > 0) {
      zoom.value = framing.value.zoom * (next / spread)
    }
    spread = next
    return
  }
  change(moveBy(framing.value, frame.value, natural.value, event.clientX - last.x, event.clientY - last.y))
}

function lift(event: PointerEvent): void {
  pointers.delete(event.pointerId)
  spread = distance()
}

function wheel(event: WheelEvent): void {
  if (ready.value) {
    zoom.value = framing.value.zoom * Math.exp(-event.deltaY * WHEEL_ZOOM)
  }
}

const MOVES = [
  { key: 'moveLeft', x: 1, y: 0 },
  { key: 'moveUp', x: 0, y: 1 },
  { key: 'moveDown', x: 0, y: -1 },
  { key: 'moveRight', x: -1, y: 0 },
] as const

function step({ x, y }: { x: number, y: number }): void {
  change(moveBy(framing.value, frame.value, natural.value, x * frame.value.width * BUTTON_STEP, y * frame.value.height * BUTTON_STEP))
}

const KEYS: Record<string, () => void> = {
  'ArrowLeft': () => change(moveBy(framing.value, frame.value, natural.value, KEY_STEP, 0)),
  'ArrowRight': () => change(moveBy(framing.value, frame.value, natural.value, -KEY_STEP, 0)),
  'ArrowUp': () => change(moveBy(framing.value, frame.value, natural.value, 0, KEY_STEP)),
  'ArrowDown': () => change(moveBy(framing.value, frame.value, natural.value, 0, -KEY_STEP)),
  '+': () => (zoom.value = framing.value.zoom * KEY_ZOOM),
  '=': () => (zoom.value = framing.value.zoom * KEY_ZOOM),
  '-': () => (zoom.value = framing.value.zoom / KEY_ZOOM),
}

function key(event: KeyboardEvent): void {
  const act = KEYS[event.key]
  if (act) {
    event.preventDefault()
    act()
  }
}

function turn(quarter: 1 | -1): void {
  change(turnBy(framing.value, frame.value, natural.value, quarter))
}

function mirror(axis: 'x' | 'y'): void {
  change(flip(framing.value, axis))
}

function close(open: boolean): void {
  if (!open && !busy.value) {
    emit('cancel')
  }
}

async function apply(): Promise<void> {
  const source = props.file as File
  const current = url.value
  busy.value = true
  failed.value = false
  try {
    const blob = await renderCrop(image.value as HTMLImageElement, framing.value, frame.value, { type: props.type, quality: props.quality, longest: props.longest })
    if (url.value === current) {
      const type = blob.type || props.type
      emit('done', new File([blob], renamed(source.name, type), { type }))
    }
  }
  catch {
    failed.value = url.value === current
  }
  finally {
    busy.value = url.value === current ? false : busy.value
  }
}
</script>

<template>
  <Dialog
    :open="file !== null"
    :title="title ?? t('title')"
    size="lg"
    :dismissible="!busy"
    :closable="!busy"
    @update:open="close"
  >
    <Stack
      gap="md"
      v-bind="part('root')"
    >
      <div
        ref="stage"
        v-bind="part('stage')"
        :data-ready="ready || undefined"
        @pointerdown="press"
        @pointermove="drag"
        @pointerup="lift"
        @pointercancel="lift"
        @wheel.prevent="wheel"
      >
        <img
          v-if="image && url"
          :src="url"
          alt=""
          draggable="false"
          v-bind="part('image')"
          :style="placed"
        />
        <p
          v-else-if="refusal"
          role="alert"
        >
          {{ refusal }}
        </p>
        <div
          v-if="ready"
          role="group"
          tabindex="0"
          :aria-label="t('area')"
          v-bind="part('frame')"
          :data-round="round || undefined"
          :style="opening"
          @keydown="key"
        />
      </div>
      <Stack
        direction="row"
        gap="sm"
        align="center"
        wrap
        v-bind="part('tools')"
      >
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('zoomOut')"
          :disabled="!ready || zoom <= 1"
          @click="zoom = zoom / KEY_ZOOM"
        >
          <Icon :name="ICONS.zoomOut" />
        </Button>
        <Slider
          v-model="zoom"
          :min="1"
          :max="MAX_ZOOM"
          :step="0.01"
          :label="t('zoom')"
          :disabled="!ready"
        />
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('zoomIn')"
          :disabled="!ready || zoom >= MAX_ZOOM"
          @click="zoom = zoom * KEY_ZOOM"
        >
          <Icon :name="ICONS.zoomIn" />
        </Button>
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('turnLeft')"
          :disabled="!ready"
          @click="turn(-1)"
        >
          <Icon :name="ICONS.turnLeft" />
        </Button>
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('turnRight')"
          :disabled="!ready"
          @click="turn(1)"
        >
          <Icon :name="ICONS.turnRight" />
        </Button>
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('flipX')"
          :disabled="!ready"
          @click="mirror('x')"
        >
          <Icon :name="ICONS.flipX" />
        </Button>
        <Button
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t('flipY')"
          :disabled="!ready"
          @click="mirror('y')"
        >
          <Icon :name="ICONS.flipY" />
        </Button>
        <Button
          variant="ghost"
          tone="neutral"
          :disabled="!ready"
          @click="reset"
        >
          <template #leading>
            <Icon :name="ICONS.reset" />
          </template>
          {{ t('reset') }}
        </Button>
      </Stack>
      <Stack
        direction="row"
        gap="xs"
        role="group"
        :aria-label="t('move')"
        v-bind="part('moves')"
      >
        <Button
          v-for="move in MOVES"
          :key="move.key"
          variant="ghost"
          tone="neutral"
          square
          :aria-label="t(move.key)"
          :disabled="!ready"
          @click="step(move)"
        >
          <Icon :name="ICONS[move.key]" />
        </Button>
      </Stack>
      <SegmentedControl
        v-if="fixed === undefined && aspects.length > 1"
        v-model="picked"
        :options="shapes"
        :label="t('shape')"
        :disabled="!ready"
      />
      <p
        v-if="failed"
        role="alert"
        v-bind="part('error')"
      >
        {{ t('failed') }}
      </p>
    </Stack>
    <template #footer>
      <Button
        variant="ghost"
        tone="neutral"
        :disabled="busy"
        @click="emit('cancel')"
      >
        {{ t('cancel') }}
      </Button>
      <Button
        :loading="busy"
        :disabled="!ready"
        @click="apply"
      >
        {{ t('apply') }}
      </Button>
    </template>
  </Dialog>
</template>
