import { state } from './state'
import { SELECTORS, parseMessageElement } from './parser'
import { showOverlayMessage } from './overlay'

function processNewMessage(
  msg: NonNullable<ReturnType<typeof parseMessageElement>>,
): void {
  if (!msg.id || state.seenMessageIds.has(msg.id)) return
  state.seenMessageIds.add(msg.id)

  if (state.seenMessageIds.size > 500) {
    const arr = [...state.seenMessageIds]
    state.seenMessageIds = new Set(arr.slice(arr.length - 300))
  }

  showOverlayMessage(msg)
}

/**
 * Discordのメッセージリストコンテナを取得する。
 * 実DOM: main.chatContent > div.messagesWrapper > div.scroller > div.scrollerContent > ol[data-list-id="chat-messages"]
 */
function findMessageListContainer(): Element | null {
  const list = document.querySelector('ol[data-list-id="chat-messages"]')
  if (list?.querySelector(SELECTORS.messageItem)) return list

  const listByRole = document.querySelector('[role="list"][data-list-id="chat-messages"]')
  if (listByRole?.querySelector(SELECTORS.messageItem)) return listByRole

  const firstMessage = document.querySelector(SELECTORS.messageItem)
  if (firstMessage) {
    const parent = firstMessage.parentElement
    if (parent) return parent
  }

  return null
}

function scanExistingMessages(): void {
  const container = findMessageListContainer()
  if (!container) return

  for (const el of container.querySelectorAll(SELECTORS.messageItem)) {
    const msg = parseMessageElement(el)
    if (msg?.id) state.seenMessageIds.add(msg.id)
  }
  console.log(`[DiscordOverlay] 既存メッセージ ${state.seenMessageIds.size} 件をスキップ登録`)
}

function handleMutations(mutations: MutationRecord[]): void {
  const pendingSet = new Set<Element>()

  for (const mutation of mutations) {
    if (mutation.type !== 'childList') continue
    for (const node of mutation.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue
      const el = node as Element

      const messageEls = el.matches?.(SELECTORS.messageItem)
        ? [el]
        : Array.from(el.querySelectorAll(SELECTORS.messageItem))

      for (const msgEl of messageEls) pendingSet.add(msgEl)
    }
  }

  if (pendingSet.size === 0) return

  const pending = Array.from(pendingSet)
  setTimeout(() => {
    for (const el of pending) {
      const msg = parseMessageElement(el)
      if (msg?.id) processNewMessage(msg)
    }
  }, 150)
}

export function startObserver(): void {
  state.observer?.disconnect()

  const container = findMessageListContainer()
  if (!container) {
    console.log('[DiscordOverlay] メッセージコンテナが見つかりません。リトライします...')
    state.retryTimer = setTimeout(startObserver, 2000)
    return
  }

  state.containerEl = container
  console.log('[DiscordOverlay] コンテナ検出:', container.className)
  scanExistingMessages()

  state.observer = new MutationObserver(handleMutations)
  state.observer.observe(container, { childList: true, subtree: true })
  console.log('[DiscordOverlay] メッセージ監視を開始しました')
}

export function stopObserver(): void {
  state.observer?.disconnect()
  state.observer = null

  if (state.retryTimer) {
    clearTimeout(state.retryTimer)
    state.retryTimer = null
  }

  state.seenMessageIds.clear()
  state.containerEl = null
  console.log('[DiscordOverlay] メッセージ監視を停止しました')
}

export function watchForContainerChanges(): void {
  const bodyObserver = new MutationObserver(() => {
    if (!state.enabled) return
    const current = findMessageListContainer()
    if (current && current !== state.containerEl) {
      console.log('[DiscordOverlay] チャンネル切り替えを検出。再接続します...')
      state.seenMessageIds.clear()
      startObserver()
    }
  })
  bodyObserver.observe(document.body, { childList: true, subtree: true })
}
