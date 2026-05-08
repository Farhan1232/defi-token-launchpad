import { X, Download, Chrome, Globe } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
}

const steps = [
  { num: '1', text: 'Go to metamask.io/download in your browser' },
  { num: '2', text: 'Click "Install MetaMask for Chrome" (or Firefox/Brave)' },
  { num: '3', text: 'Add extension → Create a new wallet → Save your seed phrase' },
  { num: '4', text: 'Come back here and click "Connect Wallet"' },
]

export default function MetaMaskModal({ open, onClose }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-md rounded-2xl p-6"
        style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)' }}>

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">MetaMask Not Found</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-4 rounded-xl mb-5"
          style={{ background: 'rgba(245,130,49,0.08)', border: '1px solid rgba(245,130,49,0.2)' }}>
          <div className="text-3xl">🦊</div>
          <div>
            <div className="font-semibold text-white">Install MetaMask</div>
            <div className="text-xs text-white/50 mt-0.5">Free browser extension — takes 2 minutes</div>
          </div>
        </div>

        <div className="space-y-3 mb-5">
          {steps.map(s => (
            <div key={s.num} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                style={{ background: 'rgba(14,165,233,0.15)', color: '#38bdf8' }}>
                {s.num}
              </div>
              <p className="text-sm text-white/70">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noreferrer"
            className="btn-primary w-full flex items-center justify-center gap-2 no-underline"
            style={{ display: 'flex' }}
          >
            <Download className="w-4 h-4" /> Install MetaMask Free
          </a>
          <button onClick={onClose} className="btn-secondary w-full text-sm">
            I'll do it later
          </button>
        </div>

        <p className="text-center text-xs text-white/30 mt-4">
          MetaMask is used by 30M+ people. It's the industry standard Web3 wallet.
        </p>
      </div>
    </div>
  )
}
