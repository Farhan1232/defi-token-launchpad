import { useState, useEffect, useCallback } from 'react'
import { Rocket, Copy, ExternalLink, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useWeb3 } from '@/context/Web3Context'
import { Contract, formatUnits } from 'ethers'
import toast from 'react-hot-toast'
import LaunchpadTokenABI from '@/lib/abis/LaunchpadToken.json'

interface TokenDetail {
  address: string
  name: string
  symbol: string
  totalSupply: string
  decimals: number
  balance: string
  website: string
  description: string
}

export default function MyTokensPage() {
  const { account, signer, tokenFactory } = useWeb3()
  const [tokens, setTokens] = useState<TokenDetail[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchMyTokens = useCallback(async () => {
    if (!account || !tokenFactory || !signer) return
    setIsLoading(true)
    try {
      const addresses: string[] = await tokenFactory.getCreatorTokens(account)
      const details = await Promise.all(
        addresses.map(async (addr) => {
          const contract = new Contract(addr, LaunchpadTokenABI, signer)
          const [name, symbol, totalSupply, decimals, balance, website, description] = await Promise.all([
            contract.name(),
            contract.symbol(),
            contract.totalSupply(),
            contract.decimals(),
            contract.balanceOf(account),
            contract.website().catch(() => ''),
            contract.description().catch(() => ''),
          ])
          return {
            address: addr,
            name,
            symbol,
            totalSupply: formatUnits(totalSupply, decimals),
            decimals,
            balance: formatUnits(balance, decimals),
            website,
            description,
          }
        })
      )
      setTokens(details)
    } catch {}
    finally { setIsLoading(false) }
  }, [account, tokenFactory, signer])

  useEffect(() => { fetchMyTokens() }, [fetchMyTokens])

  const copy = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied!')
  }

  if (!account) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center py-20">
          <Rocket className="w-16 h-16 text-primary-400/30 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-white/50">Connect your wallet to see your deployed tokens</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold mb-1">My Tokens</h1>
          <p className="text-white/50">Tokens you've deployed on this network</p>
        </div>
        <Link to="/create" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Create New
        </Link>
      </div>

      {isLoading && (
        <div className="text-center py-12 text-white/50">Loading your tokens...</div>
      )}

      {!isLoading && tokens.length === 0 && (
        <div className="text-center py-20">
          <Rocket className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">No tokens yet</h2>
          <p className="text-white/50 mb-6">You haven't created any tokens on this network.</p>
          <Link to="/create" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Create Your First Token
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {tokens.map((token, i) => (
          <div key={token.address} className="card card-shine">
            <div className="flex items-start gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xl font-bold shrink-0">
                {token.symbol[0]}
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">{token.name}</h3>
                <span className="tag">${token.symbol}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              {[
                { label: 'Total Supply', value: Number(token.totalSupply).toLocaleString() },
                { label: 'Your Balance', value: Number(token.balance).toLocaleString() },
                { label: 'Decimals', value: token.decimals.toString() },
                { label: 'Your Share', value: `${((Number(token.balance) / Number(token.totalSupply)) * 100).toFixed(2)}%` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-dark-800 rounded-xl p-3">
                  <div className="text-white/40 text-xs mb-1">{label}</div>
                  <div className="font-mono text-white text-sm">{value}</div>
                </div>
              ))}
            </div>

            {token.description && (
              <p className="text-sm text-white/50 mb-4 line-clamp-2">{token.description}</p>
            )}

            <div className="flex items-center gap-2 pt-3 border-t border-white/5">
              <code className="text-xs font-mono text-white/40 flex-1 truncate">{token.address}</code>
              <button onClick={() => copy(token.address)} className="text-white/40 hover:text-white p-1">
                <Copy className="w-3.5 h-3.5" />
              </button>
              {token.website && (
                <a href={token.website} target="_blank" rel="noreferrer" className="text-primary-400 hover:text-primary-300 p-1">
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
