import React, { useState } from 'react';
import { useLastStandingContract } from '../hooks/useLastStandingContract';

interface ApprovalButtonProps {
  amount: string;
  onApproved: () => void;
  disabled?: boolean;
}

const ApprovalButton: React.FC<ApprovalButtonProps> = ({ 
  amount, 
  onApproved, 
  disabled = false 
}) => {
  const [isApproving, setIsApproving] = useState(false);
  const { needsApproval, approveUSDC, parseUSDC } = useLastStandingContract();

  const handleApprove = async () => {
    if (!amount || disabled) return;

    setIsApproving(true);
    try {
      const amountWei = parseUSDC(amount);
      await approveUSDC(amountWei);
      onApproved();
    } catch (error) {
      console.error('Approval failed:', error);
    } finally {
      setIsApproving(false);
    }
  };

  if (!needsApproval(amount)) {
    return null;
  }

  return (
    <button
      onClick={handleApprove}
      disabled={disabled || isApproving}
      className="w-full px-6 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium transition-all shadow-glow hover:shadow-glow-accent disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isApproving ? 'Approving...' : `Approve ${amount} USDC`}
    </button>
  );
};

export default ApprovalButton;