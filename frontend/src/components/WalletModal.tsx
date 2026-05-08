import { X, FlaskConical, Wallet, ExternalLink } from 'lucide-react'
import { useWeb3 } from '@/context/Web3Context'

interface Props {
  open: boolean
  onClose: () => void
}

export default function WalletModal({ open, onClose }: Props) {
  const { connectWallet, connectDemo, isConnecting } = useWeb3()

  if (!open) return null

  const handleMetaMask = async () => {
    await connectWallet()
    onClose()
  }

  const handleDemo = async () => {
    await connectDemo()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Connect Wallet</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {/* MetaMask Option */}
          <button
            onClick={handleMetaMask}
            disabled={isConnecting}
            className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all group disabled:opacity-50"
            style={{ background: '#141428', border: '1px solid rgba(255,255,255,0.08)' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(14,165,233,0.3)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(245,130,49,0.15)' }}>
              <svg viewBox="0 0 35 33" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M32.9 1L19.4 10.7l2.5-5.9L32.9 1z" fill="#E17726" stroke="#E17726" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2.1 1l13.4 9.8-2.4-5.9L2.1 1z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M28.2 23.5l-3.6 5.5 7.7 2.1 2.2-7.5-6.3-.1zM.5 23.6l2.2 7.5 7.7-2.1-3.6-5.5-6.3.1z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <div className="font-semibold text-white">MetaMask</div>
              <div className="text-xs text-white/40 mt-0.5">Connect your browser wallet</div>
            </div>
            <div className="ml-auto text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(34,197,94,0.1)', color: '#4ade80' }}>
              Recommended
            </div>
          </button>

          {/* Demo Mode Option */}
          <button
            onClick={handleDemo}
            disabled={isConnecting}
            className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all disabled:opacity-50"
            style={{ background: '#141428', border: '1px solid rgba(255,255,255,0.08)' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(234,179,8,0.3)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(234,179,8,0.1)' }}>
              <FlaskConical className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <div className="font-semibold text-white">Demo Mode</div>
              <div className="text-xs text-white/40 mt-0.5">Use Hardhat test account — no MetaMask needed</div>
            </div>
          </button>
        </div>

        {/* Info */}
        <div className="mt-4 p-3 rounded-xl text-xs text-white/40 text-center"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          Demo mode connects directly to your local Hardhat blockchain (localhost:8545) with 10,000 test ETH.
        </div>

        {/* Install link */}
        <div className="mt-4 text-center">
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 transition-colors"
          >
            Don't have MetaMask? Install it free <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  )
}
