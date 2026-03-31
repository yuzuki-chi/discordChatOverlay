import type { RgbColor } from '../../../shared/types'
import { rgbToHex, hexToRgb } from '../../lib/color'

interface ColorPickerProps {
  label: string
  value: RgbColor
  onChange: (color: RgbColor) => void
  showRgb?: boolean
}

export function ColorPicker({
  label,
  value,
  onChange,
  showRgb = false,
}: ColorPickerProps) {
  return (
    <div className='mb-2.5 flex items-center justify-between'>
      <span className='text-[13px]'>{label}</span>
      <div className='flex items-center gap-2'>
        <input
          type='color'
          value={rgbToHex(value)}
          onChange={(e) => onChange(hexToRgb(e.target.value))}
          className='h-7 w-7 cursor-pointer rounded border border-[#3e3f42] bg-transparent p-0'
        />
        {showRgb && (
          <span className='text-[11px] text-[#868686]'>
            R{value.r} G{value.g} B{value.b}
          </span>
        )}
      </div>
    </div>
  )
}
