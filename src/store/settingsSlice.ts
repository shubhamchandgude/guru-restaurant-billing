import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type SettingsState = {
  restaurantName: string
  taxRate: number
}

const DEFAULT_RESTAURANT_NAME = 'GURU RESTAURANT'

const loadSettings = (): SettingsState => {
  try {
    const saved = localStorage.getItem('guru-settings')
    if (!saved) return { restaurantName: DEFAULT_RESTAURANT_NAME, taxRate: 5 }
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null) return { restaurantName: DEFAULT_RESTAURANT_NAME, taxRate: 5 }
    const settings = parsed as Partial<SettingsState>
    const savedName = typeof settings.restaurantName === 'string' ? settings.restaurantName.trim() : ''
    return {
      restaurantName: !savedName || savedName === 'The Food Point'
        ? DEFAULT_RESTAURANT_NAME
        : savedName,
      taxRate: typeof settings.taxRate === 'number' && Number.isFinite(settings.taxRate)
        ? Math.min(30, Math.max(0, settings.taxRate))
        : 5,
    }
  } catch {
    return { restaurantName: DEFAULT_RESTAURANT_NAME, taxRate: 5 }
  }
}

const initialState = loadSettings()

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    saveSettings(state, action: PayloadAction<SettingsState>) {
      state.restaurantName = action.payload.restaurantName.trim() || DEFAULT_RESTAURANT_NAME
      state.taxRate = Math.min(30, Math.max(0, Number.isFinite(action.payload.taxRate) ? action.payload.taxRate : 0))
    },
  },
})

export const { saveSettings } = settingsSlice.actions
export default settingsSlice.reducer
