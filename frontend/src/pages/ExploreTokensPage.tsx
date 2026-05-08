import { useState, useEffect, useCallback } from 'react'
import { Search, Rocket, ExternalLink, RefreshCw } from 'lucide-react'
import { useWeb3 } from '@/context/Web3Context'
import { formatUnits } from 'ethers'
import clsx from 'clsx'

interface Token {
  tokenAddress: string
  name: string
  symbol: string
  totalSupply: bigint
  decimals: number
  logoUrl: string
  website: string
  description: string
  creator: string
  createdAt: bigint
}

const DEMO_TOKENS: Token[] = [
  { tokenAddress: '0x5FbDB...0aa3', name: 'DeFi Launchpad Token', symbol: 'DLT', totalSupply: BigInt('1000000000000000000000000'), decimals: 18, logoUrl: '', website: '', description: 'Native token', creator: '0xf39F...2266', createdAt: BigInt(Math.floor(Date.now()/1000) - 3600) },
  { tokenAddress: '0xAbC1...ef23', name: 'PepeChain', symbol: 'PEPE', totalSupply: BigInt('1000000000000000000000000000'), decimals: 18, logoUrl: '', website: 'https://pepe.io', description: 'Community meme token', creator: '0x9876...dead', createdAt: BigInt(Math.floor(Date.now()/1000) - 7200) },
  { tokenAddress: '0xDef2...ab56', name: 'MoonRocket', symbol: 'MOON', totalSupply: BigInt('500000000000000000000000000'), decimals: 18, logoUrl: '', website: '', description: 'To the moon!', creator: '0x1234...cafe', createdAt: BigInt(Math.floor(Date.now()/1000) - 86400) },
]

function timeAgo(ts: bigint) {
  const secs = Math.floor(Date.now() / 1000) - Number(ts)
  if (secs < 60) return 'just now'
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}

function shortAddr(addr: string) {
  if (addr.length > 12) return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  return addr
}

export default function ExploreTokensPage() {
  const { tokenFactory } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>(DEMO_TOKENS)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const fetchTokens = useCallback(async () => {
    if (!tokenFactory) return
    setIsLoading(true)
    try {
      const all = await tokenFactory.getAllTokens()
      if (all.length > 0) setTokens(all)
    } catch {}
    finally { setIsLoading(false) }
  }, [tokenFactory])

  useEffect(() => { fetchTokens() }, [fetchTokens])

  const filtered = tokens.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.symbol.toLowerCase().includes(search.toLowerCase())
  )

  const colors = ['from-blue-500 to-cyan-500', 'from-purple-500 to-pink-500', 'from-green-500 to-emerald-500', 'from-orange-500 to-red-500', 'from-yellow-500 to-orange-500']

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-1">Explore Tokens</h1>
          <p className="text-white/50">{tokens.length} tokens launched on this network</p>
        </div>
        <button onClick={fetchTokens} disabled={isLoading} className="btn-secondary flex items-center gap-2 text-sm self-start">
          <RefreshCw className={clsx('w-4 h-4', isLoading && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          className="input-field pl-11 max-w-md"
          placeholder="Search by name or symbol..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Token Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((token, i) => (
          <div key={token.tokenAddress} className="card card-shine group hover:border-primary-500/30 cursor-pointer">
            <div className="flex items-start gap-3 mb-4">
              <div className={clsx('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-lg font-bold text-white shrink-0', colors[i % colors.length])}>
                {token.symbol[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white truncate">{token.name}</div>
                <div className="text-sm text-primary-400 font-mono">${token.symbol}</div>
              </div>
              <span className="text-xs text-white/30 shrink-0">{timeAgo(token.createdAt)}</span>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-white/50">Total Supply</span>
                <span className="font-mono text-white text-xs">
                  {Number(formatUnits(token.totalSupply, token.decimals)).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Creator</span>
                <span className="font-mono text-white/70 text-xs">{shortAddr(token.creator)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Decimals</span>
                <span className="text-white text-xs">{token.decimals}</span>
              </div>
            </div>

            {token.description && (
              <p className="text-xs text-white/40 mb-4 line-clamp-2">{token.description}</p>
            )}

            <div className="flex items-center gap-2 pt-3 border-t border-white/5">
              <div className="text-xs font-mono text-white/30 truncate flex-1">
                {shortAddr(token.tokenAddress)}
              </div>
              {token.website && (
                <a href={token.website} target="_blank" rel="noreferrer" className="text-primary-400 hover:text-primary-300">
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-white/40">
          <Rocket className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No tokens found matching "{search}"</p>
        </div>
      )}
    </div>
  )
}
