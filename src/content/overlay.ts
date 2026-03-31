import type { OverlayMessage } from "../shared/types"
import { DEFAULT_SETTINGS } from "../shared/constants"
import { state } from "./state"

let overlayContainer: HTMLElement | null = null

function escapeHtml(str: string): string {
  const d = document.createElement("div")
  d.textContent = str
  return d.innerHTML
}

export function ensureOverlayContainer(): void {
  if (overlayContainer && document.body.contains(overlayContainer)) return
  overlayContainer = document.createElement("div")
  overlayContainer.id = "discord-chat-overlay"
  updateOverlayMode()
  document.body.appendChild(overlayContainer)
}

export function removeOverlayContainer(): void {
  overlayContainer?.remove()
  overlayContainer = null
}

export function updateOverlayMode(): void {
  if (!overlayContainer) return
  const { settings } = state

  overlayContainer.classList.toggle("overlay--persist", !!settings.persist)
  overlayContainer.classList.toggle(
    "overlay--bottom",
    settings.displayOrder === "bottom",
  )

  if (settings.bgEnabled && settings.bgColor) {
    const { r, g, b } = settings.bgColor
    overlayContainer.style.backgroundColor = `rgb(${r}, ${g}, ${b})`
    overlayContainer.classList.add("overlay--bg")
  } else {
    overlayContainer.style.backgroundColor = ""
    overlayContainer.classList.remove("overlay--bg")
  }
}

export function showOverlayMessage(msg: OverlayMessage): void {
  ensureOverlayContainer()
  const el = document.createElement("div")
  el.className = "overlay-message"

  const s = state.settings

  const { r: br, g: bg, b: bb } = s.chatBgColor ?? DEFAULT_SETTINGS.chatBgColor
  const opacity = (s.chatBgOpacity ?? DEFAULT_SETTINGS.chatBgOpacity) / 100
  el.style.background = `rgba(${br}, ${bg}, ${bb}, ${opacity})`

  const { r: tr, g: tg, b: tb } = s.chatTextColor ?? DEFAULT_SETTINGS.chatTextColor
  el.style.color = `rgb(${tr}, ${tg}, ${tb})`

  let html = ""

  if (s.showAvatar !== false) {
    html += msg.avatarUrl
      ? `<img class="overlay-avatar" src="${escapeHtml(msg.avatarUrl)}" alt="" />`
      : `<span class="overlay-avatar overlay-avatar--placeholder"></span>`
  }

  if (s.showSender !== false) {
    html += `<span class="overlay-sender">${escapeHtml(msg.sender)}</span> `
  }

  html += escapeHtml(msg.text)
  el.innerHTML = html

  overlayContainer!.appendChild(el)
  requestAnimationFrame(() => el.classList.add("overlay-message--visible"))

  if (!s.persist) {
    const duration = s.displayDuration || DEFAULT_SETTINGS.displayDuration
    setTimeout(() => {
      el.classList.remove("overlay-message--visible")
      el.classList.add("overlay-message--exit")
      el.addEventListener("transitionend", () => el.remove(), { once: true })
      setTimeout(() => el.remove(), 1000)
    }, duration)
  }
}

export function applyStylesToExisting(): void {
  if (!overlayContainer) return
  const s = state.settings

  const { r: br, g: bg, b: bb } = s.chatBgColor ?? DEFAULT_SETTINGS.chatBgColor
  const opacity = (s.chatBgOpacity ?? DEFAULT_SETTINGS.chatBgOpacity) / 100
  const bgVal = `rgba(${br}, ${bg}, ${bb}, ${opacity})`

  const { r: tr, g: tg, b: tb } = s.chatTextColor ?? DEFAULT_SETTINGS.chatTextColor
  const colorVal = `rgb(${tr}, ${tg}, ${tb})`

  for (const el of overlayContainer.querySelectorAll<HTMLElement>(
    ".overlay-message",
  )) {
    el.style.background = bgVal
    el.style.color = colorVal

    for (const av of el.querySelectorAll<HTMLElement>(
      ".overlay-avatar, .overlay-avatar--placeholder",
    )) {
      av.style.display = s.showAvatar !== false ? "" : "none"
    }
    for (const sn of el.querySelectorAll<HTMLElement>(".overlay-sender")) {
      sn.style.display = s.showSender !== false ? "" : "none"
    }
  }
}
