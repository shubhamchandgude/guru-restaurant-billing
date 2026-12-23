import { Icon } from './Icon'

export type ViewName = 'Overview' | 'Menu' | 'Orders' | 'Customers' | 'Reports' | 'Settings'

type SidebarProps = {
  active: ViewName
  onChange: (view: ViewName) => void
}

const links: Array<{ label: ViewName; icon: string }> = [
  { label: 'Overview', icon: 'grid' },
  { label: 'Menu', icon: 'menu' },
  { label: 'Orders', icon: 'bag' },
  { label: 'Customers', icon: 'users' },
  { label: 'Reports', icon: 'chart' },
]

export function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <button className="brand" aria-label="GURU Restaurant Billing home" onClick={() => onChange('Overview')}>
        <span className="brand-mark">G</span>
      </button>
      <nav>
        {links.map(link => (
          <button
            key={link.label}
            className={active === link.label ? 'nav-item active' : 'nav-item'}
            title={link.label}
            aria-label={link.label}
            onClick={() => onChange(link.label)}
          >
            <Icon name={link.icon} />
          </button>
        ))}
      </nav>
      <button
        className={active === 'Settings' ? 'nav-item settings active' : 'nav-item settings'}
        title="Settings"
        aria-label="Settings"
        onClick={() => onChange('Settings')}
      >
        <Icon name="settings" />
      </button>
    </aside>
  )
}
