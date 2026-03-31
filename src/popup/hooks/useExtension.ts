import { useCallback, useEffect, useState } from 'react'
import type { Settings } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/constants'

function getActiveDiscordTab(): Promise<chrome.tabs.Tab | null> {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0]
      const url = tab?.url ?? ''
      resolve(
        url.includes('discord.com') ? tab : null
      )
    })
  })
}

function sendMessage(
  tabId: number,
  message: Record<string, unknown>,
): Promise<Record<string, unknown> | null> {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, message, (res) => {
      if (chrome.runtime.lastError || !res) {
        resolve(null)
      } else {
        resolve(res)
      }
    })
  })
}

interface UseExtensionReturn {
  enabled: boolean
  isDiscordPage: boolean
  settings: Settings
  toggle: () => Promise<void>
  updateSettings: (patch: Partial<Settings>) => void
}

export function useExtension(): UseExtensionReturn {
  const [enabled, setEnabled] = useState(false)
  const [isDiscordPage, setIsDiscordPage] = useState(true)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [tabId, setTabId] = useState<number | null>(null)

  useEffect(() => {
    (async () => {
      const tab = await getActiveDiscordTab()
      if (!tab?.id) {
        setIsDiscordPage(false)
        return
      }
      setTabId(tab.id)

      const res = await sendMessage(tab.id, { action: 'getStatus' })
      if (res) {
        setEnabled(!!res.enabled)
        if (res.settings) setSettings(res.settings as Settings)
      }
    })()

    chrome.storage.local.get(['settings'], (data) => {
      if (data.settings) {
        const stored = data.settings as Partial<Settings>
        setSettings((prev) => ({ ...prev, ...stored }))
      }
    })
  }, [])

  const toggle = useCallback(async () => {
    if (tabId == null) return
    const res = await sendMessage(tabId, { action: 'toggle' })
    if (res) {
      const next = !!res.enabled
      setEnabled(next)
      chrome.storage.local.set({ enabled: next })
    }
  }, [tabId])

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch }
        chrome.storage.local.set({ settings: next })
        if (tabId != null) {
          sendMessage(tabId, { action: 'updateSettings', settings: next })
        }
        return next
      })
    },
    [tabId],
  )

  return { enabled, isDiscordPage, settings, toggle, updateSettings }
}
