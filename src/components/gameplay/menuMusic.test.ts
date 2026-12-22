import { describe, expect, it, vi } from 'vitest'
import { CHRISTMAS_MUSIC } from '../../config/christmasMusic'
import { startMenuMusic } from '../../services/game/menuMusic'
import type { LevelMusicPlayer } from '../../services/game/levelMusic'

function createPlayer() {
  let finishMelody: ((value: boolean) => void) | undefined
  const player: LevelMusicPlayer = {
    resume: vi.fn().mockResolvedValue(undefined),
    playNote: vi.fn(),
    playMissedNote: vi.fn(),
    playMelody: vi.fn(() => new Promise<boolean>((resolve) => { finishMelody = resolve })),
    stop: vi.fn(() => finishMelody?.(false)),
  }
  return { player, finish: (value: boolean) => finishMelody?.(value) }
}

describe('menu music', () => {
  it('starts on entry, repeats the melody, and stops without scheduling another loop', async () => {
    const { player, finish } = createPlayer()
    const events = new EventTarget()
    const stop = startMenuMusic(vi.fn(), player, events)
    await vi.waitFor(() => expect(player.playMelody).toHaveBeenCalledWith(CHRISTMAS_MUSIC.jingleBells))
    finish(true)
    await vi.waitFor(() => expect(player.playMelody).toHaveBeenCalledTimes(2))
    stop()
    stop()
    await Promise.resolve()
    expect(player.stop).toHaveBeenCalledOnce()
    expect(player.playMelody).toHaveBeenCalledTimes(2)
  })

  it('retries a blocked autoplay on interaction and avoids duplicate melodies', async () => {
    const { player } = createPlayer()
    vi.mocked(player.resume).mockRejectedValueOnce(new Error('Autoplay blocked'))
    const events = new EventTarget()
    const onError = vi.fn()
    const stop = startMenuMusic(onError, player, events)
    await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce())
    events.dispatchEvent(new Event('pointerdown'))
    events.dispatchEvent(new Event('keydown'))
    await vi.waitFor(() => expect(player.playMelody).toHaveBeenCalledOnce())
    stop()
  })

  it('does not start if resume completes after leaving the menu', async () => {
    const { player } = createPlayer()
    let finishResume: (() => void) | undefined
    vi.mocked(player.resume).mockImplementation(() => new Promise<void>((resolve) => { finishResume = resolve }))
    const events = new EventTarget()
    const stop = startMenuMusic(vi.fn(), player, events)
    stop()
    finishResume?.()
    events.dispatchEvent(new Event('pointerdown'))
    await Promise.resolve()
    expect(player.resume).toHaveBeenCalledOnce()
    expect(player.playMelody).not.toHaveBeenCalled()
    expect(player.stop).toHaveBeenCalledOnce()
  })
})
