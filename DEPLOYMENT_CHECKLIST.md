# 🚀 Deployment Checklist & Guide

## Pre-Deployment Setup

### 1. Install Required Tools

```bash
# Install Foundry for smart contract deployment
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Verify installation
forge --version
```

### 2. Environment Configuration

#### Frontend Environment
```bash
# Copy and fill environment variables
cp .env.example .env

# Required: Get WalletConnect Project ID from https://cloud.walletconnect.com/
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

#### Smart Contract Environment
```bash
# Copy and fill environment variables
cp contracts/.env.example contracts/.env

# Required variables:
PRIVATE_KEY=your_deployment_wallet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
VRF_SUBSCRIPTION_ID=your_chainlink_vrf_subscription_id
```

### 3. Chainlink VRF Setup

1. Go to [VRF Subscription Manager](https://vrf.chain.link/)
2. Connect wallet and switch to Base Sepolia (for testing)
3. Create new subscription
4. Fund with LINK tokens (minimum 2 LINK recommended)
5. Note the subscription ID for environment variables

## 🔧 Smart Contract Deployment

### Step 1: Deploy to Base Sepolia (Testnet)

```bash
cd contracts

# Install dependencies
forge install

# Compile contracts
forge build

# Deploy to testnet
forge script script/Deploy.s.sol \
  --rpc-url $BASE_SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### Step 2: Configure VRF Subscription

After deployment:
1. Copy the deployed contract address from the output
2. Go back to VRF Subscription Manager
3. Add the contract address as a consumer
4. Ensure subscription has sufficient LINK balance

### Step 3: Test the Contract

```bash
# Run tests against deployed contract
forge test --fork-url $BASE_SEPOLIA_RPC_URL

# Test a specific function
cast call [CONTRACT_ADDRESS] "getCurrentRound()" --rpc-url $BASE_SEPOLIA_RPC_URL
```

### Step 4: Deploy to Base Mainnet

Once testing is successful:

```bash
# Deploy to mainnet (ensure you have ETH for gas)
forge script script/Deploy.s.sol \
  --rpc-url $BASE_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### Step 5: Update Frontend Configuration

Update `src/contracts/config.ts` with deployed addresses:

```typescript
export const contracts: Record<string, ContractConfig> = {
  '8453': {
    lastStanding: '0xYOUR_MAINNET_CONTRACT_ADDRESS',
    // ... rest of config
  },
  '84532': {
    lastStanding: '0xYOUR_TESTNET_CONTRACT_ADDRESS',
    // ... rest of config
  },
};
```

## 🌐 Frontend Deployment

### Option A: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add VITE_WALLETCONNECT_PROJECT_ID production
```

### Option B: Deploy to Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=dist
```

### Option C: Manual Build

```bash
# Install dependencies
npm install

# Build for production
npm run build

# The dist/ folder contains the built application
# Upload to your preferred hosting service
```

## ✅ Post-Deployment Verification

### Smart Contract Verification

1. **Contract on Block Explorer**
   - Visit [BaseScan](https://basescan.org) or [Base Sepolia Explorer](https://sepolia.basescan.org)
   - Search for your contract address
   - Verify the contract is verified and readable

2. **Test Core Functions**
   ```bash
   # Check current round
   cast call [CONTRACT_ADDRESS] "getCurrentRound()" --rpc-url [RPC_URL]
   
   # Check available numbers
   cast call [CONTRACT_ADDRESS] "getAvailableNumbers(uint256)" 1 --rpc-url [RPC_URL]
   
   # Check min/max bet amounts
   cast call [CONTRACT_ADDRESS] "getMinBetAmount()" --rpc-url [RPC_URL]
   cast call [CONTRACT_ADDRESS] "getMaxBetAmount()" --rpc-url [RPC_URL]
   ```

3. **VRF Integration Test**
   - Wait for elimination time
   - Call `eliminateNumber()` function
   - Verify a number gets eliminated via VRF

### Frontend Verification

1. **Wallet Connection**
   - Test with MetaMask, Coinbase Wallet, WalletConnect
   - Verify network switching works correctly

2. **Contract Integration**
   - Check that game state loads from blockchain
   - Verify USDC balance displays correctly
   - Test bet placement flow (on testnet first)

3. **Error Handling**
   - Test with insufficient USDC balance
   - Test on unsupported networks
   - Verify graceful fallback to mock data

## 🔒 Security Checklist

### Smart Contract Security
- [ ] Contract deployed from secure environment
- [ ] Private keys stored securely (hardware wallet recommended)
- [ ] Contract ownership transferred to multisig (for production)
- [ ] Emergency pause functionality tested
- [ ] VRF subscription properly funded and monitored

### Frontend Security
- [ ] Environment variables properly configured
- [ ] No sensitive data in client-side code
- [ ] HTTPS enabled for production domain
- [ ] Content Security Policy headers configured

## 📊 Monitoring Setup

### Contract Monitoring
Set up alerts for:
- Low VRF subscription balance
- Failed VRF requests
- Unusual betting patterns
- Platform fee accumulation

### Frontend Monitoring
Monitor:
- Application uptime and performance
- User engagement metrics
- Error rates and crash reports
- Network-specific usage

## 🆘 Troubleshooting

### Common Issues

**Contract Deployment Fails**
- Check ETH balance for gas fees
- Verify network RPC URL is correct
- Ensure private key has proper format

**VRF Not Working**
- Verify subscription has LINK balance
- Check contract is added as consumer
- Confirm subscription ID is correct

**Frontend Build Fails**
- Run `npm install` to ensure dependencies
- Check Node.js version (18+ required)
- Verify environment variables are set

**Wallet Connection Issues**
- Verify WalletConnect Project ID
- Check network configuration
- Test with different wallet providers

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review deployment logs for error messages
3. Test on testnet before mainnet deployment
4. Open an issue with detailed error information

## 🎯 Success Metrics

Your deployment is successful when:
- [ ] Smart contracts deployed and verified on Base
- [ ] VRF integration working (numbers eliminating hourly)
- [ ] Frontend loads and connects to contracts
- [ ] Users can place bets with USDC
- [ ] Winnings are properly distributed
- [ ] All tests pass on both testnet and mainnet