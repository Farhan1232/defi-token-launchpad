import { FlaskConical, X } from 'lucide-react'
import { useState } from 'react'
import { useWeb3 } from '@/context/Web3Context'

export default function DemoBanner() {
  const { isDemoMode } = useWeb3()
  const [dismissed, setDismissed] = useState(false)

  if (!isDemoMode || dismissed) return null

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
      style={{ background: 'rgba(234,179,8,0.08)', borderBottom: '1px solid rgba(234,179,8,0.2)' }}>
      <div className="flex items-center gap-2 text-yellow-400">
        <FlaskConical className="w-4 h-4 shrink-0" />
        <span>
          <strong>Demo Mode active</strong> — Using Hardhat test account with 10,000 ETH.
          Real transactions hit your local blockchain. Install MetaMask for production use.
        </span>
      </div>
      <button onClick={() => setDismissed(true)} className="text-yellow-400/60 hover:text-yellow-400 transition-colors shrink-0">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
