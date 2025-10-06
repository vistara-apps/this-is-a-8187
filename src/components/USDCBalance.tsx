import React from 'react';
import { useLastStandingContract } from '../hooks/useLastStandingContract';
import { useAccount } from 'wagmi';

const USDCBalance: React.FC = () => {
  const { isConnected } = useAccount();
  const { usdcBalance, formatUSDC } = useLastStandingContract();

  if (!isConnected) {
    return null;
  }

  return (
    <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">USDC Balance</h3>
        <div className="text-2xl font-bold text-primary">
          {usdcBalance ? formatUSDC(usdcBalance) : '0'} USDC
        </div>
        <p className="text-sm text-text-muted mt-1">
          Available for betting
        </p>
      </div>
    </div>
  );
};

export default USDCBalance;