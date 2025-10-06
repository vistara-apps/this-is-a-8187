# LastStanding Smart Contracts

A decentralized elimination game where players bet on numbers and the last standing number wins the entire pool. Built on Base with USDC integration and Chainlink VRF for provably fair number elimination.

## Overview

LastStanding is a smart contract-based game where:
- Players bet USDC on numbers from 1-24
- Numbers are eliminated randomly every hour using Chainlink VRF
- The last remaining number wins the entire pool
- 2% platform fee is collected on all bets

## Architecture

### Core Contracts

- **LastStanding.sol**: Main game contract handling rounds, bets, and eliminations
- **ILastStanding.sol**: Interface defining all contract functions and events

### Key Features

- **USDC Integration**: All bets are placed in USDC for stability
- **Chainlink VRF**: Provably fair random number elimination
- **Base Network**: Deployed on Base for low fees and fast transactions
- **Pausable**: Contract can be paused for emergency situations
- **Reentrancy Protection**: Safe against reentrancy attacks
- **Access Control**: Owner-only functions for administration

## Deployment

### Prerequisites

1. Install Foundry:
```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

2. Install dependencies:
```bash
forge install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your values
```

### Environment Variables

- `PRIVATE_KEY`: Deployer private key (without 0x prefix)
- `VRF_SUBSCRIPTION_ID`: Chainlink VRF subscription ID
- `BASE_ETHERSCAN_API_KEY`: API key for contract verification

### Deploy to Base Sepolia (Testnet)

```bash
forge script script/Deploy.s.sol --rpc-url https://sepolia.base.org --broadcast --verify
```

### Deploy to Base Mainnet

```bash
forge script script/Deploy.s.sol --rpc-url https://mainnet.base.org --broadcast --verify
```

## Contract Addresses

### Base Sepolia (Testnet)
- USDC: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`
- VRF Coordinator: `0x4B09E658eD251BcaFEEbBc69400383d49F344AcE`

### Base Mainnet
- USDC: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- VRF Coordinator: `0x4B09E658eD251BcaFEEbBc69400383d49F344AcE`

## Testing

Run the test suite:
```bash
forge test -vvv
```

Run with coverage:
```bash
forge coverage
```

## Game Flow

1. **Round Creation**: Owner creates a new round with elimination interval
2. **Betting Phase**: Players place USDC bets on numbers 1-24
3. **Elimination Phase**: Numbers are eliminated randomly every interval
4. **Completion**: When only one number remains, the round completes
5. **Prize Withdrawal**: Winner can withdraw the entire pool

## Contract Functions

### Core Functions

- `createRound(uint256 _eliminationInterval)`: Create new round
- `placeBet(uint256 _roundId, uint256 _number, uint256 _amount)`: Place bet
- `eliminateNumber(uint256 _roundId)`: Trigger number elimination
- `withdrawPrize(uint256 _roundId)`: Withdraw winnings

### View Functions

- `getCurrentRound()`: Get current round data
- `getUserBets(address _user, uint256 _roundId)`: Get user's bets
- `getAvailableNumbers(uint256 _roundId)`: Get non-eliminated numbers
- `getEliminatedNumbers(uint256 _roundId)`: Get eliminated numbers

### Admin Functions

- `setMinBetAmount(uint256 _minBetAmount)`: Set minimum bet
- `setMaxBetAmount(uint256 _maxBetAmount)`: Set maximum bet
- `setPlatformFeeRate(uint256 _feeRate)`: Set platform fee rate
- `withdrawPlatformFees()`: Withdraw collected fees
- `pause()` / `unpause()`: Emergency controls

## Events

- `RoundCreated`: New round started
- `BetPlaced`: Player placed a bet
- `NumberEliminated`: Number was eliminated
- `RoundCompleted`: Round finished with winner
- `PrizeWithdrawn`: Winner claimed prize

## Security Features

- **Reentrancy Guards**: Prevent reentrancy attacks
- **Access Control**: Owner-only administrative functions
- **Input Validation**: Comprehensive parameter validation
- **Safe Math**: Built-in overflow protection (Solidity 0.8+)
- **Pausable**: Emergency stop functionality

## Gas Optimization

- Efficient storage layouts
- Batch operations where possible
- Optimized loops and calculations
- Minimal external calls

## Chainlint Configuration

The project includes comprehensive linting rules:
- Security checks for common vulnerabilities
- Code quality enforcement
- Best practices validation
- Gas optimization suggestions

Run linting:
```bash
chainlint .
```

## Integration with Frontend

The contracts are integrated with the React frontend through:
- Generated TypeScript types
- Wagmi hooks for contract interaction
- Event listening for real-time updates
- USDC approval flow handling

## Troubleshooting

### Common Issues

1. **VRF Subscription**: Ensure your Chainlink VRF subscription has sufficient LINK
2. **USDC Approval**: Users must approve USDC spending before betting
3. **Gas Limits**: Some operations may require higher gas limits
4. **Network Issues**: Ensure you're connected to the correct network

### Error Messages

- `"Invalid round ID"`: Round doesn't exist or is invalid
- `"Round not active"`: Trying to bet on inactive round
- `"Invalid bet amount"`: Bet outside min/max limits
- `"Number not available"`: Trying to bet on eliminated number

## License

MIT License - see LICENSE file for details.