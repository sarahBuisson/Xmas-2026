// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react'
import { Html, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import { LEVELS } from '../../../config/levels'
import { BasketDecoration } from './BasketDecoration'
import type { BasketStyle, LevelDefinition } from './levelTypes'

// 'snowball' is absent: the game renders it with SnowballBasket instead.
const basketStyles: BasketStyle[] = ['gift', 'sleigh', 'stocking', 'glass', 'champagne', 'oven', 'plate', 'tree', 'mug']

function findLevelBasket(style: BasketStyle) {
  return LEVELS.find((level) => level.basket.style === style)?.basket
    ?? { style, color: '#bfe6ff', trimColor: '#f2c14e' }
}

// BasketDecoration only reads the basket, so any level can carry the previewed one.
function createPreviewLevel(basket: LevelDefinition['basket']): LevelDefinition {
  return { ...LEVELS[0], basket }
}

interface PreviewProps {
  basketStyle: BasketStyle
  useLevelColors: boolean
  color: string
  trimColor: string
  motion: number
}

function BasketModel({ basketStyle, useLevelColors, color, trimColor, motion }: PreviewProps) {
  const hingeMotion = useRef(motion)

  useEffect(() => {
    hingeMotion.current = motion
  }, [motion])

  const basket = useLevelColors
    ? findLevelBasket(basketStyle)
    : { style: basketStyle, color, trimColor }

  return <BasketDecoration level={createPreviewLevel(basket)} hingeMotion={hingeMotion} />
}

const meta: Meta<PreviewProps> = {
  title: 'Gameplay/BasketDecoration',
  parameters: { layout: 'centered' },
  argTypes: {
    basketStyle: { control: 'select', options: basketStyles },
    useLevelColors: { control: 'boolean' },
    color: { control: 'color', if: { arg: 'useLevelColors', truthy: false } },
    trimColor: { control: 'color', if: { arg: 'useLevelColors', truthy: false } },
    motion: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
  },
  args: {
    basketStyle: 'gift',
    useLevelColors: true,
    color: '#c73545',
    trimColor: '#f2c14e',
    motion: 0,
  },
}

export default meta
type Story = StoryObj<PreviewProps>

export const Panier: Story = {
  render: (args) => (
    <div style={{ width: 600, height: 500, background: '#253044' }}>
      <Canvas camera={{ position: [4, 3.5, 4], fov: 40 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          <BasketModel {...args} />
        </Suspense>
        <OrbitControls enablePan={false} target={[0, 0.6, 0]} />
      </Canvas>
    </div>
  ),
}

export const TousLesPaniers: Story = {
  argTypes: {
    basketStyle: { table: { disable: true } },
    useLevelColors: { table: { disable: true } },
    color: { table: { disable: true } },
    trimColor: { table: { disable: true } },
  },
  render: ({ motion }) => (
    <div style={{ width: 900, height: 700, background: '#253044' }}>
      <Canvas camera={{ position: [0, 12, 14], fov: 42 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          {basketStyles.map((style, index) => (
            <group key={style} position={[(index % 3 - 1) * 4.5, 0, (Math.floor(index / 3) - 1) * 4.5]}>
              <BasketModel {...findLevelBasket(style)} basketStyle={style} useLevelColors motion={motion} />
              <Html position={[0, -0.4, 1.6]} center>
                <span style={{ color: '#ffffff', fontSize: 12 }}>{style}</span>
              </Html>
            </group>
          ))}
        </Suspense>
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  ),
}
