import { useMemo, useState } from 'react'
import { categories, type MenuItem } from '../data'
import { Icon } from './Icon'
import { formatRupees } from '../utils'
import { useAppSelector } from '../store/hooks'

type MenuCatalogProps = {
  search: string
  onAdd: (item: MenuItem) => void
}

export function MenuCatalog({ search, onAdd }: MenuCatalogProps) {
  const [category, setCategory] = useState('All')
  const items = useAppSelector(state => state.menu.items)
  const filtered = useMemo(() => items.filter(item =>
    (category === 'All' || item.category === category) &&
    item.name.toLowerCase().includes(search.toLowerCase())
  ), [category, search, items])

  return (
    <section className="menu-section">
      <div className="section-heading">
        <h2>Menu</h2>
        <button className="text-button" onClick={() => setCategory('All')}>View all</button>
      </div>
      <div className="categories">
        {categories.map(item => (
          <button key={item} className={category === item ? 'category active' : 'category'} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="menu-grid">
        {filtered.map(item => (
          <button
            className={item.available ? 'menu-card' : 'menu-card unavailable'}
            key={item.id}
            onClick={() => item.available && onAdd(item)}
            disabled={!item.available}
          >
            <div className="food-art" style={{ background: item.color }}>
              <span>{item.emoji}</span>
              {!item.available
                ? <span className="sold-out">Unavailable</span>
                : <span className="add-circle"><Icon name="plus" size={17} /></span>}
            </div>
            <div className="food-info">
              <h3>{item.name}</h3>
              <p>{item.category}</p>
              <strong>{formatRupees(item.price)}</strong>
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 && <div className="no-results"><span>🍽️</span><p>No menu items match your search.</p></div>}
    </section>
  )
}
