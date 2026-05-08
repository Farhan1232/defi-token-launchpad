import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  BrowserProvider, JsonRpcProvider, JsonRpcSigner,
  Contract, formatEther, Wallet
} from 'ethers'
import toast from 'react-hot-toast'
import TokenFactoryABI from '@/lib/abis/TokenFactory.json'
import StakingPoolABI from '@/lib/abis/StakingPool.json'
import deployments from '@/lib/deployments.json'

// Hardhat test account #0 — only used for demo mode (public info)
const DEMO_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
const HARDHAT_RPC = 'http://127.0.0.1:8545'

interface Web3ContextType {
  account: string | null
  chainId: number | null
  balance: string
  isConnecting: boolean
  isCorrectNetwork: boolean
  isDemoMode: boolean
  showMetaMaskModal: boolean
  setShowMetaMaskModal: (v: boolean) => void
  signer: JsonRpcSigner | Wallet | null
  tokenFactory: Contract | null
  stakingPool: Contract | null
  connectWallet: () => Promise<void>
  connectDemo: () => Promise<void>
  disconnectWallet: () => void
  switchNetwork: () => Promise<void>
  refreshBalance: () => Promise<void>
}

const Web3Context = createContext<Web3ContextType | null>(null)

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [balance, setBalance] = useState('0')
  const [isConnecting, setIsConnecting] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [showMetaMaskModal, setShowMetaMaskModal] = useState(false)
  const [signer, setSigner] = useState<JsonRpcSigner | Wallet | null>(null)
  const [tokenFactory, setTokenFactory] = useState<Contract | null>(null)
  const [stakingPool, setStakingPool] = useState<Contract | null>(null)
  const [rpcProvider, setRpcProvider] = useState<JsonRpcProvider | null>(null)

  const isCorrectNetwork = chainId === 31337 || chainId === 11155111

  const setupContracts = useCallback((signerInstance: JsonRpcSigner | Wallet) => {
    const c = deployments.contracts
    if (c.TokenFactory) setTokenFactory(new Contract(c.TokenFactory, TokenFactoryABI, signerInstance))
    if (c.StakingPool) setStakingPool(new Contract(c.StakingPool, StakingPoolABI, signerInstance))
  }, [])

  const refreshBalance = useCallback(async () => {
    if (!account) return
    try {
      const prov = rpcProvider ?? new JsonRpcProvider(HARDHAT_RPC)
      const bal = await prov.getBalance(account)
      setBalance(parseFloat(formatEther(bal)).toFixed(4))
    } catch {}
  }, [account, rpcProvider])

  // Connect via MetaMask / browser wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      setShowMetaMaskModal(true)
      return
    }
    setIsConnecting(true)
    try {
      const prov = new BrowserProvider(window.ethereum)
      await prov.send('eth_requestAccounts', [])
      const sign = await prov.getSigner()
      const addr = await sign.getAddress()
      const network = await prov.getNetwork()
      setSigner(sign)
      setAccount(addr)
      setChainId(Number(network.chainId))
      setIsDemoMode(false)
      setupContracts(sign)
      const bal = await prov.getBalance(addr)
      setBalance(parseFloat(formatEther(bal)).toFixed(4))
      toast.success('Wallet connected!')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      toast.error(msg.includes('rejected') ? 'Connection rejected' : 'Failed to connect wallet')
    } finally {
      setIsConnecting(false)
    }
  }

  // Connect in demo mode — uses hardhat test account directly via JSON-RPC
  const connectDemo = async () => {
    setIsConnecting(true)
    try {
      const prov = new JsonRpcProvider(HARDHAT_RPC)
      await prov.getBlockNumber() // verify node is running
      const wallet = new Wallet(DEMO_PRIVATE_KEY, prov)
      const addr = await wallet.getAddress()
      const network = await prov.getNetwork()
      const bal = await prov.getBalance(addr)

      setRpcProvider(prov)
      setSigner(wallet)
      setAccount(addr)
      setChainId(Number(network.chainId))
      setIsDemoMode(true)
      setBalance(parseFloat(formatEther(bal)).toFixed(4))
      setupContracts(wallet)
      toast.success('Demo mode active — using Hardhat test account')
    } catch {
      toast.error('Cannot reach Hardhat node at localhost:8545. Is it running?')
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setSigner(null)
    setChainId(null)
    setBalance('0')
    setTokenFactory(null)
    setStakingPool(null)
    setIsDemoMode(false)
    setRpcProvider(null)
    toast.success('Disconnected')
  }

  const switchNetwork = async () => {
    if (!window.ethereum) return
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x7A69' }],
      })
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err && err.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x7A69',
            chainName: 'Hardhat Local',
            rpcUrls: [HARDHAT_RPC],
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
          }],
        })
      }
    }
  }

  useEffect(() => {
    if (!window.ethereum) return
    const onAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0] as string[]
      if (accounts.length === 0) disconnectWallet()
      else setAccount(accounts[0])
    }
    const onChainChanged = (...args: unknown[]) => {
      setChainId(parseInt(args[0] as string, 16))
      window.location.reload()
    }
    window.ethereum.on('accountsChanged', onAccountsChanged)
    window.ethereum.on('chainChanged', onChainChanged)
    return () => {
      window.ethereum?.removeListener('accountsChanged', onAccountsChanged)
      window.ethereum?.removeListener('chainChanged', onChainChanged)
    }
  }, [])

  useEffect(() => { refreshBalance() }, [refreshBalance])

  return (
    <Web3Context.Provider value={{
      account, chainId, balance, isConnecting, isCorrectNetwork,
      isDemoMode, showMetaMaskModal, setShowMetaMaskModal,
      signer, tokenFactory, stakingPool,
      connectWallet, connectDemo, disconnectWallet, switchNetwork, refreshBalance,
    }}>
      {children}
    </Web3Context.Provider>
  )
}

export const useWeb3 = () => {
  const ctx = useContext(Web3Context)
  if (!ctx) throw new Error('useWeb3 must be used inside Web3Provider')
  return ctx
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void
    }
  }
}
