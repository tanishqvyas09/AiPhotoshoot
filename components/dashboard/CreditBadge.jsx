import { Coins } from 'lucide-react'

export function CreditBadge({ credits }) {
  return (
    <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-full px-4 py-2">
      <Coins className="w-5 h-5 text-amber-600" />
      <span className="font-semibold text-amber-900">
        {credits} {credits === 1 ? 'Credit' : 'Credits'}
      </span>
    </div>
  )
}
