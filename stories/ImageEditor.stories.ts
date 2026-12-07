import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ImageEditor } from '../src/index.ts'
import { landscape, logo, portrait, sampleFile } from './images.ts'
import type { Sample } from './images.ts'
import { docs, kit, note } from './kit.ts'

const opener = (sample: Sample, props: string) => ({
  components: kit,
  data: () => ({ file: null as File | null, result: '', preview: '' }),
  methods: {
    async open(this: { file: File | null }) {
      this.file = await sampleFile(sample)
    },
    done(this: { file: File | null, result: string, preview: string }, file: File) {
      this.result = `${file.name}, ${file.type}, ${file.size} bytes`
      this.preview = URL.createObjectURL(file)
      this.file = null
    },
  },
  template: `
    <div class="sb-stack-sm" style="justify-items: start">
      <Button @click="open">Open the editor</Button>
      <ImageEditor :file="file" ${props} @done="done" @cancel="file = null" />
      <span class="sb-code">{{ result }}</span>
      <img v-if="preview" :src="preview" alt="The cut image" style="max-width: 16rem; border-radius: var(--m-radius-control)" />
    </div>`,
})

const meta: Meta<typeof ImageEditor> = {
  title: 'Media/ImageEditor',
  component: ImageEditor,
  parameters: docs(`
A dialog that cuts an image. It is open while \`file\` is set, \`done\` gives the new \`File\`, \`cancel\` closes.

- Drag or the arrow keys move the image, the wheel, a pinch, the slider or plus and minus zoom.
- Rotate a quarter, flip, reset.
- The result is \`image/webp\` by default and keeps transparency; \`type\` changes it, \`image/jpeg\` gets a white ground.
- \`longest\` caps the longer side, 2048 by default; \`quality\` is 0.92.
`),
  render: () => opener(landscape, ''),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Round: Story = {
  parameters: note('`round` for an avatar: a round frame over a square result.'),
  render: () => opener(portrait, 'round :aspect="1"'),
}

export const FixedShape: Story = {
  parameters: note('`aspect` fixes the shape, here 16:9 for a cover, and hides the shape picker.'),
  render: () => opener(landscape, ':aspect="16 / 9" title="Cover of the clinic"'),
}

export const Shapes: Story = {
  parameters: note('`aspects` lists the shapes to choose from, `0` keeps the shape of the image.'),
  render: () => opener(landscape, ':aspects="[0, 1, 3 / 4, 16 / 9]"'),
}

export const Jpeg: Story = {
  parameters: note('`type="image/jpeg"`, `quality` 0.8 and `longest` 1024 for a small file.'),
  render: () => opener(logo, 'type="image/jpeg" :quality="0.8" :longest="1024"'),
}

export const Open: Story = {
  parameters: note('The editor open on a portrait from the start.'),
  render: () => ({
    components: kit,
    data: () => ({ file: null as File | null }),
    async mounted(this: { file: File | null }) {
      this.file = await sampleFile(portrait)
    },
    template: '<ImageEditor :file="file" round @done="file = null" @cancel="file = null" />',
  }),
}
