import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { ImageField } from '../src/index.ts'
import { landscape, logo, portrait, sampleFile, sampleUrl } from './images.ts'
import { docs, kit, note } from './kit.ts'

const meta: Meta<typeof ImageField> = {
  title: 'Media/ImageField',
  component: ImageField,
  args: { src: null, round: false, loading: false, removing: false, removable: true, disabled: false, maxBytes: 10_000_000 },
  parameters: docs(`
An image with its upload: the current picture with a remove button in the corner, a drop zone of \`FileUpload\`, and \`ImageEditor\` to cut the picked file.

- \`change\` gives the cut \`File\`, the app uploads it and passes the new \`src\`.
- \`round\` gives a circle for avatars, \`aspect\` a fixed shape, \`aspects\` the shapes to choose from (\`0\` keeps the shape of the image).
- A file of the wrong type or over \`maxBytes\` is refused with a reason under the zone and the \`refuse\` event.
- \`loading\` and \`removing\` show the request in progress, the app asks before removing.
`),
  render: args => ({
    components: kit,
    setup: () => ({ args }),
    data: () => ({ log: '' }),
    template: `
      <div class="sb-stack-sm">
        <ImageField v-bind="args" @change="log = 'change: ' + $event.name + ', ' + $event.type + ', ' + $event.size + ' bytes'" @remove="log = 'remove'" @refuse="(file, reason) => log = 'refuse: ' + file.name + ', ' + reason" />
        <span class="sb-code">{{ log }}</span>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithImage: Story = {
  args: { src: sampleUrl(landscape), alt: 'Front of the clinic', aspect: 16 / 10 },
}

export const Avatar: Story = {
  args: { src: sampleUrl(portrait), alt: 'Anna Hakobyan', round: true, label: 'Photo of the doctor', hint: 'A square photo, the face in the middle' },
  parameters: note('`round` cuts a circle: the editor shows a round frame, the file stays square.'),
}

export const Logo: Story = {
  args: { src: sampleUrl(logo), alt: 'Logo of the clinic', aspect: 1, type: 'image/png', label: 'Logo', hint: 'PNG keeps the transparency' },
}

export const Shapes: Story = {
  args: { aspects: [0, 1, 4 / 3, 16 / 9, 3 / 4], label: 'Cover', hint: 'Pick the shape in the editor' },
}

export const SmallFiles: Story = {
  args: { maxBytes: 200_000, accept: 'image/jpeg', hint: 'JPEG up to 200 KB' },
  parameters: note('A bigger file or another type is refused with the reason under the zone.'),
}

export const Uploading: Story = {
  args: { src: sampleUrl(landscape), alt: 'Front of the clinic', loading: true },
}

export const Removing: Story = {
  args: { src: sampleUrl(portrait), alt: 'Anna Hakobyan', round: true, removing: true },
}

export const NotRemovable: Story = {
  args: { src: sampleUrl(logo), alt: 'Logo of the clinic', removable: false },
}

export const Disabled: Story = {
  args: { src: sampleUrl(landscape), alt: 'Front of the clinic', disabled: true },
}

export const Flow: Story = {
  parameters: note('The whole flow in the app: the cut file becomes an object URL as if the server answered, remove asks first.'),
  render: () => ({
    components: kit,
    data: () => ({ src: sampleUrl(portrait) as string | null, loading: false, removing: false }),
    methods: {
      upload(this: { src: string | null, loading: boolean }, file: File) {
        this.loading = true
        setTimeout(() => {
          this.src = URL.createObjectURL(file)
          this.loading = false
        }, 600)
      },
      remove(this: { src: string | null, removing: boolean }) {
        this.removing = true
        setTimeout(() => {
          this.src = null
          this.removing = false
        }, 400)
      },
    },
    template: `
      <Card title="Doctor" description="The photo shows on the booking page" style="max-width: 32rem">
        <ImageField :src="src" alt="Anna Hakobyan" round :loading="loading" :removing="removing" @change="upload" @remove="remove" />
      </Card>`,
  }),
}

export const Unstyled: Story = {
  args: { unstyled: true, src: sampleUrl(logo), alt: 'Logo of the clinic' },
}

export const TallImage: Story = {
  args: { src: sampleUrl(portrait), alt: 'Anna Hakobyan', label: 'Photo' },
  parameters: note('A tall image fits the square preview without stretching it.'),
}

export const Refused: Story = {
  args: { maxBytes: 200_000, accept: 'image/jpeg', label: 'Photo', hint: 'JPEG up to 200 KB' },
  parameters: note('A file of 300 KB against a limit of 200 KB: the reason stands under the zone, the editor stays closed and `change` is not sent.'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement
    await userEvent.upload(input, new File([new Uint8Array(300_000)], 'big.jpg', { type: 'image/jpeg' }))
    await expect(await canvas.findByRole('alert')).toHaveTextContent('The file is larger than')
    await expect(canvas.getByText('refuse: big.jpg, size')).toBeVisible()
    await expect(document.querySelector('[data-scope="dialog"][data-part="root"]')).toBeNull()
  },
}

export const Cancelled: Story = {
  args: { label: 'Photo' },
  parameters: note('Escape in the editor drops the picked file: the field stays as it was and sends no `change`.'),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement
    input.focus()
    await userEvent.upload(input, await sampleFile(landscape))
    const page = within(document.body)
    await waitFor(() => expect(page.getByRole('button', { name: 'Apply' })).toBeEnabled())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
    await expect(input).toHaveFocus()
    await expect(canvasElement.querySelector('.sb-code')).toBeEmptyDOMElement()
  },
}
