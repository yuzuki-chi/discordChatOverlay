import type { Settings, RgbColor } from '../../shared/types'
import { SettingRow } from './ui/SettingRow'
import { ColorPicker } from './ui/ColorPicker'

interface ChatStyleSettingsProps {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

export function ChatStyleSettings({
  settings,
  onChange,
}: ChatStyleSettingsProps) {
  return (
    <div className='mt-4 border-t border-[#2c2d30] pt-3'>
      <h2 className='mb-2.5 text-xs font-semibold tracking-wider text-[#9a9b9d] uppercase'>
        チャットスタイル
      </h2>

      <ColorPicker
        label='チャット背景色'
        value={settings.chatBgColor}
        onChange={(chatBgColor: RgbColor) => onChange({ chatBgColor })}
      />

      <SettingRow label='背景の透明度'>
        <div className='flex items-center gap-2'>
          <input
            type='range'
            min={0}
            max={100}
            value={settings.chatBgOpacity}
            onChange={(e) =>
              onChange({ chatBgOpacity: parseInt(e.target.value, 10) })
            }
            className='w-20 accent-[#5865f2]'
          />
          <span className='w-8 text-right text-[11px] text-[#868686]'>
            {settings.chatBgOpacity}%
          </span>
        </div>
      </SettingRow>

      <ColorPicker
        label='文字色'
        value={settings.chatTextColor}
        onChange={(chatTextColor: RgbColor) => onChange({ chatTextColor })}
      />

      <label className='mb-2.5 flex cursor-pointer items-center gap-2'>
        <input
          type='checkbox'
          checked={settings.showSender}
          onChange={(e) => onChange({ showSender: e.target.checked })}
          className='h-4 w-4 accent-[#5865f2]'
        />
        <span className='text-[13px]'>投稿者名を表示</span>
      </label>

      <label className='flex cursor-pointer items-center gap-2'>
        <input
          type='checkbox'
          checked={settings.showAvatar}
          onChange={(e) => onChange({ showAvatar: e.target.checked })}
          className='h-4 w-4 accent-[#5865f2]'
        />
        <span className='text-[13px]'>投稿者アイコンを表示</span>
      </label>
    </div>
  )
}
