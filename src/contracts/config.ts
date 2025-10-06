import { Address } from 'viem';
import LastStandingABI from './LastStandingABI.json';

// Contract addresses for different networks
export const CONTRACTS = {
  // Base Sepolia (testnet)
  84532: {
    LastStanding: '0x0000000000000000000000000000000000000000' as Address, // To be updated after deployment
    USDC: '0x036CbD53842c5426634e7929541eC2318f3dCF7e' as Address, // Base Sepolia USDC
  },
  // Base Mainnet
  8453: {
    LastStanding: '0x0000000000000000000000000000000000000000' as Address, // To be updated after deployment
    USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as Address, // Base Mainnet USDC
  },
} as const;

// Contract ABIs
export const ABIS = {
  LastStanding: LastStandingABI,
  // Standard ERC20 ABI for USDC
  ERC20: [
    {
      "inputs": [
        {"internalType": "address", "name": "spender", "type": "address"},
        {"internalType": "uint256", "name": "amount", "type": "uint256"}
      ],
      "name": "approve",
      "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {"internalType": "address", "name": "account", "type": "address"}
      ],
      "name": "balanceOf",
      "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {"internalType": "address", "name": "owner", "type": "address"},
        {"internalType": "address", "name": "spender", "type": "address"}
      ],
      "name": "allowance",
      "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "decimals",
      "outputs": [{"internalType": "uint8", "name": "", "type": "uint8"}],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;

// Helper function to get contract address for current chain
export function getContractAddress(chainId: number, contract: keyof typeof CONTRACTS[84532]): Address {
  const contracts = CONTRACTS[chainId as keyof typeof CONTRACTS];
  if (!contracts) {
    throw new Error(`Unsupported chain ID: ${chainId}`);
  }
  return contracts[contract];
}

// Round status enum
export enum RoundStatus {
  Pending = 0,
  Active = 1,
  Completed = 2,
  Cancelled = 3,
}

// Bet status enum
export enum BetStatus {
  Active = 0,
  Eliminated = 1,
  Won = 2,
  Cancelled = 3,
}

// TypeScript types for contract data
export interface Round {
  roundId: bigint;
  startTime: bigint;
  endTime: bigint;
  totalPool: bigint;
  platformFee: bigint;
  eliminatedNumbers: bigint[];
  winningNumber: bigint;
  winner: Address;
  status: RoundStatus;
  lastEliminationTime: bigint;
  eliminationInterval: bigint;
}

export interface Bet {
  betId: bigint;
  roundId: bigint;
  user: Address;
  number: bigint;
  amount: bigint;
  timestamp: bigint;
  isWinner: boolean;
  status: BetStatus;
}

// Constants
export const USDC_DECIMALS = 6;
export const MIN_BET_AMOUNT = 1_000_000n; // 1 USDC (6 decimals)
export const MAX_BET_AMOUNT = 1000_000_000n; // 1000 USDC
export const PLATFORM_FEE_RATE = 200n; // 2% in basis points
export const TOTAL_NUMBERS = 24;