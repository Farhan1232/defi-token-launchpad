// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract StakingPool is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable stakingToken;
    IERC20 public immutable rewardToken;

    uint256 public constant REWARD_RATE = 100; // 100 tokens per second (shared pool)
    uint256 public lastUpdateTime;
    uint256 public rewardPerTokenStored;
    uint256 public totalStaked;

    address public owner;

    struct UserInfo {
        uint256 stakedAmount;
        uint256 rewardPerTokenPaid;
        uint256 pendingRewards;
        uint256 stakedAt;
    }

    mapping(address => UserInfo) public userInfo;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event RewardClaimed(address indexed user, uint256 amount);
    event RewardAdded(uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier updateReward(address account) {
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = block.timestamp;
        if (account != address(0)) {
            userInfo[account].pendingRewards = earned(account);
            userInfo[account].rewardPerTokenPaid = rewardPerTokenStored;
        }
        _;
    }

    constructor(address _stakingToken, address _rewardToken) {
        stakingToken = IERC20(_stakingToken);
        rewardToken = IERC20(_rewardToken);
        owner = msg.sender;
        lastUpdateTime = block.timestamp;
    }

    function rewardPerToken() public view returns (uint256) {
        if (totalStaked == 0) return rewardPerTokenStored;
        return rewardPerTokenStored + (
            ((block.timestamp - lastUpdateTime) * REWARD_RATE * 1e18) / totalStaked
        );
    }

    function earned(address account) public view returns (uint256) {
        UserInfo memory user = userInfo[account];
        return (
            (user.stakedAmount * (rewardPerToken() - user.rewardPerTokenPaid)) / 1e18
        ) + user.pendingRewards;
    }

    function stake(uint256 amount) external nonReentrant updateReward(msg.sender) {
        require(amount > 0, "Amount must be > 0");
        totalStaked += amount;
        userInfo[msg.sender].stakedAmount += amount;
        if (userInfo[msg.sender].stakedAt == 0) {
            userInfo[msg.sender].stakedAt = block.timestamp;
        }
        stakingToken.safeTransferFrom(msg.sender, address(this), amount);
        emit Staked(msg.sender, amount);
    }

    function unstake(uint256 amount) external nonReentrant updateReward(msg.sender) {
        require(amount > 0, "Amount must be > 0");
        require(userInfo[msg.sender].stakedAmount >= amount, "Insufficient staked");
        totalStaked -= amount;
        userInfo[msg.sender].stakedAmount -= amount;
        stakingToken.safeTransfer(msg.sender, amount);
        emit Unstaked(msg.sender, amount);
    }

    function claimReward() external nonReentrant updateReward(msg.sender) {
        uint256 reward = userInfo[msg.sender].pendingRewards;
        require(reward > 0, "No rewards");
        userInfo[msg.sender].pendingRewards = 0;
        rewardToken.safeTransfer(msg.sender, reward);
        emit RewardClaimed(msg.sender, reward);
    }

    function getUserInfo(address account) external view returns (
        uint256 stakedAmount,
        uint256 pendingReward,
        uint256 stakedAt
    ) {
        return (
            userInfo[account].stakedAmount,
            earned(account),
            userInfo[account].stakedAt
        );
    }

    function getPoolInfo() external view returns (
        uint256 _totalStaked,
        uint256 _rewardRate,
        uint256 _lastUpdate
    ) {
        return (totalStaked, REWARD_RATE, lastUpdateTime);
    }

    function fundRewards(uint256 amount) external onlyOwner {
        rewardToken.safeTransferFrom(msg.sender, address(this), amount);
        emit RewardAdded(amount);
    }
}
