import { useState } from 'react'
import { formatRupees, getPeriodLabel, ordersForPeriod, type ReportPeriod } from '../utils'
import type { MenuItem } from '../data'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { advanceStatus, type OrderStatus } from '../store/ordersSlice'
import { saveSettings } from '../store/settingsSlice'

type ViewProps = {
  items: MenuItem[]
  onToggle: (id: number) => void
}

type OverviewProps = ViewProps & {
  period: ReportPeriod
  onPeriodChange: (period: ReportPeriod) => void
  onNavigate: (view: 'Menu' | 'Orders' | 'Reports') => void
  onNewOrder: () => void
}

export function OverviewView({ items, onToggle, period, onPeriodChange, onNavigate, onNewOrder }: OverviewProps) {
  const dispatch = useAppDispatch()
  const orders = useAppSelector(state => state.orders.orders)
  const periodOrders = ordersForPeriod(orders, period)
  const activeCount = periodOrders.filter(order => order.status !== 'Completed').length
  const sales = periodOrders.reduce((sum, order) => sum + order.amount, 0)
  const displayedSales = sales
  const average = periodOrders.length ? Math.round(sales / periodOrders.length) : 0
  const displayedOrders = periodOrders.length

  return (
    <section className="management-view">
      <div className="overview-toolbar">
        <div className="filter-row period-filter">
          {(['Today', 'This week'] as const).map(value => (
            <button key={value} className={period === value ? 'active' : ''} onClick={() => onPeriodChange(value)}>{value}</button>
          ))}
        </div>
        <button className="primary-action" onClick={onNewOrder}>+ New order</button>
      </div>
      <p className="period-caption">{getPeriodLabel(period)}</p>

      <div className="stat-grid">
        <button className="stat-card" onClick={() => onNavigate('Reports')}>
          <span>{period === 'Today' ? "Today's" : 'Weekly'} sales</span>
          <strong>{formatRupees(displayedSales)}</strong>
          <small>{periodOrders.length} {periodOrders.length === 1 ? 'order' : 'orders'} in this period</small>
        </button>
        <button className="stat-card" onClick={() => onNavigate('Orders')}>
          <span>Total orders</span>
          <strong>{displayedOrders}</strong>
          <small>{activeCount} active now</small>
        </button>
        <button className="stat-card" onClick={() => onNavigate('Reports')}>
          <span>Average bill</span>
          <strong>{formatRupees(average)}</strong>
          <small>Across dine-in and takeaway</small>
        </button>
      </div>

      <div className="overview-columns">
        <div>
          <div className="overview-section-heading">
            <h2>Active orders</h2>
            <button onClick={() => onNavigate('Orders')}>View all</button>
          </div>
          <div className="active-orders">
            {orders.filter(order => order.status !== 'Completed').slice(0, 5).map(order => {
              return (
                <div className="active-order-row" key={order.id}>
                  <div><strong>{order.id}</strong><span>{order.table}</span></div>
                  <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
                  <button
                    className="advance-order"
                    onClick={() => dispatch(advanceStatus(order.id))}
                  >
                    {order.status === 'Preparing' ? 'Mark ready' : 'Mark completed'}
                  </button>
                </div>
              )
            })}
            {orders.every(order => order.status === 'Completed') && <p className="empty-list">No active orders right now.</p>}
          </div>
        </div>

        <div>
          <div className="overview-section-heading">
            <h2>Menu availability</h2>
            <button onClick={() => onNavigate('Menu')}>Manage</button>
          </div>
          <div className="availability-list">
            {items.map(item => (
              <div key={item.id}>
                <span>{item.emoji}</span>
                <strong>{item.name}</strong>
                <button
                  className={item.available ? 'toggle on' : 'toggle'}
                  onClick={() => onToggle(item.id)}
                  aria-label={`Mark ${item.name} ${item.available ? 'unavailable' : 'available'}`}
                  aria-pressed={item.available}
                >
                  <i />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function OrdersView({ search }: { search: string }) {
  const [filter, setFilter] = useState<'All' | OrderStatus>('All')
  const dispatch = useAppDispatch()
  const orders = useAppSelector(state => state.orders.orders)
  const normalizedSearch = search.trim().toLowerCase()
  const visible = orders.filter(order =>
    (filter === 'All' || order.status === filter) &&
    [order.id, order.table, order.customer, order.paymentMethod].some(value => value.toLowerCase().includes(normalizedSearch))
  )
  return (
    <section className="management-view">
      <div className="filter-row">
        {(['All', 'Preparing', 'Ready', 'Completed'] as const).map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}
      </div>
      <div className="data-table">
        <div className="table-head"><span>Order</span><span>Type</span><span>Amount</span><span>Status</span></div>
        {visible.map(order => (
          <div className="table-row" key={order.id}>
            <div className="order-cell"><strong>{order.id}</strong><small>{order.customer} · {order.items} items</small></div>
            <span>{order.table}</span>
            <span className="amount-cell">{formatRupees(order.amount)}<small>{order.paymentMethod} · {new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(new Date(order.createdAt))}</small></span>
            {order.status === 'Completed'
              ? <span className="status completed">Completed</span>
              : <button className={`status status-action ${order.status.toLowerCase()}`} onClick={() => dispatch(advanceStatus(order.id))}>
                  {order.status === 'Preparing' ? 'Mark ready' : 'Mark completed'}
                </button>}
          </div>
        ))}
        {visible.length === 0 && <p className="empty-list">No orders match these filters.</p>}
      </div>
    </section>
  )
}

export function CustomersView({ search }: { search: string }) {
  const orders = useAppSelector(state => state.orders.orders)
  const customers = Object.values(orders.reduce<Record<string, {
    name: string
    visits: number
    spent: number
    latest: string
  }>>((result, order) => {
    const name = order.customer.trim() || 'Walk-in'
    const key = name.toLowerCase()
    const current = result[key] ?? { name, visits: 0, spent: 0, latest: order.createdAt }
    current.visits += 1
    current.spent += order.amount
    if (new Date(order.createdAt) > new Date(current.latest)) current.latest = order.createdAt
    result[key] = current
    return result
  }, {})).filter(customer => customer.name.toLowerCase().includes(search.trim().toLowerCase()))
  const initials = (name: string) => name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return (
    <section className="management-view">
      <h2>Customers from orders ({customers.length})</h2>
      <div className="customer-list">
        {customers.map(customer => (
          <div key={customer.name}>
            <div className="customer-avatar">{initials(customer.name)}</div>
            <strong>{customer.name}</strong>
            <span>{customer.visits} {customer.visits === 1 ? 'order' : 'orders'}</span>
            <b>{formatRupees(customer.spent)}</b>
          </div>
        ))}
        {customers.length === 0 && <p className="empty-list">{search ? 'No customers match your search.' : 'Customers will appear here after their first order.'}</p>}
      </div>
    </section>
  )
}

export function ReportsView({
  period,
  onPeriodChange,
  onNewOrder,
}: {
  period: ReportPeriod
  onPeriodChange: (period: ReportPeriod) => void
  onNewOrder: () => void
}) {
  const orders = useAppSelector(state => state.orders.orders)
  const periodOrders = ordersForPeriod(orders, period)
  const totalSales = periodOrders.reduce((sum, order) => sum + order.amount, 0)
  const average = periodOrders.length ? Math.round(totalSales / periodOrders.length) : 0
  const chartData = period === 'Today'
    ? Array.from({ length: 6 }, (_, index) => {
        const startHour = index * 4
        const endHour = startHour + 4
        const bucketOrders = periodOrders.filter(order => {
          const hour = new Date(order.createdAt).getHours()
          return hour >= startHour && hour < endHour
        })
        return {
          label: `${String(startHour).padStart(2, '0')}-${String(endHour).padStart(2, '0')}`,
          sales: bucketOrders.reduce((sum, order) => sum + order.amount, 0),
          count: bucketOrders.length,
        }
      })
    : (() => {
        const weekStart = new Date()
        weekStart.setHours(0, 0, 0, 0)
        weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
        return Array.from({ length: 7 }, (_, index) => {
          const date = new Date(weekStart)
          date.setDate(weekStart.getDate() + index)
          const dayOrders = periodOrders.filter(order => {
            const created = new Date(order.createdAt)
            return created.getFullYear() === date.getFullYear() &&
              created.getMonth() === date.getMonth() &&
              created.getDate() === date.getDate()
          })
          return {
            label: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date),
            sales: dayOrders.reduce((sum, order) => sum + order.amount, 0),
            count: dayOrders.length,
          }
        })
      })()
  const maxSales = Math.max(1, ...chartData.map(point => point.sales))
  return (
    <section className="management-view">
      <div className="report-toolbar">
        <div>
          <h2>Sales report</h2>
          <p className="period-caption">{getPeriodLabel(period)}</p>
        </div>
        <div className="filter-row period-filter">
          {(['Today', 'This week'] as const).map(value => (
            <button key={value} className={period === value ? 'active' : ''} onClick={() => onPeriodChange(value)}>{value}</button>
          ))}
        </div>
      </div>
      <div className="report-summary">
        <div><span>Sales collected</span><strong>{formatRupees(totalSales)}</strong></div>
        <div><span>Orders</span><strong>{periodOrders.length}</strong></div>
        <div><span>Average order</span><strong>{formatRupees(average)}</strong></div>
      </div>
      <h3 className="chart-title">{period === 'Today' ? 'Sales by time of day' : 'Sales by day'}</h3>
      <div className="chart-card">
        {periodOrders.length === 0
          ? <div className="report-empty">
              <p>No orders recorded for {period === 'Today' ? 'today' : 'this week'} yet.</p>
              <button className="primary-action" onClick={onNewOrder}>Create an order</button>
            </div>
          : <div className="chart-bars">
              {chartData.map(point => (
                <div
                  key={point.label}
                  title={`${point.label}: ${formatRupees(point.sales)} · ${point.count} ${point.count === 1 ? 'order' : 'orders'}`}
                >
                  <i style={{ height: `${point.sales ? Math.max(4, point.sales / maxSales * 100) : 0}%` }}/>
                  <span>{point.label}</span>
                </div>
              ))}
            </div>}
      </div>
    </section>
  )
}

export function SettingsView() {
  const dispatch = useAppDispatch()
  const currentSettings = useAppSelector(state => state.settings)
  const [restaurantName, setRestaurantName] = useState(currentSettings.restaurantName)
  const [tax, setTax] = useState(String(currentSettings.taxRate))
  const [saved, setSaved] = useState(false)
  return (
    <section className="management-view">
      <h2>Restaurant settings</h2>
      <form className="settings-form" onSubmit={event => {
        event.preventDefault()
        dispatch(saveSettings({ restaurantName: restaurantName.trim(), taxRate: Number(tax) }))
        setSaved(true)
      }}>
        <label>Restaurant name<input required value={restaurantName} onChange={event => { setRestaurantName(event.target.value); setSaved(false) }}/></label>
        <label>Tax rate (%)<input required type="number" min="0" max="30" step="0.1" value={tax} onChange={event => { setTax(event.target.value); setSaved(false) }}/></label>
        <button type="submit">Save changes</button>
        {saved && <p className="saved-message">Settings saved successfully.</p>}
      </form>
    </section>
  )
}
