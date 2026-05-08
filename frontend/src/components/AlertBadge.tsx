'use client'

import { clsx } from 'clsx'

interface AlertBadgeProps {
  severity: 'low' | 'medium' | 'high' | 'critical'
  children: React.ReactNode
}

const severityClasses = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
}

export default function AlertBadge({ severity, children }: AlertBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        severityClasses[severity]
      )}
    >
      {children}
    </span>
  )
}
