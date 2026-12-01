import { lazy, Suspense, useMemo, useEffect } from 'react'
import { HashRouter, Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { CatchGame } from '@components/gameplay/CatchGame'
import { RulesOverlay } from '@components/ui/RulesOverlay'
import { TitleScreen } from '@components/ui/TitleScreen'
import { LevelSelect } from '@components/menu/LevelSelect'
import { storageService } from '@services/storage/storageService'
import { loggerService } from '@services/utils/loggerService'
import './App.css'

const MainMenuThree = lazy(async () => {
  const module = await import('@components/menu/MainMenuThree')
  return { default: module.MainMenuThree }
})

function TitleScreenPage() {
  const navigate = useNavigate()

  return (
    <main className="app-shell is-title">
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
      <Suspense
        fallback={
          <div className="menu-loading" role="status" aria-live="polite">
            <span className="menu-loading__title">Chargement du menu 3D...</span>
            <span className="menu-loading__text">Preparation de la scene, des effets et des assets.</span>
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
