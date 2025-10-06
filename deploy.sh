#!/bin/bash

# LastStanding Deployment Script
# This script helps deploy both smart contracts and frontend

set -e

echo "🚀 LastStanding Deployment Script"
echo "=================================="

# Check if required tools are installed
check_dependencies() {
    echo "📋 Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is not installed. Please install Node.js 18+"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo "❌ npm is not installed. Please install npm"
        exit 1
    fi
    
    echo "✅ Node.js and npm are installed"
}

# Install frontend dependencies
install_frontend_deps() {
    echo "📦 Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
}

# Build frontend
build_frontend() {
    echo "🏗️ Building frontend..."
    npm run build
    echo "✅ Frontend built successfully"
}

# Deploy smart contracts (requires Foundry)
deploy_contracts() {
    echo "📋 Smart Contract Deployment"
    
    if ! command -v forge &> /dev/null; then
        echo "⚠️ Foundry is not installed. Skipping contract deployment."
        echo "To install Foundry, run: curl -L https://foundry.paradigm.xyz | bash && foundryup"
        return
    fi
    
    cd contracts
    
    if [ ! -f .env ]; then
        echo "⚠️ contracts/.env file not found. Please copy .env.example and fill in values."
        cd ..
        return
    fi
    
    echo "🔨 Building contracts..."
    forge build
    
    echo "🧪 Running contract tests..."
    forge test
    
    echo "📋 Contract deployment ready. Run the following to deploy:"
    echo "cd contracts && forge script script/Deploy.s.sol --rpc-url \$BASE_SEPOLIA_RPC_URL --private-key \$PRIVATE_KEY --broadcast --verify"
    
    cd ..
}

# Main deployment function
main() {
    check_dependencies
    install_frontend_deps
    build_frontend
    deploy_contracts
    
    echo ""
    echo "🎉 Deployment preparation complete!"
    echo ""
    echo "Next steps:"
    echo "1. Set up environment variables (copy .env.example to .env)"
    echo "2. Deploy smart contracts to Base network"
    echo "3. Update contract addresses in src/contracts/config.ts"
    echo "4. Deploy frontend to hosting platform"
    echo ""
    echo "See DEPLOYMENT_CHECKLIST.md for detailed instructions."
}

# Run main function
main "$@"