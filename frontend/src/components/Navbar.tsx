import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Rocket, Coins, BarChart3, PlusCircle, Menu, X, Zap, FlaskConical } from 'lucide-react'
import { useWeb3 } from '@/context/Web3Context'
import WalletModal from '@/components/WalletModal'
import MetaMaskModal from '@/components/MetaMaskModal'
import clsx from 'clsx'

const navLinks = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/explore', label: 'Explore', icon: Coins },
  { to: '/create', label: 'Create Token', icon: PlusCircle },
  { to: '/staking', label: 'Staking', icon: Zap },
]

export default function Navbar() {
  const location = useLocation()
  const {
    account, balance, isConnecting, disconnectWallet,
    isCorrectNetwork, switchNetwork, isDemoMode,
    showMetaMaskModal, setShowMetaMaskModal,
  } = useWeb3()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showWalletModal, setShowWalletModal] = useState(false)

  const shortAddress = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null

  return (
    <>
      <nav className="border-b border-white/5 bg-dark-800/80 backdrop-blur-xl sticky top-0 z-40"
        style={{ background: 'rgba(15,15,26,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)' }}>
                <Rocket className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg gradient-text">DeFi Launchpad</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    location.pathname === to
                      ? 'text-sky-400'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  )}
                  style={location.pathname === to ? { background: 'rgba(14,165,233,0.1)' } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </div>

            {/* Wallet Area */}
            <div className="hidden md:flex items-center gap-3">
              {isDemoMode && (
                <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', color: '#facc15' }}>
                  <FlaskConical className="w-3 h-3" /> Demo Mode
                </span>
              )}
              {account && !isCorrectNetwork && (
                <button onClick={switchNetwork} className="text-xs px-3 py-1.5 rounded-lg transition-all"
                  style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', color: '#facc15' }}>
                  Wrong Network
                </button>
              )}
              {account ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 rounded-xl px-3 py-2"
                    style={{ background: '#1a1a35', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-sm font-mono text-white/80">{shortAddress}</span>
                    <span className="text-xs text-white/40 pl-2" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                      {balance} ETH
                    </span>
                  </div>
                  <button onClick={disconnectWallet} className="p-2 text-white/40 hover:text-white/70 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowWalletModal(true)}
                  disabled={isConnecting}
                  className="btn-primary text-sm py-2"
                >
                  {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>
              )}
            </div>

            {/* Mobile toggle */}
            <button className="md:hidden p-2 text-white/60 hover:text-white" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t px-4 py-3 space-y-1"
            style={{ borderColor: 'rgba(255,255,255,0.05)', background: '#0f0f1a' }}>
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  location.pathname === to ? 'text-sky-400' : 'text-white/60 hover:text-white hover:bg-white/5'
                )}
                style={location.pathname === to ? { background: 'rgba(14,165,233,0.1)' } : {}}>
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
            <div className="pt-2">
              {account ? (
                <div className="flex items-center justify-between rounded-xl px-3 py-2"
                  style={{ background: '#1a1a35', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-sm font-mono text-white/80">{shortAddress}</span>
                    {isDemoMode && <span className="text-xs text-yellow-400">(demo)</span>}
                  </div>
                  <button onClick={disconnectWallet} className="text-xs text-white/40">Disconnect</button>
                </div>
              ) : (
                <button onClick={() => { setShowWalletModal(true); setMobileOpen(false) }}
                  disabled={isConnecting} className="btn-primary w-full text-sm py-2">
                  {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      <WalletModal open={showWalletModal} onClose={() => setShowWalletModal(false)} />
      <MetaMaskModal open={showMetaMaskModal} onClose={() => setShowMetaMaskModal(false)} />
    </>
  )
}
