import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'LastStanding',
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '9f4bd472c01ba49282b42e5e1874c2af',
  chains: [base, baseSepolia],
  ssr: false,
});

// Custom chain configurations if needed
export const supportedChains = [base, baseSepolia];

export const defaultChain = baseSepolia; // Use testnet by default