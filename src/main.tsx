import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import './index.css'
import App from './App.tsx'
import { store } from './store/store'

store.subscribe(() => {
  try {
    const state = store.getState()
    localStorage.setItem('guru-menu', JSON.stringify(state.menu.items))
    localStorage.setItem('guru-cart', JSON.stringify(state.cart.lines))
    localStorage.setItem('guru-drafts', JSON.stringify(state.cart.drafts))
    localStorage.setItem('guru-orders', JSON.stringify(state.orders.orders))
    localStorage.setItem('guru-settings', JSON.stringify(state.settings))
  } catch (error) {
    console.error('Could not save restaurant data in this browser.', error)
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
