# LastStanding Smart Contracts

A provably fair elimination game built on Base network using USDC for payments and Chainlink VRF for randomness.

## Overview

LastStanding is a game where players bet on numbers (1-24), and numbers are eliminated randomly every hour using Chainlink VRF. The last remaining number wins the entire pool minus platform fees.

## Features

- **Provably Fair**: Uses Chainlink VRF for verifiable randomness
- **USDC Payments**: All bets and payouts in USDC on Base network
- **Automatic Rounds**: New rounds start automatically after completion
- **Emergency Functions**: Admin can cancel rounds and users can withdraw
- **Gas Optimized**: Efficient storage and minimal gas usage

## Contract Architecture

### Core Contracts

- `LastStanding.sol` - Main game contract
- `ILastStanding.sol` - Interface definition

### Key Features

- **Reentrancy Protection**: All state-changing functions protected
- **Pausable**: Contract can be paused for maintenance
- **Ownable**: Admin functions for contract management
- **VRF Integration**: Chainlink VRF for fair number elimination

## Deployment

### Prerequisites

1. Install Foundry
2. Set up environment variables:
   ```bash
   export PRIVATE_KEY="your_private_key"
   export ETHERSCAN_API_KEY="your_etherscan_key"
   ```

### Deploy to Base Sepolia (Testnet)

```bash
forge script script/Deploy.s.sol --rpc-url base-sepolia --broadcast --verify
```

### Deploy to Base Mainnet

```bash
forge script script/Deploy.s.sol --rpc-url base --broadcast --verify
```

## Usage

### For Players

1. **Place Bet**: Call `placeBet(number, amount)` with USDC approval
2. **Check Status**: Use view functions to check round status
3. **Withdraw Winnings**: Call `withdrawWinnings()` to claim prizes

### For Admins

1. **Start Round**: `startNewRound()` (automatic after completion)
2. **Eliminate Number**: `eliminateNumber()` (anyone can call when time is up)
3. **Emergency**: `cancelCurrentRound()` and `emergencyWithdraw()`

## Game Mechanics

### Round Lifecycle

1. **Active**: Players can place bets on available numbers
2. **Elimination**: Every hour, a random number is eliminated
3. **Completion**: When only one number remains, round ends
4. **Payout**: Winner gets pool minus 2% platform fee

### Betting Rules

- Minimum bet: 1 USDC
- Maximum bet: 500 USDC
- One bet per number per round
- Platform fee: 2%

## Security

### Audited Features

- Reentrancy protection on all external functions
- Safe ERC20 transfers with SafeERC20
- Chainlink VRF for verifiable randomness
- Access control for admin functions

### Emergency Procedures

- Contract can be paused by owner
- Rounds can be cancelled with full refunds
- Platform fees can be withdrawn by owner

## Testing

Run the test suite:

```bash
forge test
```

Generate coverage report:

```bash
forge coverage
```

## Gas Estimates

- Place bet: ~150,000 gas
- Eliminate number: ~200,000 gas
- Withdraw winnings: ~100,000 gas

## Network Information

### Base Mainnet
- Chain ID: 8453
- USDC: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- VRF Coordinator: `0xd5D517aBE5cF79B7e95eC98dB0f0277788aFF634`

### Base Sepolia
- Chain ID: 84532
- USDC: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`
- VRF Coordinator: `0x5CE8D5A2BC84beb22a398CCA51996F7930313D61`

## License

MIT License - see LICENSE file for details.