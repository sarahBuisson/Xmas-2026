// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react'
import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { ExtrudedSvg } from '../src/ExtrudedSvg'
import type { ExtrudedSvgProps } from '../src/ExtrudedSvg'
import exampleSvg from './example.svg'

type PreviewProps = ExtrudedSvgProps & { depth: number }

function ExtrudedSvgPreview({ depth, ...args }: PreviewProps) {
  const customProcess = useMemo(
    // Separate overlapping SVG layers slightly to avoid z-fighting.
    () => (_shapes: unknown, index: number) => ({ depth: depth + index * 0.004, bevelEnabled: false, curveSegments: 12 }),
    [depth],
  )

  return (
    <div style={{ width: 600, height: 500, background: '#253044' }}>
      <Canvas camera={{ position: [0, 0, 4], fov: 40 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          <ExtrudedSvg
            {...args}
            customProcess={customProcess}
            customProcessMaterial={renderSvgMaterial}
          />
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  )
}

function renderSvgMaterial(
  _shapes: unknown,
  _index: number,
  _svg: SVGResult,
  path: SVGResult['paths'][number],
) {
  return <meshStandardMaterial color={path.userData?.style?.fill === 'none' ? '#f3cf72' : path.color} roughness={0.45} />
}

const meta: Meta<typeof ExtrudedSvgPreview> = {
  title: 'Three/ExtrudedSvg',
  component: ExtrudedSvgPreview,
  parameters: { layout: 'centered' },
  argTypes: {
    depth: { control: { type: 'range', min: 0.02, max: 1, step: 0.02 } },
    size: { control: { type: 'range', min: 0.5, max: 3, step: 0.1 } },
    symmetric: { control: 'boolean' },
    svgPath: { control: false },
    idInSvg: { control: false },
    includeUnfilled: { control: false },
    rotation: { control: false },
    selectGroup: { control: false },
    selectVisible: { control: false },
    customProcess: { control: false },
    customProcessMaterial: { control: false },
  },
  args: {
    svgPath: exampleSvg,
    idInSvg: 'gift',
    depth: 0.2,
    size: 2,
    rotation: [0, 0, 0],
    symmetric: false,
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Cadeau: Story = {}

export const EtoileSansRemplissage: Story = {
  args: {
    idInSvg: 'star',
    includeUnfilled: true,
  },
}
