# LastStanding - Onchain Elimination Game

A provably fair elimination game built on Base network using USDC for payments and Chainlink VRF for randomness.

## 🎯 Overview

LastStanding is a decentralized game where players bet on numbers (1-24), and numbers are eliminated randomly every hour using Chainlink VRF. The last remaining number wins the entire pool minus platform fees.

### Key Features

- **🔗 Base Network**: Built on Base for fast, low-cost transactions
- **💰 USDC Payments**: All bets and payouts in USDC stablecoin
- **🎲 Provably Fair**: Uses Chainlink VRF for verifiable randomness
- **⏰ Automated Rounds**: New rounds start automatically after completion
- **🛡️ Security**: Audited smart contracts with emergency functions
- **📱 Modern UI**: Beautiful, responsive interface built with React and Tailwind

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Web3 wallet (MetaMask, Coinbase Wallet, etc.)
- USDC on Base network for betting

### Installation

1. Clone the repository:
```bash
git clone https://github.com/vistara-apps/this-is-a-8187.git
cd this-is-a-8187
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Playing the Game

1. **Connect Wallet**: Click "Connect Wallet" and select your preferred wallet
2. **Switch to Base**: Ensure you're on Base or Base Sepolia network
3. **Get USDC**: You'll need USDC to place bets (minimum 1 USDC)
4. **Select Number**: Choose an available number from 1-24
5. **Place Bet**: Enter your bet amount and confirm the transaction
6. **Wait for Elimination**: Numbers are eliminated every hour using Chainlink VRF
7. **Win**: If your number is the last standing, you win the pool!

## 🏗️ Architecture

### Smart Contract

The game is powered by a Solidity smart contract deployed on Base:

- **LastStanding.sol**: Main game contract with betting, elimination, and payout logic
- **ILastStanding.sol**: Interface defining all contract functions and events
- **Chainlink VRF**: Provides verifiable randomness for fair eliminations
- **OpenZeppelin**: Security libraries for reentrancy protection and access control

### Frontend

Built with modern web technologies:

- **React 18**: Component-based UI framework
- **TypeScript**: Type-safe development
- **Viem & Wagmi**: Ethereum interaction libraries
- **RainbowKit**: Wallet connection interface
- **Tailwind CSS**: Utility-first styling
- **Vite**: Fast build tool and dev server

### Key Components

- `useGameState`: Manages game state and contract interactions
- `useUSDCToken`: Handles USDC token operations and approvals
- `usePaymentContext`: Manages payment flow and validations
- `NumberGrid`: Interactive number selection interface
- `BetCard`: Displays user bet information and status

## 🔧 Development

### Project Structure

```
├── src/
│   ├── components/          # React components
│   ├── hooks/              # Custom React hooks
│   ├── contracts/          # Contract ABIs and config
│   └── __tests__/          # Test files
├── contracts/              # Smart contract source
│   ├── src/               # Solidity contracts
│   ├── test/              # Contract tests
│   └── script/            # Deployment scripts
└── docs/                  # Documentation
```

### Available Scripts

```bash
# Frontend
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm test                 # Run tests
npm run test:coverage    # Run tests with coverage

# Smart Contracts (in contracts/ directory)
forge build              # Compile contracts
forge test               # Run contract tests
forge script Deploy.s.sol --broadcast  # Deploy contracts
```

### Environment Variables

Create a `.env` file for local development:

```env
# Wallet Connect Project ID (get from https://cloud.walletconnect.com)
VITE_WALLETCONNECT_PROJECT_ID=your_project_id

# For contract deployment
PRIVATE_KEY=your_private_key
ETHERSCAN_API_KEY=your_etherscan_key
```

## 🌐 Network Information

### Base Mainnet
- **Chain ID**: 8453
- **RPC URL**: https://mainnet.base.org
- **Explorer**: https://basescan.org
- **USDC Contract**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

### Base Sepolia (Testnet)
- **Chain ID**: 84532
- **RPC URL**: https://sepolia.base.org
- **Explorer**: https://sepolia.basescan.org
- **USDC Contract**: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`

## 🎮 Game Rules

### Betting
- **Numbers**: Choose from 1-24
- **Minimum Bet**: 1 USDC
- **Maximum Bet**: 500 USDC
- **One Bet Per Number**: Each number can only be bet on once per round

### Elimination
- **Frequency**: Every hour (3600 seconds)
- **Randomness**: Chainlink VRF ensures fair, verifiable elimination
- **Process**: One random number is eliminated until only one remains

### Winning
- **Winner**: Player who bet on the last remaining number
- **Payout**: Total pool minus 2% platform fee
- **Automatic**: Winnings are automatically credited to your account

### Fees
- **Platform Fee**: 2% of the total pool
- **Gas Fees**: Standard Base network fees (very low)
- **No Hidden Fees**: All costs are transparent and on-chain

## 🔒 Security

### Smart Contract Security
- **Audited Code**: Contracts follow best practices and security standards
- **Reentrancy Protection**: All external calls are protected
- **Access Control**: Admin functions are properly restricted
- **Pausable**: Contract can be paused for emergency maintenance
- **Upgradeable**: Future improvements without losing state

### Frontend Security
- **No Private Keys**: Wallet integration never accesses private keys
- **Secure RPC**: Uses official Base network endpoints
- **Input Validation**: All user inputs are validated client and server-side
- **Error Handling**: Graceful error handling for all edge cases

## 🧪 Testing

### Smart Contract Tests
```bash
cd contracts
forge test                    # Run all tests
forge test --gas-report      # Include gas usage
forge coverage               # Coverage report
```

### Frontend Tests
```bash
npm test                     # Run unit tests
npm run test:ui             # Interactive test UI
npm run test:coverage       # Coverage report
```

## 📊 Monitoring & Analytics

### On-Chain Events
The contract emits events for all major actions:
- `BetPlaced`: When a user places a bet
- `NumberEliminated`: When a number is eliminated
- `RoundCompleted`: When a round ends
- `RoundStarted`: When a new round begins
- `WinningsWithdrawn`: When winnings are claimed

### Transaction Tracking
All transactions can be tracked on Base block explorers:
- Bet placement transactions
- Elimination transactions
- Withdrawal transactions
- Contract interactions

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards
- TypeScript for type safety
- ESLint and Prettier for code formatting
- Comprehensive test coverage
- Clear commit messages
- Documentation for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- **Documentation**: Check this README and inline code comments
- **Issues**: Open a GitHub issue for bugs or feature requests
- **Discord**: Join our community Discord server
- **Email**: Contact us at support@laststanding.game

### Common Issues
- **Wallet Connection**: Ensure you're on the correct network (Base)
- **USDC Balance**: Make sure you have sufficient USDC for betting
- **Transaction Failures**: Check gas fees and network congestion
- **Approval Issues**: Ensure USDC spending is approved for the contract

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core game mechanics
- ✅ Base network deployment
- ✅ USDC integration
- ✅ Chainlink VRF integration

### Phase 2 (Q1 2024)
- 🔄 Mobile app development
- 🔄 Advanced betting strategies
- 🔄 Tournament mode
- 🔄 Social features

### Phase 3 (Q2 2024)
- 📋 Multi-chain deployment
- 📋 NFT rewards system
- 📋 Governance token
- 📋 DAO implementation

---

**Built with ❤️ on Base** | **Powered by Chainlink VRF** | **Secured by USDC**