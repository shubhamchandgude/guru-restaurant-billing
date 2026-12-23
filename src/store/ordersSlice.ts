import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CartLine } from '../data'

export type OrderStatus = 'Preparing' | 'Ready' | 'Completed'

export type Order = {
  id: string
  table: string
  customer: string
  amount: number
  status: OrderStatus
  paymentMethod: string
  createdAt: string
  items: number
}

type OrdersState = { orders: Order[] }

const loadOrders = (): Order[] => {
  try {
    const saved = localStorage.getItem('guru-orders')
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed.flatMap((entry): Order[] => {
      if (typeof entry !== 'object' || entry === null) return []
      const order = entry as Partial<Order>
      if (typeof order.id !== 'string' || typeof order.amount !== 'number') return []
      const date = typeof order.createdAt === 'string' && !Number.isNaN(Date.parse(order.createdAt))
        ? order.createdAt
        : new Date().toISOString()
      const status: OrderStatus = order.status === 'Ready' || order.status === 'Completed' ? order.status : 'Preparing'
      return [{
        id: order.id,
        table: typeof order.table === 'string' ? order.table : 'Takeaway',
        customer: typeof order.customer === 'string' && order.customer.trim() ? order.customer : 'Walk-in',
        amount: Math.max(0, order.amount),
        status,
        paymentMethod: typeof order.paymentMethod === 'string' ? order.paymentMethod : 'Cash',
        createdAt: date,
        items: typeof order.items === 'number' ? order.items : 0,
      }]
    })
  } catch {
    return []
  }
}

const initialState: OrdersState = { orders: loadOrders() }

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    advanceStatus(state, action: PayloadAction<string>) {
      const order = state.orders.find(candidate => candidate.id === action.payload)
      if (!order) return
      if (order.status === 'Preparing') order.status = 'Ready'
      else if (order.status === 'Ready') order.status = 'Completed'
    },
    completeCheckout(state, action: PayloadAction<{
      cart: CartLine[]
      id: string
      table: string
      customer: string
      paymentMethod: string
      taxRate: number
      createdAt: string
    }>) {
      const subtotal = action.payload.cart.reduce((sum, line) => sum + line.price * line.quantity, 0)
      const tax = Math.round(subtotal * action.payload.taxRate / 100)
      state.orders.unshift({
        id: action.payload.id,
        table: action.payload.table,
        customer: action.payload.customer,
        amount: subtotal + tax,
        status: 'Preparing',
        paymentMethod: action.payload.paymentMethod,
        createdAt: action.payload.createdAt,
        items: action.payload.cart.reduce((sum, line) => sum + line.quantity, 0),
      })
    },
  },
})

export const { advanceStatus, completeCheckout } = ordersSlice.actions
export default ordersSlice.reducer
