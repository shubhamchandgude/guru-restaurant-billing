import { useState } from 'react'
import type { CartLine } from '../data'
import { Icon } from './Icon'
import { formatRupees } from '../utils'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { completeCheckout, type Order } from '../store/ordersSlice'
import { clearCart, restoreDraft, saveDraft } from '../store/cartSlice'

type OrderPanelProps = {
  cart: CartLine[]
  onQuantity: (id: number, delta: number) => void
  onComplete: (order: Order) => void
}

export function OrderPanel({ cart, onQuantity, onComplete }: OrderPanelProps) {
  const dispatch = useAppDispatch()
  const taxRate = useAppSelector(state => state.settings.taxRate)
  const orders = useAppSelector(state => state.orders.orders)
  const drafts = useAppSelector(state => state.cart.drafts)
  const [orderType, setOrderType] = useState<'Dine in' | 'Take away'>('Dine in')
  const [tableNumber, setTableNumber] = useState('08')
  const [customer, setCustomer] = useState('')
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('Card')
  const [moreOpen, setMoreOpen] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = Math.round(subtotal * taxRate / 100)
  const total = subtotal + tax

  const completePayment = () => {
    if (cart.length === 0) return
    const largestOrderNumber = orders.reduce((largest, order) => {
      const number = Number(order.id.replace('ORD-', ''))
      return Number.isFinite(number) ? Math.max(largest, number) : largest
    }, 1000)
    const order: Order = {
      id: `ORD-${largestOrderNumber + 1}`,
      table: orderType === 'Dine in' ? `Table ${tableNumber}` : 'Takeaway',
      customer: customer.trim() || 'Walk-in',
      amount: total,
      status: 'Preparing',
      paymentMethod,
      createdAt: new Date().toISOString(),
      items: cart.reduce((sum, line) => sum + line.quantity, 0),
    }
    dispatch(completeCheckout({
      cart,
      id: order.id,
      table: order.table,
      customer: order.customer,
      paymentMethod,
      taxRate,
      createdAt: order.createdAt,
    }))
    dispatch(clearCart())
    setPaymentOpen(false)
    onComplete(order)
    setCustomer('')
  }

  const handleSaveDraft = () => {
    if (cart.length === 0) return
    dispatch(saveDraft({
      id: `DRAFT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      orderType,
      tableNumber,
      customer,
    }))
    dispatch(clearCart())
    setMoreOpen(false)
  }

  return (
    <aside className="order-panel">
      <div className="order-heading">
        <div>
          <p>Current order</p>
          <h2>{orderType === 'Dine in' ? `Table ${tableNumber}` : 'Takeaway order'}</h2>
        </div>
        <div className="popover-anchor">
          <button className="more-button" aria-label="Order actions" onClick={() => setMoreOpen(value => !value)}>•••</button>
          {moreOpen && (
            <div className="header-popover order-actions">
              <button disabled={cart.length === 0} onClick={() => { setPrintOpen(true); setMoreOpen(false) }}>Print kitchen ticket</button>
              <button disabled={cart.length === 0} onClick={handleSaveDraft}>Save as draft</button>
              {drafts.length > 0 && <strong>Saved drafts</strong>}
              {drafts.slice(0, 3).map((draft, index) => (
                <button key={draft.id} onClick={() => {
                  if (cart.length > 0 && !window.confirm('Replace the current order with this saved draft?')) return
                  dispatch(restoreDraft(draft.id))
                  setOrderType(draft.orderType)
                  setTableNumber(draft.tableNumber)
                  setCustomer(draft.customer)
                  setMoreOpen(false)
                }}>
                  Restore draft {index + 1}
                </button>
              ))}
              <button disabled={cart.length === 0} onClick={() => {
                if (window.confirm('Clear all items from this order?')) dispatch(clearCart())
                setMoreOpen(false)
              }}>Clear current order</button>
            </div>
          )}
        </div>
      </div>

      <div className="order-type">
        {(['Dine in', 'Take away'] as const).map(type => (
          <button key={type} className={orderType === type ? 'active' : ''} onClick={() => setOrderType(type)}>{type}</button>
        ))}
      </div>

      <div className="order-meta">
        {orderType === 'Dine in' && (
          <label>Table
            <select value={tableNumber} onChange={event => setTableNumber(event.target.value)}>
              {Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0')).map(table => (
                <option key={table} value={table}>Table {table}</option>
              ))}
            </select>
          </label>
        )}
        <label>Customer
          <input value={customer} onChange={event => setCustomer(event.target.value)} placeholder="Walk-in customer" />
        </label>
      </div>

      <div className="cart-list">
        {cart.length === 0 ? (
          <div className="empty-cart"><span>🛒</span><p>No items yet</p></div>
        ) : cart.map(item => (
          <div className="cart-item" key={item.id}>
            <div className="cart-thumb" style={{ background: item.color }}>{item.emoji}</div>
            <div className="cart-detail">
              <h3>{item.name}</h3>
              <p>{formatRupees(item.price)}</p>
            </div>
            <div className="quantity">
              <button onClick={() => onQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}><Icon name="minus" size={13}/></button>
              <span>{item.quantity}</span>
              <button onClick={() => onQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}><Icon name="plus" size={13}/></button>
            </div>
          </div>
        ))}
      </div>

      <div className="bill">
        <div><span>Subtotal</span><strong>{formatRupees(subtotal)}</strong></div>
        <div><span>Tax ({taxRate}%)</span><strong>{formatRupees(tax)}</strong></div>
        <div className="total"><span>Total</span><strong>{formatRupees(total)}</strong></div>
        <button className="checkout" onClick={() => setPaymentOpen(true)} disabled={cart.length === 0}>
          Proceed to payment
        </button>
      </div>

      {paymentOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Payment">
          <div className="payment-modal">
            <button className="modal-close" onClick={() => setPaymentOpen(false)}>×</button>
            <p className="modal-label">Record payment</p>
            <h2>{formatRupees(total)}</h2>
            <div className="payment-methods">
              {['Card', 'Cash', 'UPI'].map(method => (
                <button key={method} className={paymentMethod === method ? 'active' : ''} onClick={() => setPaymentMethod(method)}>{method}</button>
              ))}
            </div>
            <button className="payment-confirm" onClick={completePayment}>Confirm {paymentMethod} payment</button>
          </div>
        </div>
      )}
      {printOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Kitchen ticket">
          <div className="payment-modal ticket-modal">
            <button className="modal-close" onClick={() => setPrintOpen(false)}>×</button>
            <h2>Kitchen ticket</h2>
            <p>{orderType === 'Dine in' ? `Table ${tableNumber}` : 'Takeaway'} · {new Date().toLocaleString()}</p>
            <div className="ticket-lines">
              {cart.map(item => <div key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatRupees(item.price * item.quantity)}</strong></div>)}
            </div>
            <div className="ticket-total"><span>Subtotal</span><strong>{formatRupees(subtotal)}</strong></div>
            <button className="payment-confirm" onClick={() => window.print()}>Print ticket</button>
          </div>
        </div>
      )}
    </aside>
  )
}
