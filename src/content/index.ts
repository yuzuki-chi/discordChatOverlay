import type { Settings } from '../shared/types'
import { state } from './state'
import { startObserver, stopObserver, watchForContainerChanges } from './observer'
import {
  ensureOverlayContainer,
  removeOverlayContainer,
  updateOverlayMode,
  applyStylesToExisting,
} from './overlay'

function enable(): void {
  if (state.enabled) return
  state.enabled = true
  ensureOverlayContainer()
  startObserver()
  watchForContainerChanges()
  console.log('[DiscordOverlay] 拡張機能を有効化しました')
}

function disable(): void {
  state.enabled = false
  stopObserver()
  removeOverlayContainer()
  console.log('[DiscordOverlay] 拡張機能を無効化しました')
}

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.action === 'toggle') {
    state.enabled ? disable() : enable()
    sendResponse({ enabled: state.enabled })
  } else if (request.action === 'getStatus') {
    sendResponse({ enabled: state.enabled, settings: state.settings })
  } else if (request.action === 'updateSettings') {
    Object.assign(state.settings, request.settings as Partial<Settings>)
    updateOverlayMode()
    applyStylesToExisting()
    sendResponse({ settings: state.settings })
  }
  return true
})

chrome.storage.local.get(['enabled', 'settings'], (data) => {
  if (data.settings) {
    Object.assign(state.settings, data.settings as Partial<Settings>)
  }
  if (data.enabled) enable()
})
