import { useState } from 'react'
import { PlusCircle, Info, CheckCircle2, Loader2, ExternalLink } from 'lucide-react'
import { useWeb3 } from '@/context/Web3Context'
import WalletModal from '@/components/WalletModal'
import { parseEther } from 'ethers'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface FormData {
  name: string
  symbol: string
  totalSupply: string
  decimals: string
  logoUrl: string
  website: string
  description: string
}

const INITIAL: FormData = {
  name: '', symbol: '', totalSupply: '1000000',
  decimals: '18', logoUrl: '', website: '', description: ''
}

export default function CreateTokenPage() {
  const { account, tokenFactory } = useWeb3()
  const [form, setForm] = useState<FormData>(INITIAL)
  const [showWalletModal, setShowWalletModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [deployed, setDeployed] = useState<{ address: string; txHash: string } | null>(null)

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  const validate = () => {
    if (!form.name.trim()) { toast.error('Token name is required'); return false }
    if (!form.symbol.trim()) { toast.error('Token symbol is required'); return false }
    if (form.symbol.length > 8) { toast.error('Symbol must be ≤ 8 chars'); return false }
    if (!form.totalSupply || Number(form.totalSupply) <= 0) { toast.error('Supply must be > 0'); return false }
    const dec = Number(form.decimals)
    if (isNaN(dec) || dec < 0 || dec > 18) { toast.error('Decimals must be 0-18'); return false }
    return true
  }

  const handleCreate = async () => {
    if (!account) { toast.error('Connect your wallet first'); return }
    if (!tokenFactory) { toast.error('Contract not connected. Run hardhat node first.'); return }
    if (!validate()) return

    setIsLoading(true)
    try {
      const tx = await tokenFactory.createToken(
        form.name.trim(),
        form.symbol.trim().toUpperCase(),
        BigInt(form.totalSupply),
        Number(form.decimals),
        form.logoUrl,
        form.website,
        form.description,
        { value: parseEther('0.01') }
      )
      toast.loading('Transaction submitted...', { id: 'tx' })
      const receipt = await tx.wait()

      const event = receipt.logs.find((log: { topics: string[] }) =>
        log.topics[0] === tokenFactory.interface.getEvent('TokenCreated')?.topicHash
      )
      const decoded = event
        ? tokenFactory.interface.parseLog({ topics: event.topics, data: event.data })
        : null
      const tokenAddress = decoded?.args[0] || 'unknown'

      toast.success('Token deployed!', { id: 'tx' })
      setDeployed({ address: tokenAddress, txHash: receipt.hash })
      setForm(INITIAL)
    } catch (err: unknown) {
      toast.dismiss('tx')
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('rejected') || msg.includes('denied')) {
        toast.error('Transaction rejected')
      } else {
        toast.error('Deployment failed. Check hardhat node is running.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <WalletModal open={showWalletModal} onClose={() => setShowWalletModal(false)} />
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">Create Token</h1>
        <p className="text-white/50">Deploy your ERC-20 token to the blockchain in seconds</p>
      </div>

      {deployed && (
        <div className="card border-green-500/30 bg-green-500/5 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <h3 className="font-semibold text-green-400">Token Deployed Successfully!</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/50">Token Address</span>
              <span className="font-mono text-white">{deployed.address}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/50">Transaction</span>
              <a href={`#`} className="font-mono text-primary-400 flex items-center gap-1 hover:text-primary-300">
                {deployed.txHash.slice(0, 20)}... <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <button onClick={() => setDeployed(null)} className="btn-secondary mt-4 text-sm py-2">
            Create Another
          </button>
        </div>
      )}

      <div className="card space-y-6">
        {/* Basic Info */}
        <div>
          <h2 className="font-semibold text-white/80 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 text-xs flex items-center justify-center font-bold">1</span>
            Basic Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Token Name *</label>
              <input
                className="input-field"
                placeholder="e.g. My Awesome Token"
                value={form.name}
                onChange={set('name')}
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Symbol *</label>
              <input
                className="input-field uppercase"
                placeholder="e.g. MAT"
                maxLength={8}
                value={form.symbol}
                onChange={set('symbol')}
              />
            </div>
          </div>
        </div>

        {/* Supply */}
        <div>
          <h2 className="font-semibold text-white/80 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 text-xs flex items-center justify-center font-bold">2</span>
            Supply Configuration
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Total Supply *</label>
              <input
                type="number"
                className="input-field"
                placeholder="1000000"
                value={form.totalSupply}
                onChange={set('totalSupply')}
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2 flex items-center gap-1">
                Decimals *
                <Info className="w-3 h-3 text-white/30" />
              </label>
              <input
                type="number"
                className="input-field"
                placeholder="18"
                min="0"
                max="18"
                value={form.decimals}
                onChange={set('decimals')}
              />
            </div>
          </div>
          <div className="mt-3 p-3 bg-dark-800 rounded-xl text-xs text-white/40">
            <Info className="w-3 h-3 inline mr-1" />
            {form.totalSupply && form.decimals
              ? `${Number(form.totalSupply).toLocaleString()} ${form.symbol || 'tokens'} will be minted to your wallet`
              : 'Enter supply and decimals to see preview'}
          </div>
        </div>

        {/* Optional */}
        <div>
          <h2 className="font-semibold text-white/80 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 text-xs flex items-center justify-center font-bold">3</span>
            Optional Details
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Logo URL</label>
              <input className="input-field" placeholder="https://..." value={form.logoUrl} onChange={set('logoUrl')} />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Website</label>
              <input className="input-field" placeholder="https://yourproject.io" value={form.website} onChange={set('website')} />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Description</label>
              <textarea
                className="input-field h-24 resize-none"
                placeholder="Describe your token..."
                value={form.description}
                onChange={set('description')}
              />
            </div>
          </div>
        </div>

        {/* Fee info */}
        <div className="p-4 bg-primary-500/5 border border-primary-500/20 rounded-xl">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/60">Creation Fee</span>
            <span className="text-primary-400 font-semibold">0.01 ETH</span>
          </div>
          <p className="text-xs text-white/30 mt-1">One-time fee to deploy your token contract</p>
        </div>

        {/* Submit */}
        {account ? (
          <button
            onClick={handleCreate}
            disabled={isLoading}
            className={clsx('btn-primary w-full flex items-center justify-center gap-2', isLoading && 'opacity-70')}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Deploying Token...</>
            ) : (
              <><PlusCircle className="w-4 h-4" /> Deploy Token</>
            )}
          </button>
        ) : (
          <button onClick={() => setShowWalletModal(true)} className="btn-primary w-full flex items-center justify-center gap-2">
            Connect Wallet to Continue
          </button>
        )}
      </div>
    </div>
  )
}
