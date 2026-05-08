import { useState, useEffect, useCallback } from 'react'
import { Zap, TrendingUp, Lock, Gift, Loader2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { useWeb3 } from '@/context/Web3Context'
import { Contract, formatEther, parseEther, BrowserProvider } from 'ethers'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import LaunchpadTokenABI from '@/lib/abis/LaunchpadToken.json'
import deployments from '@/lib/deployments.json'

interface UserStakeInfo {
  stakedAmount: string
  pendingReward: string
  stakedAt: number
}

interface PoolInfo {
  totalStaked: string
  rewardRate: string
}

export default function StakingPage() {
  const { account, signer, stakingPool } = useWeb3()
  const [stakeAmount, setStakeAmount] = useState('')
  const [unstakeAmount, setUnstakeAmount] = useState('')
  const [userInfo, setUserInfo] = useState<UserStakeInfo>({ stakedAmount: '0', pendingReward: '0', stakedAt: 0 })
  const [poolInfo, setPoolInfo] = useState<PoolInfo>({ totalStaked: '0', rewardRate: '100' })
  const [tokenBalance, setTokenBalance] = useState('0')
  const [allowance, setAllowance] = useState('0')
  const [isStaking, setIsStaking] = useState(false)
  const [isUnstaking, setIsUnstaking] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)
  const [isApproving, setIsApproving] = useState(false)

  const stakingTokenAddr = deployments.contracts.StakingToken
  const stakingPoolAddr = deployments.contracts.StakingPool

  const fetchData = useCallback(async () => {
    if (!stakingPool || !account || !signer) return
    try {
      const [info, pool] = await Promise.all([
        stakingPool.getUserInfo(account),
        stakingPool.getPoolInfo(),
      ])
      setUserInfo({
        stakedAmount: formatEther(info[0]),
        pendingReward: formatEther(info[1]),
        stakedAt: Number(info[2]),
      })
      setPoolInfo({
        totalStaked: parseFloat(formatEther(pool[0])).toFixed(2),
        rewardRate: pool[1].toString(),
      })
      const tokenContract = new Contract(stakingTokenAddr, LaunchpadTokenABI, signer)
      const [bal, allow] = await Promise.all([
        tokenContract.balanceOf(account),
        tokenContract.allowance(account, stakingPoolAddr),
      ])
      setTokenBalance(parseFloat(formatEther(bal)).toFixed(4))
      setAllowance(formatEther(allow))
    } catch {}
  }, [stakingPool, account, signer, stakingTokenAddr, stakingPoolAddr])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [fetchData])

  const approve = async () => {
    if (!signer) return
    setIsApproving(true)
    try {
      const token = new Contract(stakingTokenAddr, LaunchpadTokenABI, signer)
      const tx = await token.approve(stakingPoolAddr, parseEther('999999999'))
      toast.loading('Approving...', { id: 'approve' })
      await tx.wait()
      toast.success('Approved!', { id: 'approve' })
      await fetchData()
    } catch {
      toast.error('Approval failed', { id: 'approve' })
    } finally {
      setIsApproving(false)
    }
  }

  const stake = async () => {
    if (!stakingPool || !stakeAmount || Number(stakeAmount) <= 0) return
    setIsStaking(true)
    try {
      const tx = await stakingPool.stake(parseEther(stakeAmount))
      toast.loading('Staking...', { id: 'stake' })
      await tx.wait()
      toast.success(`Staked ${stakeAmount} DLT!`, { id: 'stake' })
      setStakeAmount('')
      await fetchData()
    } catch {
      toast.error('Staking failed', { id: 'stake' })
    } finally {
      setIsStaking(false)
    }
  }

  const unstake = async () => {
    if (!stakingPool || !unstakeAmount || Number(unstakeAmount) <= 0) return
    setIsUnstaking(true)
    try {
      const tx = await stakingPool.unstake(parseEther(unstakeAmount))
      toast.loading('Unstaking...', { id: 'unstake' })
      await tx.wait()
      toast.success(`Unstaked ${unstakeAmount} DLT!`, { id: 'unstake' })
      setUnstakeAmount('')
      await fetchData()
    } catch {
      toast.error('Unstaking failed', { id: 'unstake' })
    } finally {
      setIsUnstaking(false)
    }
  }

  const claimReward = async () => {
    if (!stakingPool) return
    setIsClaiming(true)
    try {
      const tx = await stakingPool.claimReward()
      toast.loading('Claiming rewards...', { id: 'claim' })
      await tx.wait()
      toast.success('Rewards claimed!', { id: 'claim' })
      await fetchData()
    } catch {
      toast.error('Claim failed — no rewards yet', { id: 'claim' })
    } finally {
      setIsClaiming(false)
    }
  }

  const needsApproval = Number(allowance) < Number(stakeAmount || '0')

  const stakedDays = userInfo.stakedAt > 0
    ? Math.floor((Date.now() / 1000 - userInfo.stakedAt) / 86400)
    : 0

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">Staking Pool</h1>
        <p className="text-white/50">Stake DLT tokens and earn rewards automatically</p>
      </div>

      {/* Pool Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Staked', value: `${poolInfo.totalStaked} DLT`, icon: Lock, color: 'text-primary-400' },
          { label: 'Reward Rate', value: `${poolInfo.rewardRate}/sec`, icon: Zap, color: 'text-accent-400' },
          { label: 'Est. APY', value: '~142%', icon: TrendingUp, color: 'text-green-400' },
          { label: 'Your Rewards', value: `${parseFloat(userInfo.pendingReward).toFixed(4)} DLT`, icon: Gift, color: 'text-orange-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card text-center">
            <Icon className={clsx('w-6 h-6 mx-auto mb-2', color)} />
            <div className="text-lg font-bold text-white">{value}</div>
            <div className="text-xs text-white/50 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stake */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpCircle className="w-5 h-5 text-primary-400" />
            <h2 className="font-semibold">Stake Tokens</h2>
          </div>
          <div>
            <div className="flex items-center justify-between text-sm text-white/50 mb-2">
              <span>Amount</span>
              <span>Balance: {tokenBalance} DLT</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                className="input-field flex-1"
                placeholder="0.0"
                value={stakeAmount}
                onChange={e => setStakeAmount(e.target.value)}
              />
              <button
                className="btn-secondary text-sm py-3 px-4"
                onClick={() => setStakeAmount(tokenBalance)}
              >MAX</button>
            </div>
          </div>
          {account ? (
            needsApproval ? (
              <button onClick={approve} disabled={isApproving} className="btn-primary w-full flex items-center justify-center gap-2">
                {isApproving ? <><Loader2 className="w-4 h-4 animate-spin" />Approving...</> : 'Approve DLT'}
              </button>
            ) : (
              <button onClick={stake} disabled={isStaking || !stakeAmount} className="btn-primary w-full flex items-center justify-center gap-2">
                {isStaking ? <><Loader2 className="w-4 h-4 animate-spin" />Staking...</> : <><Zap className="w-4 h-4" />Stake DLT</>}
              </button>
            )
          ) : (
            <div className="text-center text-white/40 text-sm py-3">Connect wallet to stake</div>
          )}
        </div>

        {/* Unstake */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownCircle className="w-5 h-5 text-accent-400" />
            <h2 className="font-semibold">Unstake & Claim</h2>
          </div>
          <div>
            <div className="flex items-center justify-between text-sm text-white/50 mb-2">
              <span>Staked Amount</span>
              <span>{parseFloat(userInfo.stakedAmount).toFixed(4)} DLT</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                className="input-field flex-1"
                placeholder="0.0"
                value={unstakeAmount}
                onChange={e => setUnstakeAmount(e.target.value)}
              />
              <button
                className="btn-secondary text-sm py-3 px-4"
                onClick={() => setUnstakeAmount(userInfo.stakedAmount)}
              >MAX</button>
            </div>
          </div>
          {account ? (
            <div className="space-y-2">
              <button onClick={unstake} disabled={isUnstaking || !unstakeAmount} className="btn-secondary w-full flex items-center justify-center gap-2">
                {isUnstaking ? <><Loader2 className="w-4 h-4 animate-spin" />Unstaking...</> : 'Unstake'}
              </button>
              <button onClick={claimReward} disabled={isClaiming || Number(userInfo.pendingReward) === 0} className="btn-primary w-full flex items-center justify-center gap-2">
                {isClaiming ? <><Loader2 className="w-4 h-4 animate-spin" />Claiming...</> : <><Gift className="w-4 h-4" />Claim {parseFloat(userInfo.pendingReward).toFixed(4)} DLT</>}
              </button>
            </div>
          ) : (
            <div className="text-center text-white/40 text-sm py-3">Connect wallet to unstake</div>
          )}
        </div>
      </div>

      {/* User Info */}
      {account && Number(userInfo.stakedAmount) > 0 && (
        <div className="card mt-6">
          <h3 className="font-semibold mb-4">Your Position</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold gradient-text">{parseFloat(userInfo.stakedAmount).toFixed(2)}</div>
              <div className="text-xs text-white/50 mt-1">DLT Staked</div>
            </div>
            <div className="text-center border-x border-white/10">
              <div className="text-xl font-bold text-green-400">{parseFloat(userInfo.pendingReward).toFixed(4)}</div>
              <div className="text-xs text-white/50 mt-1">Pending Rewards</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-accent-400">{stakedDays}d</div>
              <div className="text-xs text-white/50 mt-1">Days Staked</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
