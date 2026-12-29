// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react'
import { Html, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import type { FallingObjectKind } from './levelTypes'
import { ObjectVisual } from './ObjectVisual'

const objectKinds: FallingObjectKind[] = [
  'droplet',
  'toyBlock',
  'teddy',
  'spinningTop',
  'parcel',
  'bell',
  'star',
  'gumdrop',
  'candyCane',
  'candy',
  'cookie',
  'tomato',
  'bread',
  'pouletRoti',
  'snowball',
  'snowmanHead',
  'snowmanBranch',
  'carrot',
  'hat',
  'scarf',
  'marshmallow',
]

const objectColors: Partial<Record<FallingObjectKind, string>> = {
  droplet: '#76d7ea',
  toyBlock: '#d63a2f',
  teddy: '#a66c42',
  spinningTop: '#e6b842',
  parcel: '#38a169',
  bell: '#d8ad42',
  star: '#f4d36c',
  gumdrop: '#db4d75',
  candyCane: '#f4f0e8',
  candy: '#cf3c50',
  cookie: '#bd8048',
  tomato: '#d63a2f',
  bread: '#d9a066',
  pouletRoti: '#c87930',
  snowball: '#f5fbff',
  snowmanHead: '#f5fbff',
  snowmanBranch: '#765036',
  carrot: '#ed842d',
  hat: '#26364a',
  scarf: '#cf3c50',
  marshmallow: '#fff8e8',
}

const previewStyle = {
  width: 600,
  height: 500,
  background: '#253044',
}

const meta: Meta<typeof ObjectVisual> = {
  title: 'Gameplay/Objects',
  component: ObjectVisual,
  parameters: { layout: 'centered' },
  argTypes: {
    kind: { control: 'select', options: objectKinds },
    color: { control: 'color' },
    liquidColor: { control: 'color' },
    liquidOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    silhouette: { control: 'boolean' },
    variant: { control: { type: 'number', min: 0, max: 14, step: 1 } },
  },
  args: {
    kind: 'toyBlock',
    color: '#d63a2f',
    liquidColor: '#76d7ea',
    liquidOpacity: 0.85,
    silhouette: false,
    variant: 0,
  },
}

export default meta
type Story = StoryObj<typeof ObjectVisual>

export const ObjectPreview: Story = {
  render: (args) => (
    <div style={previewStyle}>
      <Canvas camera={{ position: [0, 1.4, 1.2], fov: 35 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          <ObjectVisual {...args} />
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  ),
}

export const SnowmanHead: Story = {
  ...ObjectPreview,
  args: { kind: 'snowmanHead' },
}

export const RoastChicken: Story = {
  ...ObjectPreview,
  args: { kind: 'pouletRoti' },
}

export const SnowmanBranch: Story = {
  ...ObjectPreview,
  args: { kind: 'snowmanBranch' },
}

export const AllObjects: Story = {
  args: { silhouette: false },
  render: ({ silhouette }) => (
    <div style={{ width: 900, height: 700, background: '#253044' }}>
      <Canvas camera={{ position: [0, 4.8, 7.5], fov: 42 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          {objectKinds.map((kind, index) => (
            <group
              key={kind}
              position={[(index % 6 - 2.5) * 0.95, 0, (Math.floor(index / 6) - 1) * 1.2]}
            >
              <ObjectVisual
                kind={kind}
                color={objectColors[kind] ?? '#ffffff'}
                silhouette={silhouette}
                variant={index % 15}
              />
              <Html position={[0, -0.48, 0]} center distanceFactor={8}>
                <span style={{ color: '#ffffff', fontSize: 12, whiteSpace: 'nowrap' }}>
                  {kind}
                </span>
              </Html>
            </group>
          ))}
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  ),
}
