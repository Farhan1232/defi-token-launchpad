#!/bin/bash
set -e

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔══════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     DeFi Launchpad - Starting...     ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════╝${NC}"
echo ""

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Terminal check
if ! command -v gnome-terminal &>/dev/null && ! command -v xterm &>/dev/null && ! command -v konsole &>/dev/null; then
  echo -e "${YELLOW}Note: Run each command in separate terminals:${NC}"
  echo "  Terminal 1: cd $SCRIPT_DIR/hardhat && npx hardhat node"
  echo "  Terminal 2: cd $SCRIPT_DIR/hardhat && npx hardhat run scripts/deploy.js --network localhost"
  echo "  Terminal 3: cd $SCRIPT_DIR/frontend && npm run dev"
  exit 0
fi

echo -e "${GREEN}Step 1: Starting Hardhat local blockchain...${NC}"
if command -v gnome-terminal &>/dev/null; then
  gnome-terminal --tab --title="Hardhat Node" -- bash -c "cd '$SCRIPT_DIR/hardhat' && npx hardhat node; exec bash" &
elif command -v xterm &>/dev/null; then
  xterm -title "Hardhat Node" -e "cd '$SCRIPT_DIR/hardhat' && npx hardhat node" &
fi

sleep 4

echo -e "${GREEN}Step 2: Deploying smart contracts...${NC}"
cd "$SCRIPT_DIR/hardhat"
npx hardhat run scripts/deploy.js --network localhost

echo -e "${GREEN}Step 3: Starting frontend dev server...${NC}"
if command -v gnome-terminal &>/dev/null; then
  gnome-terminal --tab --title="Frontend Dev" -- bash -c "cd '$SCRIPT_DIR/frontend' && npm run dev; exec bash" &
elif command -v xterm &>/dev/null; then
  xterm -title "Frontend Dev" -e "cd '$SCRIPT_DIR/frontend' && npm run dev" &
fi

echo ""
echo -e "${GREEN}✅ DeFi Launchpad is starting!${NC}"
echo ""
echo "  🔗 Frontend:  http://localhost:3000"
echo "  ⛓  Chain RPC:  http://localhost:8545"
echo "  📖 MetaMask:  Add Hardhat Local (ChainID: 31337)"
echo ""
echo -e "${YELLOW}MetaMask Test Account:${NC}"
echo "  Address:  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
echo "  Key:      0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
echo ""
