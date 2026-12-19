// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react'
import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { CookieVisual } from './CookieVisual'

const meta: Meta<typeof CookieVisual> = {
  title: 'Gameplay/Cookies',
  component: CookieVisual,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: { type: 'number', min: 0, max: 14, step: 1 } },
    silhouette: { control: 'boolean' },
  },
  args: { variant: 0, silhouette: false },
}

export default meta
type Story = StoryObj<typeof CookieVisual>

export const Biscuit: Story = {
  render: (args) => (
    <div style={{ width: 600, height: 500, background: '#253044' }}>
      <Canvas camera={{ position: [0, 1.4, 1.2], fov: 35 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          <CookieVisual {...args} />
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  ),
}

export const ToutesLesVariantes: Story = {
  render: ({ silhouette }) => (
    <div style={{ width: 800, height: 600, background: '#253044' }}>
      <Canvas camera={{ position: [0, 6, 4], fov: 35 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          {Array.from({ length: 15 }, (_, variant) => (
            <group key={variant} position={[(variant % 5 - 2) * 0.8, 0, (Math.floor(variant / 5) - 1) * 0.8]}>
              <CookieVisual variant={variant} silhouette={silhouette} />
            </group>
          ))}
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  ),
}
