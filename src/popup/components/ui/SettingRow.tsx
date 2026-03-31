import type { ReactNode } from 'react'

interface SettingRowProps {
  label: string
  children: ReactNode
  className?: string
}

export function SettingRow({ label, children, className = 'mb-2.5' }: SettingRowProps) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <span className='text-[13px]'>{label}</span>
      {children}
    </div>
  )
}
