import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Rocket, Coins, Zap, Shield, TrendingUp, ArrowRight, Globe, Lock, BarChart3 } from 'lucide-react'
import StatCard from '@/components/StatCard'
import WalletModal from '@/components/WalletModal'
import { useWeb3 } from '@/context/Web3Context'

const DEMO_TOKENS = [
  { name: 'PepeChain', symbol: 'PEPE', supply: '1,000,000,000', creator: '0xf39F...2266', age: '2h ago' },
  { name: 'MoonRocket', symbol: 'MOON', supply: '500,000,000', creator: '0x7099...8E4e', age: '5h ago' },
  { name: 'DeFi King', symbol: 'DFK', supply: '21,000,000', creator: '0x3C44...9c52', age: '1d ago' },
  { name: 'ShibaDao', symbol: 'SDAO', supply: '100,000,000,000', creator: '0x90F7...1ab7', age: '2d ago' },
]

const features = [
  { icon: Rocket, title: 'Token Factory', desc: 'Deploy your own ERC-20 token in under 60 seconds. No coding required.' },
  { icon: Zap, title: 'Staking Pools', desc: 'Stake tokens and earn passive yield with our automated reward distribution.' },
  { icon: Shield, title: 'Audited Contracts', desc: 'All smart contracts are open-source, battle-tested, and secured.' },
  { icon: Globe, title: 'Multi-Chain Ready', desc: 'Deploy on Ethereum, Polygon, BNB Chain, and more.' },
  { icon: Lock, title: 'Non-Custodial', desc: 'You hold your keys. We never touch your funds.' },
  { icon: TrendingUp, title: 'Real-Time Analytics', desc: 'Track TVL, volume, holders, and token performance live.' },
]

export default function HomePage() {
  const { account } = useWeb3()
  const [showWalletModal, setShowWalletModal] = useState(false)

  return (
    <>
    <WalletModal open={showWalletModal} onClose={() => setShowWalletModal(false)} />
    <div className="hero-bg">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 tag mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse" />
          Live on Hardhat Local Network
        </div>
        <h1 className="text-5xl sm:text-7xl font-extrabold leading-tight mb-6">
          Launch Your Token<br />
          <span className="gradient-text">On The Blockchain</span>
        </h1>
        <p className="text-lg text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
          The most powerful DeFi launchpad. Create ERC-20 tokens, run presales,
          set up staking pools, and grow your community — all in one platform.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          {account ? (
            <Link to="/create" className="btn-primary flex items-center gap-2 text-base">
              Create Token <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <button onClick={() => setShowWalletModal(true)} className="btn-primary flex items-center gap-2 text-base">
              Connect Wallet <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <Link to="/explore" className="btn-secondary flex items-center gap-2 text-base">
            Explore Tokens
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Tokens Created" value="2,847" icon={Rocket} color="blue" trend="+12%" />
          <StatCard label="Total Value Locked" value="$4.2M" icon={Lock} color="purple" trend="+8%" />
          <StatCard label="Active Stakers" value="1,204" icon={Zap} color="green" trend="+21%" />
          <StatCard label="Avg APY" value="142%" icon={TrendingUp} color="orange" />
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Everything You Need to Launch</h2>
          <p className="text-white/50">Professional-grade DeFi tools without the complexity</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card card-shine group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center mb-4 group-hover:from-primary-500/30 group-hover:to-accent-500/30 transition-all">
                <Icon className="w-5 h-5 text-primary-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Tokens */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Recently Launched</h2>
          <Link to="/explore" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_TOKENS.map((token) => (
            <div key={token.symbol} className="card card-shine cursor-pointer hover:border-primary-500/30">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-sm font-bold">
                  {token.symbol[0]}
                </div>
                <span className="text-xs text-white/30">{token.age}</span>
              </div>
              <div className="font-semibold text-white">{token.name}</div>
              <div className="text-sm text-primary-400 font-mono mb-2">${token.symbol}</div>
              <div className="text-xs text-white/40">Supply: {token.supply}</div>
              <div className="text-xs text-white/30 font-mono mt-1">{token.creator}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="relative rounded-3xl overflow-hidden border border-primary-500/20 bg-gradient-to-r from-primary-900/40 to-accent-600/20 p-12 text-center">
          <div className="absolute inset-0 bg-gradient-radial from-primary-500/10 via-transparent to-transparent" />
          <BarChart3 className="w-12 h-12 text-primary-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Ready to Launch Your Token?</h2>
          <p className="text-white/50 mb-8 max-w-md mx-auto">Join thousands of projects that trust DeFi Launchpad to deploy and manage their tokens.</p>
          <Link to="/create" className="btn-primary inline-flex items-center gap-2">
            Get Started for Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
    </>
  )
}
