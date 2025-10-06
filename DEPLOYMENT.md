# Deployment Guide

This guide covers deploying the LastStanding smart contracts and frontend application.

## Prerequisites

### For Smart Contract Deployment
- [Foundry](https://book.getfoundry.sh/getting-started/installation) installed
- Private key with ETH for gas fees on Base network
- [Etherscan API key](https://etherscan.io/apis) for contract verification
- [Chainlink VRF subscription](https://vrf.chain.link/) on Base network

### For Frontend Deployment
- Node.js 18+ and npm
- Vercel, Netlify, or similar hosting platform account
- WalletConnect Project ID from [WalletConnect Cloud](https://cloud.walletconnect.com/)

## Smart Contract Deployment

### 1. Setup Environment

Create a `.env` file in the `contracts/` directory:

```bash
# Deployment
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key

# Network RPC URLs
BASE_RPC_URL=https://mainnet.base.org
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org

# Chainlink VRF Configuration
VRF_SUBSCRIPTION_ID=your_subscription_id
```

### 2. Install Dependencies

```bash
cd contracts
forge install
```

### 3. Deploy to Base Sepolia (Testnet)

First, deploy to testnet for testing:

```bash
# Compile contracts
forge build

# Deploy to Base Sepolia
forge script script/Deploy.s.sol \
  --rpc-url $BASE_SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY

# Note the deployed contract address from the output
```

### 4. Configure Chainlink VRF

1. Go to [VRF Subscription Manager](https://vrf.chain.link/)
2. Create a new subscription on Base Sepolia
3. Add your deployed contract as a consumer
4. Fund the subscription with LINK tokens

### 5. Test the Deployment

```bash
# Run integration tests against deployed contract
forge test --fork-url $BASE_SEPOLIA_RPC_URL
```

### 6. Deploy to Base Mainnet

Once testing is complete:

```bash
forge script script/Deploy.s.sol \
  --rpc-url $BASE_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### 7. Update Contract Addresses

Update the contract addresses in `src/contracts/config.ts`:

```typescript
export const contracts: Record<string, ContractConfig> = {
  '8453': {
    lastStanding: '0xYOUR_MAINNET_CONTRACT_ADDRESS',
    usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    chainId: 8453,
    blockExplorer: 'https://basescan.org',
  },
  '84532': {
    lastStanding: '0xYOUR_TESTNET_CONTRACT_ADDRESS',
    usdc: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    chainId: 84532,
    blockExplorer: 'https://sepolia.basescan.org',
  },
};
```

## Frontend Deployment

### 1. Environment Setup

Create a `.env` file in the root directory:

```bash
# WalletConnect Project ID
VITE_WALLETCONNECT_PROJECT_ID=your_project_id

# Optional: Analytics and monitoring
VITE_ANALYTICS_ID=your_analytics_id
```

### 2. Update Configuration

Ensure `src/wagmi.ts` has the correct project ID:

```typescript
export const config = getDefaultConfig({
  appName: 'LastStanding',
  projectId: process.env.VITE_WALLETCONNECT_PROJECT_ID!,
  chains: [base, baseSepolia],
  ssr: false,
});
```

### 3. Build and Test

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build for production
npm run build

# Test production build locally
npm run preview
```

### 4. Deploy to Vercel

#### Option A: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add VITE_WALLETCONNECT_PROJECT_ID production
```

#### Option B: GitHub Integration

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### 5. Deploy to Netlify

#### Option A: Netlify CLI

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=dist
```

#### Option B: Git Integration

1. Connect repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

### 6. Custom Domain Setup

#### For Vercel:
1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed

#### For Netlify:
1. Go to Site Settings → Domain Management
2. Add custom domain
3. Configure DNS records

## Post-Deployment Checklist

### Smart Contract
- [ ] Contract deployed and verified on block explorer
- [ ] Chainlink VRF subscription configured and funded
- [ ] Contract ownership transferred to multisig (recommended)
- [ ] Emergency pause functionality tested
- [ ] Platform fee withdrawal tested

### Frontend
- [ ] Application loads correctly on all supported networks
- [ ] Wallet connection works with major wallets
- [ ] Contract interactions function properly
- [ ] Error handling works for edge cases
- [ ] Mobile responsiveness verified
- [ ] Performance metrics acceptable

### Security
- [ ] Smart contract audited (recommended for mainnet)
- [ ] Frontend security headers configured
- [ ] SSL/TLS certificate active
- [ ] Environment variables secured
- [ ] Access logs monitored

## Monitoring and Maintenance

### Smart Contract Monitoring

Set up monitoring for:
- Contract events (bets, eliminations, wins)
- Gas usage and optimization opportunities
- VRF request failures
- Platform fee accumulation

### Frontend Monitoring

Monitor:
- Application performance and uptime
- User engagement metrics
- Error rates and crash reports
- Network-specific usage patterns

### Regular Maintenance

- Update dependencies regularly
- Monitor for security vulnerabilities
- Backup important data and configurations
- Review and optimize gas usage
- Update documentation as needed

## Troubleshooting

### Common Deployment Issues

#### Smart Contract
- **Verification Failed**: Check Etherscan API key and contract source code
- **VRF Not Working**: Ensure subscription is funded and contract is added as consumer
- **Gas Estimation Failed**: Check network congestion and gas price settings

#### Frontend
- **Build Failures**: Check Node.js version and dependency compatibility
- **Wallet Connection Issues**: Verify WalletConnect project ID and network configuration
- **Contract Interaction Errors**: Ensure contract addresses are correct for each network

### Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Review deployment logs for error messages
3. Test on testnet first before mainnet deployment
4. Open an issue on GitHub with detailed error information
5. Join our Discord community for real-time support

## Security Considerations

### Smart Contract Security
- Use a hardware wallet for deployment keys
- Consider using a multisig wallet for contract ownership
- Implement timelock for critical parameter changes
- Regular security audits for major updates

### Frontend Security
- Use environment variables for sensitive configuration
- Implement Content Security Policy (CSP) headers
- Regular dependency updates and vulnerability scans
- Monitor for suspicious activity and usage patterns

### Operational Security
- Secure backup of all deployment keys and configurations
- Implement monitoring and alerting for critical events
- Regular testing of emergency procedures
- Documentation of incident response procedures