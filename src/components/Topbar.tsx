import { useState } from 'react'
import { Icon } from './Icon'
import type { ViewName } from './Sidebar'
import { useAppSelector } from '../store/hooks'
import { DEMO_CREDENTIALS } from '../auth'

type TopbarProps = {
  view: ViewName
  search: string
  onSearch: (value: string) => void
  onLogout: () => void
}

export function Topbar({ view, search, onSearch, onLogout }: TopbarProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const orders = useAppSelector(state => state.orders.orders)
  const menuItems = useAppSelector(state => state.menu.items)
  const activeOrders = orders.filter(order => order.status !== 'Completed')
  const unavailableItems = menuItems.filter(item => !item.available)
  const restaurantName = useAppSelector(state => state.settings.restaurantName)
  const searchable = view === 'Menu' || view === 'Orders' || view === 'Customers'
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">{new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
        <h1>{view === 'Overview' ? `${greeting}, Chef!` : view}</h1>
      </div>
      <div className="header-actions">
        {searchable && <label className="search-box">
          <Icon name="search" size={17} />
          <input value={search} onChange={event => onSearch(event.target.value)} placeholder={`Search ${view.toLowerCase()}...`} />
          {search && <button className="search-clear" onClick={() => onSearch('')} aria-label="Clear search">×</button>}
        </label>}
        <div className="popover-anchor">
          <button className="icon-button" title="Notifications" aria-label="Notifications" onClick={() => { setNotificationsOpen(value => !value); setProfileOpen(false) }}>
            <Icon name="bell" />
            {(activeOrders.length > 0 || unavailableItems.length > 0) && <span className="notification-dot"/>}
          </button>
          {notificationsOpen && (
            <div className="header-popover notifications">
              <strong>Notifications</strong>
              {activeOrders.length === 0 && unavailableItems.length === 0 && <p>You're all caught up.</p>}
              {activeOrders.map(order => <p key={order.id}>{order.id} · {order.table} is {order.status.toLowerCase()}.</p>)}
              {unavailableItems.map(item => <p key={item.id}>{item.name} is marked unavailable.</p>)}
            </div>
          )}
        </div>
        <div className="popover-anchor">
          <button className="avatar" aria-label="Open user profile menu" onClick={() => { setProfileOpen(value => !value); setNotificationsOpen(false) }}>
            <Icon name="user" size={20} />
          </button>
          {profileOpen && (
            <div className="header-popover profile">
              <strong>{restaurantName}</strong>
              <p>Signed in as {DEMO_CREDENTIALS.email}</p>
              <button onClick={() => { setProfileOpen(false); onLogout() }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
