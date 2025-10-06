import { Address } from 'viem';

export interface ContractConfig {
  lastStanding: Address;
  usdc: Address;
  chainId: number;
  blockExplorer: string;
}

// Contract addresses for different networks
export const contracts: Record<string, ContractConfig> = {
  // Base Mainnet
  '8453': {
    lastStanding: '0x0000000000000000000000000000000000000000', // Update after deployment
    usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    chainId: 8453,
    blockExplorer: 'https://basescan.org',
  },
  // Base Sepolia Testnet
  '84532': {
    lastStanding: '0x0000000000000000000000000000000000000000', // Update after deployment
    usdc: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    chainId: 84532,
    blockExplorer: 'https://sepolia.basescan.org',
  },
};

// USDC token configuration
export const USDC_CONFIG = {
  decimals: 6,
  symbol: 'USDC',
  name: 'USD Coin',
};

// Game constants
export const GAME_CONFIG = {
  totalNumbers: 24,
  eliminationInterval: 3600, // 1 hour in seconds
  platformFeePercent: 200, // 2% in basis points
  minBetUSDC: 1, // 1 USDC
  maxBetUSDC: 500, // 500 USDC
};

export function getContractConfig(chainId: number): ContractConfig {
  const config = contracts[chainId.toString()];
  if (!config) {
    throw new Error(`Unsupported chain ID: ${chainId}`);
  }
  return config;
}