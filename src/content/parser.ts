import type { OverlayMessage } from "../shared/types"

/**
 * Discordのメッセージリストアイテム。
 * 実DOM: ol[data-list-id="chat-messages"] > li.messageListItem__5126c
 * クラス名はビルドごとにハッシュが変わるため [class*="..."] でマッチさせる。
 */
const MESSAGE_ITEM_SELECTOR = 'li[class*="messageListItem"]'

/** 返信引用ブロック（ここは本文に含めない） */
const REPLY_PREVIEW_SELECTOR =
  '[class*="repliedMessage"], [class*="blockquoteContainer"], [class*="quoteContainer"]'

export const SELECTORS = {
  /** メッセージ1件のルート要素（li） */
  messageItem: MESSAGE_ITEM_SELECTOR,
  /** メッセージ本文（id="message-content-..." または class に messageContent を含む） */
  messageContent: '[id^="message-content-"], [class*="messageContent"]',
  /** 投稿者名（classに username を含む span） */
  senderName: 'span[class*="username"]',
  /** メッセージ内のアバター画像 */
  avatarImg: 'img[class*="avatar"]',
  /** メッセージヘッダー（作者行） */
  messageHeader: 'h3[class*="header"], [class*="header_c19a55"]',
  /** 返信プレビュー（引用）を除いた本文用のラッパー */
  replyPreview: REPLY_PREVIEW_SELECTOR,
} as const

export function extractMessageId(el: Element): string | null {
  // li の id は "chat-messages-{channelId}-{messageId}" 形式
  const id = el.id
  if (id?.startsWith("chat-messages-")) return id
  const inner = el.querySelector('[data-list-item-id*="chat-messages___"]')
  const listItemId = inner?.getAttribute("data-list-item-id")
  if (listItemId) {
    // "chat-messages___chat-messages-{channelId}-{messageId}" → "chat-messages-{channelId}-{messageId}"
    const normalized = listItemId.replace(/^chat-messages___/, "")
    return normalized
  }
  return null
}

function findAvatarImgSrc(root: Element): string | null {
  const img = root.querySelector(SELECTORS.avatarImg) as HTMLImageElement | null
  if (img?.src) return img.src
  const anyImg = root.querySelector("img")
  return anyImg?.src ?? null
}

/**
 * 連続投稿時は直前の li からアバターを取得する（同じユーザーでDOMにアバターが出ないため）
 */
export function extractAvatarUrl(el: Element): string | null {
  const url = findAvatarImgSrc(el)
  if (url) return url
  const prev = el.previousElementSibling
  if (prev?.matches(SELECTORS.messageItem)) return findAvatarImgSrc(prev)
  return null
}

/**
 * 投稿者名を抽出する（Discordの username 表示）。
 * 連続投稿時は直前の li から取得する（同じユーザーでDOMに名前が出ないため）。
 */
export function extractSenderName(el: Element): string {
  const nameEl = el.querySelector(SELECTORS.senderName)
  if (nameEl?.textContent?.trim()) return nameEl.textContent.trim()

  const header = el.querySelector(SELECTORS.messageHeader)
  if (header) {
    const nameSpan = header.querySelector('span[class*="username"], span[class*="author"]')
    if (nameSpan?.textContent?.trim()) return nameSpan.textContent.trim()
    const firstSpan = header.querySelector("span")
    if (firstSpan?.textContent?.trim()) return firstSpan.textContent.trim()
  }

  const prev = el.previousElementSibling
  if (prev?.matches(SELECTORS.messageItem)) {
    const prevName = (() => {
      const n = prev.querySelector(SELECTORS.senderName)
      if (n?.textContent?.trim()) return n.textContent.trim()
      const h = prev.querySelector(SELECTORS.messageHeader)
      const s = h?.querySelector('span[class*="username"], span[class*="author"], span')
      return s?.textContent?.trim()
    })()
    if (prevName) return prevName
  }

  return "Unknown"
}

/**
 * メッセージ本文のみを取得（返信引用ブロックは含めない）
 */
function extractMessageText(contentEl: Element): string {
  const clone = contentEl.cloneNode(true) as Element
  for (const quote of clone.querySelectorAll(SELECTORS.replyPreview)) {
    quote.remove()
  }
  const text = clone.textContent?.trim()
  return text ?? ""
}

/**
 * Discordのメッセージ要素をパースして OverlayMessage に変換
 */
export function parseMessageElement(el: Element): OverlayMessage | null {
  const contentEl = el.querySelector(SELECTORS.messageContent)
  if (!contentEl) return null

  const text = extractMessageText(contentEl)
  if (!text) return null

  return {
    id: extractMessageId(el),
    sender: extractSenderName(el),
    avatarUrl: extractAvatarUrl(el),
    text,
    timestamp: Date.now(),
  }
}
