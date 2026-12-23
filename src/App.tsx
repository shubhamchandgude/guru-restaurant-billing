import { useState } from 'react'
import './App.css'
import { Sidebar, type ViewName } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { MenuCatalog } from './components/MenuCatalog'
import { OrderPanel } from './components/OrderPanel'
import { CustomersView, OrdersView, OverviewView, ReportsView, SettingsView } from './components/ManagementViews'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { addItem, changeQuantity, clearCart } from './store/cartSlice'
import { toggleAvailability as toggleMenuAvailability } from './store/menuSlice'
import type { Order } from './store/ordersSlice'
import { type ReportPeriod } from './utils'
import { isDemoSessionActive, signInWithDemoCredentials, signOutDemoSession } from './auth'
import { LoginScreen } from './components/LoginScreen'

function App() {
  const [authenticated, setAuthenticated] = useState(isDemoSessionActive)
  const [view, setView] = useState<ViewName>('Overview')
  const [search, setSearch] = useState('')
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>('Today')
  const dispatch = useAppDispatch()
  const items = useAppSelector(state => state.menu.items)
  const cart = useAppSelector(state => state.cart.lines)
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null)

  const toggleAvailability = (id: number) => {
    dispatch(toggleMenuAvailability(id))
  }

  const handleLogin = (email: string, password: string) => {
    const success = signInWithDemoCredentials(email, password)
    if (success) setAuthenticated(true)
    return success
  }

  const handleLogout = () => {
    signOutDemoSession()
    setAuthenticated(false)
  }

  if (!authenticated) return <LoginScreen onLogin={handleLogin} />

  return (
    <div className="app-shell">
      <Sidebar active={view} onChange={value => { setView(value); setSearch('') }} />
      <main className="workspace">
        <Topbar view={view} search={search} onSearch={setSearch} onLogout={handleLogout} />
        {view === 'Overview' && (
          <OverviewView
            items={items}
            onToggle={toggleAvailability}
            period={reportPeriod}
            onPeriodChange={setReportPeriod}
            onNavigate={setView}
            onNewOrder={() => {
              if (cart.length > 0 && !window.confirm('Start a new order? Items in the current order will be cleared.')) return
              dispatch(clearCart())
              setView('Menu')
            }}
          />
        )}
        {view === 'Menu' && <MenuCatalog search={search} onAdd={item => dispatch(addItem(item))} />}
        {view === 'Orders' && <OrdersView search={search} />}
        {view === 'Customers' && <CustomersView search={search} />}
        {view === 'Reports' && (
          <ReportsView
            period={reportPeriod}
            onPeriodChange={setReportPeriod}
            onNewOrder={() => {
              if (cart.length > 0 && !window.confirm('Start a new order? Items in the current order will be cleared.')) return
              dispatch(clearCart())
              setView('Menu')
            }}
          />
        )}
        {view === 'Settings' && <SettingsView />}
      </main>
      <OrderPanel
        cart={cart}
        onQuantity={(id, delta) => dispatch(changeQuantity({ id, delta }))}
        onComplete={setCompletedOrder}
      />

      {completedOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Payment complete">
          <div className="payment-modal success-modal">
            <button className="modal-close" onClick={() => setCompletedOrder(null)}>×</button>
            <div className="success-icon">✓</div>
            <h2>Payment recorded</h2>
            <p>{completedOrder.id} · {completedOrder.table} · {completedOrder.customer} · {completedOrder.paymentMethod}</p>
            <strong>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(completedOrder.amount)}</strong>
            <button className="payment-confirm" onClick={() => { setCompletedOrder(null); setSearch(''); setView('Menu') }}>Start new order</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
