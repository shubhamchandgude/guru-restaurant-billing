import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CartLine, MenuItem } from '../data'

export type CartDraft = {
  id: string
  createdAt: string
  lines: CartLine[]
  orderType: 'Dine in' | 'Take away'
  tableNumber: string
  customer: string
}
type CartState = { lines: CartLine[]; drafts: CartDraft[] }

const isCartLine = (value: unknown): value is CartLine => {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Partial<CartLine>
  return typeof line.id === 'number' &&
    typeof line.name === 'string' &&
    typeof line.category === 'string' &&
    typeof line.price === 'number' && Number.isFinite(line.price) && line.price >= 0 &&
    typeof line.emoji === 'string' &&
    typeof line.color === 'string' &&
    typeof line.available === 'boolean' &&
    typeof line.quantity === 'number' && Number.isInteger(line.quantity) && line.quantity > 0
}

const loadDrafts = (): CartDraft[] => {
  try {
    const saved = localStorage.getItem('guru-drafts')
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((draft): CartDraft[] => {
      if (typeof draft !== 'object' || draft === null) return []
      const candidate = draft as Partial<CartDraft>
      if (typeof candidate.id !== 'string' || !Array.isArray(candidate.lines) || !candidate.lines.every(isCartLine)) return []
      return [{
        id: candidate.id,
        createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : new Date().toISOString(),
        lines: candidate.lines,
        orderType: candidate.orderType === 'Take away' ? 'Take away' : 'Dine in',
        tableNumber: typeof candidate.tableNumber === 'string' ? candidate.tableNumber : '08',
        customer: typeof candidate.customer === 'string' ? candidate.customer : '',
      }]
    })
  } catch {
    return []
  }
}

const loadCart = (): CartLine[] => {
  try {
    const saved = localStorage.getItem('guru-cart')
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isCartLine) : []
  } catch {
    return []
  }
}

const initialState: CartState = { lines: loadCart(), drafts: loadDrafts() }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<MenuItem>) {
      if (!action.payload.available) return
      const item = state.lines.find(line => line.id === action.payload.id)
      if (item) item.quantity += 1
      else state.lines.push({ ...action.payload, quantity: 1 })
    },
    changeQuantity(state, action: PayloadAction<{ id: number; delta: number }>) {
      const item = state.lines.find(line => line.id === action.payload.id)
      if (!item) return
      item.quantity += action.payload.delta
      if (item.quantity <= 0) {
        state.lines = state.lines.filter(line => line.id !== action.payload.id)
      }
    },
    clearCart(state) {
      state.lines = []
    },
    saveDraft(state, action: PayloadAction<Omit<CartDraft, 'lines'>>) {
      if (state.lines.length === 0) return
      state.drafts.unshift({ ...action.payload, lines: state.lines.map(line => ({ ...line })) })
    },
    restoreDraft(state, action: PayloadAction<string>) {
      const draft = state.drafts.find(candidate => candidate.id === action.payload)
      if (!draft) return
      state.lines = draft.lines.map(line => ({ ...line }))
      state.drafts = state.drafts.filter(candidate => candidate.id !== action.payload)
    },
  },
})

export const { addItem, changeQuantity, clearCart, saveDraft, restoreDraft } = cartSlice.actions
export default cartSlice.reducer
