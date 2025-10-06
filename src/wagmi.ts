import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'LastStanding',
  projectId: 'YOUR_PROJECT_ID', // Get this from WalletConnect Cloud
  chains: [base, baseSepolia],
  ssr: false,
});

// Custom chain configurations if needed
export const supportedChains = [base, baseSepolia];

export const defaultChain = baseSepolia; // Use testnet by default