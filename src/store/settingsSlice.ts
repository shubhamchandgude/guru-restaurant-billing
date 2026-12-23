import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type SettingsState = {
  restaurantName: string
  taxRate: number
}

const loadSettings = (): SettingsState => {
  try {
    const saved = localStorage.getItem('guru-settings')
    if (!saved) return { restaurantName: 'The Food Point', taxRate: 5 }
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null) return { restaurantName: 'The Food Point', taxRate: 5 }
    const settings = parsed as Partial<SettingsState>
    return {
      restaurantName: typeof settings.restaurantName === 'string' && settings.restaurantName.trim()
        ? settings.restaurantName.trim()
        : 'The Food Point',
      taxRate: typeof settings.taxRate === 'number' && Number.isFinite(settings.taxRate)
        ? Math.min(30, Math.max(0, settings.taxRate))
        : 5,
    }
  } catch {
    return { restaurantName: 'The Food Point', taxRate: 5 }
  }
}

const initialState = loadSettings()

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    saveSettings(state, action: PayloadAction<SettingsState>) {
      state.restaurantName = action.payload.restaurantName.trim() || 'The Food Point'
      state.taxRate = Math.min(30, Math.max(0, Number.isFinite(action.payload.taxRate) ? action.payload.taxRate : 0))
    },
  },
})

export const { saveSettings } = settingsSlice.actions
export default settingsSlice.reducer
