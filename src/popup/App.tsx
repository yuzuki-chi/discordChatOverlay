import { useExtension } from './hooks/useExtension'
import { DisplaySettings } from './components/DisplaySettings'
import { ChatStyleSettings } from './components/ChatStyleSettings'

export function App() {
  const { enabled, isDiscordPage, settings, toggle, updateSettings } = useExtension()

  if (!isDiscordPage) {
    return (
      <Shell>
        <StatusIndicator active={false} label='Discordページではありません' />
        <button
          disabled
          className='w-full cursor-not-allowed rounded-md bg-[#5865f2] px-4 py-2.5 text-[13px] font-semibold text-white opacity-50'
        >
          Discordを開いてください
        </button>
      </Shell>
    )
  }

  return (
    <Shell>
      <StatusIndicator active={enabled} label={enabled ? '有効' : '無効'} />

      <button
        onClick={toggle}
        className={`w-full cursor-pointer rounded-md px-4 py-2.5 text-[13px] font-semibold text-white transition-colors ${
          enabled
            ? 'bg-[#ed4245] hover:bg-[#c03537]'
            : 'bg-[#5865f2] hover:bg-[#4752c4]'
        }`}
      >
        {enabled ? '無効にする' : '有効にする'}
      </button>

      <DisplaySettings settings={settings} onChange={updateSettings} />
      <ChatStyleSettings settings={settings} onChange={updateSettings} />

      <p className='mt-3 text-[11px] leading-relaxed text-[#868686]'>
        Discordのチャンネルページを開いた状態でON/OFFを切り替えてください。
      </p>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className='w-70 bg-[#313338] p-4 font-sans text-[#dbdee1]'>
      <h1 className='mb-3 text-sm font-bold text-white'>
        Discord Chat Overlay
      </h1>
      {children}
    </div>
  )
}

function StatusIndicator({
  active,
  label,
}: {
  active: boolean
  label: string
}) {
  return (
    <div className='mb-4 flex items-center gap-2 text-[13px]'>
      <span
        className={`h-2 w-2 rounded-full transition-colors ${
          active ? 'bg-[#23a559]' : 'bg-[#ed4245]'
        }`}
      />
      <span>{label}</span>
    </div>
  )
}
