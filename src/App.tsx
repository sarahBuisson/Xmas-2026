import { lazy, Suspense, useMemo, useEffect } from 'react'
import { HashRouter, Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { CatchGame } from '@components/gameplay/CatchGame'
import { RulesOverlay } from '@components/ui/RulesOverlay'
import { TitleScreen } from '@components/ui/TitleScreen'
import { LevelSelect } from '@components/menu/LevelSelect'
import { MenuBackground } from '@components/menu/MenuBackground'
import { storageService } from '@services/storage/storageService'
import { loggerService } from '@services/utils/loggerService'
import { startMenuMusic } from '@services/game/menuMusic'
import './App.css'

const MENU_BACKGROUND_BLUR_ENABLED = false

const MainMenuThree = lazy(async () => {
  const module = await import('@components/menu/MainMenuThree')
  return { default: module.MainMenuThree }
})

function MenuMusic() {
  const { pathname } = useLocation()
  const enabled = pathname === '/' || pathname === '/menu' ||
    pathname === '/menu/levels' || pathname === '/menu/rules' || pathname === '/menu/options'

  return enabled ? <MenuMusicPlayer /> : null
}

function MenuMusicPlayer() {
  useEffect(() => {
    try {
      return startMenuMusic((error) => console.warn('Menu music unavailable.', error))
    } catch (error) {
      console.warn('Unable to initialize menu music.', error)
    }
  }, [])

  return null
}

function TitleScreenPage() {
  const navigate = useNavigate()

  return (
    <main className="app-shell is-title">
      <MenuBackground blurEnabled={MENU_BACKGROUND_BLUR_ENABLED} />
      <TitleScreen
        onStart={() => {
          navigate('/menu')
        }}
      />
    </main>
  )
}

function MenuPage() {
  const keybinds = useMemo(() => storageService.getKeybinds(), [])
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (location.pathname === '/menu/options') {
      loggerService.info('Options a implementer')
    }
  }, [location.pathname])

  return (
    <main className="app-shell is-menu">
      <MenuBackground blurEnabled={MENU_BACKGROUND_BLUR_ENABLED} />
      <Suspense
        fallback={
          <div className="menu-loading" role="status" aria-live="polite">
            <span className="menu-loading__title">Loading 3D menu...</span>
            <span className="menu-loading__text">Preparing the scene, effects, and assets.</span>
          </div>
        }
      >
        <MainMenuThree keybinds={keybinds} />
      </Suspense>

      <RulesOverlay open={location.pathname === '/menu/rules'} keybinds={keybinds} onClose={() => navigate('/menu')} />
    </main>
  )
}

function App() {
  return (
    <HashRouter>
      <MenuMusic />
      <Routes>
        <Route path="/" element={<TitleScreenPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/menu/levels" element={<LevelSelect />} />
        <Route path="/menu/new-game" element={<Navigate to="/menu/new-game/1" replace />} />
        <Route path="/menu/new-game/:levelId" element={<CatchGame />} />
        <Route path="/menu/rules" element={<MenuPage />} />
        <Route path="/menu/options" element={<MenuPage />} />
        <Route path="*" element={<TitleScreenPage />} />
      </Routes>
    </HashRouter>
  )
}

export default App
