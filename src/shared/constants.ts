import type { Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  displayDuration: 6000,
  persist: false,
  displayOrder: 'top',
  bgEnabled: false,
  bgColor: { r: 88, g: 101, b: 242 },
  chatBgColor: { r: 0, g: 0, b: 0 },
  chatBgOpacity: 75,
  chatTextColor: { r: 255, g: 255, b: 255 },
  showSender: true,
  showAvatar: true,
}

export const DURATION_OPTIONS = [
  { value: 3000, label: '3秒' },
  { value: 5000, label: '5秒' },
  { value: 6000, label: '6秒' },
  { value: 10000, label: '10秒' },
  { value: 15000, label: '15秒' },
  { value: 20000, label: '20秒' },
  { value: 30000, label: '30秒' },
  { value: 60000, label: '60秒' },
] as const
