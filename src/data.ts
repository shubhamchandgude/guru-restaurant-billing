export type MenuItem = {
  id: number
  name: string
  category: string
  price: number
  emoji: string
  color: string
  available: boolean
}

export type CartLine = MenuItem & { quantity: number }

export const menuItems: MenuItem[] = [
  { id: 1, name: 'Classic Burger', category: 'Burger', price: 249, emoji: '🍔', color: '#f4c9a2', available: true },
  { id: 2, name: 'Margherita Pizza', category: 'Pizza', price: 399, emoji: '🍕', color: '#efb58c', available: true },
  { id: 3, name: 'Creamy Alfredo', category: 'Pasta', price: 329, emoji: '🍝', color: '#eadca8', available: true },
  { id: 4, name: 'Caesar Salad', category: 'Salad', price: 229, emoji: '🥗', color: '#a8c39b', available: true },
  { id: 5, name: 'Chicken Sandwich', category: 'Burger', price: 279, emoji: '🥪', color: '#d8b09a', available: true },
  { id: 6, name: 'French Fries', category: 'Sides', price: 149, emoji: '🍟', color: '#edb84a', available: true },
  { id: 7, name: 'Cold Coffee', category: 'Drinks', price: 179, emoji: '🥤', color: '#bc9676', available: true },
  { id: 8, name: 'Chocolate Cake', category: 'Dessert', price: 199, emoji: '🍰', color: '#be806d', available: true },
  { id: 9, name: 'Pepperoni Pizza', category: 'Pizza', price: 449, emoji: '🍕', color: '#d89a76', available: true },
  { id: 10, name: 'Fresh Lime Soda', category: 'Drinks', price: 129, emoji: '🥤', color: '#bdd38a', available: true },
]

export const categories = ['All', 'Pizza', 'Burger', 'Pasta', 'Salad', 'Sides', 'Drinks', 'Dessert']
