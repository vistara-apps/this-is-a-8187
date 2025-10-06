#!/bin/bash

# LastStanding Deployment Script
echo "🚀 LastStanding Deployment Script"
echo "=================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

# Build frontend
echo "🏗️ Building frontend..."
npm run build

# Check if contracts directory exists
if [ -d "contracts" ]; then
    echo "📋 Smart contract setup found"
    cd contracts
    
    # Check if Foundry is installed
    if command -v forge &> /dev/null; then
        echo "🔨 Building smart contracts..."
        forge build
        
        echo "🧪 Running smart contract tests..."
        forge test
        
        echo "✅ Smart contracts built and tested successfully"
    else
        echo "⚠️ Foundry not found. Please install Foundry to build smart contracts:"
        echo "   curl -L https://foundry.paradigm.xyz | bash"
        echo "   foundryup"
    fi
    
    cd ..
else
    echo "⚠️ No contracts directory found"
fi

echo ""
echo "🎉 Deployment preparation complete!"
echo ""
echo "Next steps:"
echo "1. Deploy smart contracts to Base network:"
echo "   cd contracts"
echo "   forge script script/Deploy.s.sol --rpc-url <RPC_URL> --broadcast --verify"
echo ""
echo "2. Update contract addresses in src/contracts/config.ts"
echo ""
echo "3. Deploy frontend to your hosting provider"
echo "   - Upload the dist/ folder contents"
echo "   - Configure environment variables"
echo ""
echo "4. Test the application on testnet before mainnet deployment"
echo ""
echo "📚 For detailed instructions, see README.md"