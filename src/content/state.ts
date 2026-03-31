import type { Settings } from "../shared/types"
import { DEFAULT_SETTINGS } from "../shared/constants"

export interface AppState {
  enabled: boolean
  observer: MutationObserver | null
  seenMessageIds: Set<string>
  containerEl: Element | null
  retryTimer: ReturnType<typeof setTimeout> | null
  settings: Settings
}

export const state: AppState = {
  enabled: false,
  observer: null,
  seenMessageIds: new Set(),
  containerEl: null,
  retryTimer: null,
  settings: { ...DEFAULT_SETTINGS },
}
