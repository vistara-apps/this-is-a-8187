# LastStanding - Decentralized Elimination Game

A thrilling blockchain-based elimination game where players bet on numbers and the last standing number wins the entire pool. Built on Base with USDC integration and Chainlink VRF for provably fair gameplay.

## 🎯 Game Overview

LastStanding is a decentralized game where:
- **24 numbers** are available for betting (1-24)
- Players bet **USDC** on their chosen number
- Numbers are **eliminated randomly** every hour using Chainlink VRF
- The **last remaining number** wins the entire prize pool
- **2% platform fee** ensures sustainable operations

## 🏗️ Architecture

### Smart Contracts
- **LastStanding.sol**: Core game logic with USDC integration
- **Chainlink VRF**: Provably fair random number elimination
- **Base Network**: Low fees and fast transactions
- **Security Features**: Reentrancy protection, pausable, access control

### Frontend
- **React + TypeScript**: Modern, responsive UI
- **Wagmi + RainbowKit**: Seamless wallet integration
- **Real-time Updates**: Live game state via contract events
- **USDC Integration**: Approval flow and balance management

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A Web3 wallet (MetaMask, WalletConnect, etc.)
- USDC on Base network for betting

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd laststanding
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open your browser**
Navigate to `http://localhost:5173`

## 🎮 How to Play

1. **Connect Wallet**: Click "Connect Wallet" and choose your preferred wallet
2. **Get USDC**: Ensure you have USDC on Base network
3. **Choose Number**: Select any available number from 1-24
4. **Place Bet**: Enter your bet amount (minimum 1 USDC)
5. **Approve USDC**: Approve the contract to spend your USDC (one-time)
6. **Confirm Bet**: Submit your transaction to place the bet
7. **Wait for Eliminations**: Numbers are eliminated every hour
8. **Win Prize**: If your number is the last standing, claim your prize!

## 🔧 Smart Contract Deployment

### Setup
```bash
cd contracts
forge install
cp .env.example .env
# Edit .env with your configuration
```

### Deploy to Base Sepolia (Testnet)
```bash
forge script script/Deploy.s.sol --rpc-url https://sepolia.base.org --broadcast --verify
```

### Deploy to Base Mainnet
```bash
forge script script/Deploy.s.sol --rpc-url https://mainnet.base.org --broadcast --verify
```

## 📊 Contract Addresses

### Base Sepolia (Testnet)
- **USDC**: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`
- **LastStanding**: *To be updated after deployment*

### Base Mainnet
- **USDC**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- **LastStanding**: *To be updated after deployment*

## 🧪 Testing

### Smart Contract Tests
```bash
cd contracts
forge test -vvv
```

### Frontend Development
```bash
npm run dev
```

## 🔒 Security Features

- **Chainlink VRF**: Provably fair randomness
- **Reentrancy Protection**: Safe against common attacks
- **Access Control**: Owner-only administrative functions
- **Input Validation**: Comprehensive parameter checking
- **Pausable Contract**: Emergency stop functionality
- **USDC Integration**: Stable, audited token standard

## 📱 Features

### Game Features
- **Real-time Updates**: Live elimination ticker
- **Responsive Design**: Works on desktop and mobile
- **Wallet Integration**: Support for major wallets
- **USDC Payments**: Stable cryptocurrency betting
- **Fair Randomness**: Chainlink VRF integration

### Technical Features
- **TypeScript**: Full type safety
- **React Hooks**: Modern state management
- **Event Listening**: Real-time contract events
- **Error Handling**: Comprehensive error management
- **Gas Optimization**: Efficient contract interactions

## 🎨 UI Components

- **NumberGrid**: Interactive number selection
- **CountdownTimer**: Time to next elimination
- **PoolCounter**: Current prize pool display
- **EliminationTicker**: Recent eliminations feed
- **BetCard**: User's active bets
- **Leaderboard**: Top players and winners

## 🔧 Configuration

### Environment Variables
```env
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
VITE_CONTRACT_ADDRESS=deployed_contract_address
```

### Contract Configuration
- **Min Bet**: 1 USDC
- **Max Bet**: 1000 USDC
- **Platform Fee**: 2%
- **Elimination Interval**: 1 hour
- **Total Numbers**: 24

## 🚀 Deployment

### Frontend Deployment
```bash
npm run build
# Deploy the dist/ folder to your hosting provider
```

### Smart Contract Verification
Contracts are automatically verified on deployment using Foundry's built-in verification.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in `/contracts/README.md`
- Review the smart contract tests for usage examples

## 🔮 Roadmap

- [ ] Multi-round tournaments
- [ ] NFT rewards for winners
- [ ] Social features and leaderboards
- [ ] Mobile app development
- [ ] Additional networks support

---

**⚠️ Disclaimer**: This is a gambling application. Please play responsibly and only bet what you can afford to lose.