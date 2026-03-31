import type { Settings, DisplayOrder, RgbColor } from '../../shared/types'
import { DURATION_OPTIONS } from '../../shared/constants'
import { SettingRow } from './ui/SettingRow'
import { ColorPicker } from './ui/ColorPicker'

const selectClass =
  'w-25 rounded border border-[#3e3f42] bg-[#2c2d30] px-2 py-1 text-xs text-[#d1d2d3] focus:border-[#5865f2] focus:outline-none'

interface DisplaySettingsProps {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

export function DisplaySettings({ settings, onChange }: DisplaySettingsProps) {
  return (
    <div className='mt-4 border-t border-[#2c2d30] pt-3'>
      <h2 className='mb-2.5 text-xs font-semibold tracking-wider text-[#9a9b9d] uppercase'>
        表示設定
      </h2>

      <label className='mb-2.5 flex cursor-pointer items-center gap-2'>
        <input
          type='checkbox'
          checked={settings.persist}
          onChange={(e) => onChange({ persist: e.target.checked })}
          className='h-4 w-4 accent-[#5865f2]'
        />
        <span className='text-[13px]'>メッセージを消さない</span>
      </label>

      {!settings.persist && (
        <SettingRow label='表示時間'>
          <select
            value={settings.displayDuration}
            onChange={(e) =>
              onChange({ displayDuration: parseInt(e.target.value, 10) })
            }
            className={selectClass}
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </SettingRow>
      )}

      <SettingRow label='表示の順番'>
        <select
          value={settings.displayOrder}
          onChange={(e) =>
            onChange({ displayOrder: e.target.value as DisplayOrder })
          }
          className={selectClass}
        >
          <option value='top'>上から</option>
          <option value='bottom'>下から</option>
        </select>
      </SettingRow>

      <label className='mb-2.5 flex cursor-pointer items-center gap-2'>
        <input
          type='checkbox'
          checked={settings.bgEnabled}
          onChange={(e) => onChange({ bgEnabled: e.target.checked })}
          className='h-4 w-4 accent-[#5865f2]'
        />
        <span className='text-[13px]'>背景色を有効にする</span>
      </label>

      {settings.bgEnabled && (
        <ColorPicker
          label='背景色'
          value={settings.bgColor}
          onChange={(bgColor: RgbColor) => onChange({ bgColor })}
          showRgb
        />
      )}
    </div>
  )
}
