const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");

  // Deploy TokenFactory
  console.log("\n--- Deploying TokenFactory ---");
  const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
  const tokenFactory = await TokenFactory.deploy();
  await tokenFactory.waitForDeployment();
  const factoryAddr = await tokenFactory.getAddress();
  console.log("TokenFactory deployed at:", factoryAddr);

  // Deploy a demo staking token
  console.log("\n--- Deploying Demo Staking Token ---");
  const LaunchpadToken = await hre.ethers.getContractFactory("LaunchpadToken");
  const stakingToken = await LaunchpadToken.deploy(
    "DeFi Launchpad Token",
    "DLT",
    1000000,
    18,
    "",
    "https://defilaunchpad.io",
    "The native token of DeFi Launchpad",
    deployer.address
  );
  await stakingToken.waitForDeployment();
  const stakingTokenAddr = await stakingToken.getAddress();
  console.log("Staking Token (DLT) deployed at:", stakingTokenAddr);

  // Deploy StakingPool
  console.log("\n--- Deploying StakingPool ---");
  const StakingPool = await hre.ethers.getContractFactory("StakingPool");
  const stakingPool = await StakingPool.deploy(stakingTokenAddr, stakingTokenAddr);
  await stakingPool.waitForDeployment();
  const stakingPoolAddr = await stakingPool.getAddress();
  console.log("StakingPool deployed at:", stakingPoolAddr);

  // Fund staking pool with reward tokens
  const fundAmount = hre.ethers.parseEther("100000");
  await stakingToken.approve(stakingPoolAddr, fundAmount);
  await stakingPool.fundRewards(fundAmount);
  console.log("StakingPool funded with 100,000 DLT rewards");

  // Write deployment info to frontend
  const deploymentInfo = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    contracts: {
      TokenFactory: factoryAddr,
      StakingToken: stakingTokenAddr,
      StakingPool: stakingPoolAddr,
    },
    deployedAt: new Date().toISOString(),
  };

  const outputPath = path.join(__dirname, "../../frontend/src/lib/deployments.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\nDeployment info saved to frontend/src/lib/deployments.json");

  // Copy ABIs to frontend
  const abisPath = path.join(__dirname, "../../frontend/src/lib/abis");
  fs.mkdirSync(abisPath, { recursive: true });

  const contracts = ["TokenFactory", "LaunchpadToken", "StakingPool"];
  for (const name of contracts) {
    const artifact = await hre.artifacts.readArtifact(name);
    fs.writeFileSync(
      path.join(abisPath, `${name}.json`),
      JSON.stringify(artifact.abi, null, 2)
    );
  }
  console.log("ABIs copied to frontend/src/lib/abis/");

  console.log("\n=== DEPLOYMENT COMPLETE ===");
  console.log("TokenFactory:", factoryAddr);
  console.log("Staking Token (DLT):", stakingTokenAddr);
  console.log("Staking Pool:", stakingPoolAddr);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
