export type MenuActionId = 'new-game' | 'select-level' | 'rules' | 'options' | 'quit'

export interface MenuItem {
  id: MenuActionId
  label: string
  route: string
  color: string
}

export const MENU_ITEMS: MenuItem[] = [
  { id: 'new-game', label: 'New Game', route: '/menu/new-game', color: '#f08391' },
  { id: 'select-level', label: 'Select Level', route: '/menu/levels', color: '#79d5aa' },
  { id: 'quit', label: 'Quit', route: '/', color: '#f4b77a' },
]
