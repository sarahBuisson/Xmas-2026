import { afterEach, describe, expect, it, vi } from 'vitest'
import { AMBIENCES } from '../../config/ambience'
import { LEVELS } from '../../config/levels'
import { startLevelAmbience } from '../../services/game/levelAmbience'

describe('level ambience', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('configures an appropriate ambience for every level', () => {
    expect(LEVELS.map((level) => level.ambience)).toEqual([
      'water', 'crowd', 'fire', 'wind', 'fire', 'fire', 'wind', 'fire',
    ])
  })

  it('loops at background volume and stops without retaining its error listener', async () => {
    const play = vi.fn().mockResolvedValue(undefined)
    const pause = vi.fn()
    const addEventListener = vi.fn()
    const removeEventListener = vi.fn()
    const instance = {
      loop: false,
      volume: 1,
      currentTime: 10,
      play,
      pause,
      addEventListener,
      removeEventListener,
    }
    const FakeAudio = vi.fn(function () { return instance })
    vi.stubGlobal('Audio', FakeAudio)
    const onError = vi.fn()
    const player = startLevelAmbience('crowd', onError)
    await player.ready
    expect(FakeAudio).toHaveBeenCalledWith(AMBIENCES.crowd.source)
    expect(instance).toMatchObject({ loop: true, volume: AMBIENCES.crowd.volume })
    expect(play).toHaveBeenCalledOnce()
    expect(addEventListener).toHaveBeenCalledWith('error', onError)
    player.stop()
    expect(pause).toHaveBeenCalledOnce()
    expect(instance.currentTime).toBe(0)
    expect(removeEventListener).toHaveBeenCalledWith('error', onError)
  })

  it('surfaces playback failures', async () => {
    const error = new Error('Playback blocked')
    class FakeAudio {
      loop = false
      volume = 1
      play = () => Promise.reject(error)
      addEventListener = vi.fn()
    }
    vi.stubGlobal('Audio', FakeAudio)
    const player = startLevelAmbience('wind', vi.fn())
    await expect(player.ready).rejects.toBe(error)
  })
})
