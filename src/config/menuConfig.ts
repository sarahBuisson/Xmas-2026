export type MenuActionId = 'new-game' | 'select-level' | 'rules' | 'options' | 'quit'

export interface MenuItem {
  id: MenuActionId
  label: string
  route: string
}

export const MENU_ITEMS: MenuItem[] = [
  { id: 'new-game', label: 'Nouvelle Partie', route: '/menu/new-game' },
  { id: 'select-level', label: 'Choisir un niveau', route: '/menu/levels' },
  { id: 'rules', label: 'Regles', route: '/menu/rules' },
  { id: 'options', label: 'Options', route: '/menu/options' },
  { id: 'quit', label: 'Quitter', route: '/' },
]
