import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { menuItems, type MenuItem } from '../data'

type MenuState = {
  items: MenuItem[]
}

const loadItems = (): MenuItem[] => {
  try {
    const saved = localStorage.getItem('guru-menu')
    if (!saved) return menuItems
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return menuItems
    return parsed.filter((item): item is MenuItem =>
      typeof item === 'object' && item !== null &&
      typeof item.id === 'number' &&
      typeof item.name === 'string' &&
      typeof item.category === 'string' &&
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0 &&
      typeof item.emoji === 'string' &&
      typeof item.color === 'string' &&
      typeof item.available === 'boolean'
    )
  } catch {
    return menuItems
  }
}

const initialState: MenuState = { items: loadItems() }

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    toggleAvailability(state, action: PayloadAction<number>) {
      const item = state.items.find(candidate => candidate.id === action.payload)
      if (item) item.available = !item.available
    },
  },
})

export const { toggleAvailability } = menuSlice.actions
export default menuSlice.reducer
