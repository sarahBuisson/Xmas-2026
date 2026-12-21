export type MenuActionId = 'new-game' | 'select-level' | 'rules' | 'options' | 'quit'

export interface MenuItem {
  id: MenuActionId
  label: string
  route: string
}

export const MENU_ITEMS: MenuItem[] = [
  { id: 'new-game', label: 'New Game', route: '/menu/new-game' },
  { id: 'select-level', label: 'Select Level', route: '/menu/levels' },
  { id: 'rules', label: 'Rules', route: '/menu/rules' },
  { id: 'options', label: 'Options', route: '/menu/options' },
  { id: 'quit', label: 'Quit', route: '/' },
]
