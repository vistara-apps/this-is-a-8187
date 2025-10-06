import { useWalletClient, useAccount } from "wagmi";
import { useCallback } from "react";
import { useUSDCToken } from "./useUSDCToken";

export function usePaymentContext(): {
  createSession: (amountUSDC?: number) => Promise<void>;
  approveUSDC: (amountUSDC: number) => Promise<void>;
  hasAllowance: (amountUSDC: number) => boolean;
  hasSufficientBalance: (amountUSDC: number) => boolean;
  balance: string;
  isPending: boolean;
  isConfirming: boolean;
  error: Error | null;
} {
  const { data: walletClient, isError, isLoading } = useWalletClient();
  const { isConnected } = useAccount();
  const {
    approve,
    hasAllowance,
    hasSufficientBalance,
    balance,
    isPending,
    isConfirming,
    error,
    contractConfig,
  } = useUSDCToken();

  const createSession = useCallback(async (amountUSDC: number = 1) => {
    if (!isConnected) throw new Error("Please connect your wallet");
    if (!walletClient || !walletClient.account) throw new Error("Wallet not available");
    if (isError) throw new Error("Wallet connection error");
    if (isLoading) throw new Error("Wallet is loading");
    
    console.log("Creating payment session with wallet:", walletClient.account.address);
    
    // Check if we're on a supported network
    if (!contractConfig) {
      throw new Error("Unsupported network. Please switch to Base or Base Sepolia.");
    }

    // Check USDC balance
    if (!hasSufficientBalance(amountUSDC)) {
      throw new Error(`Insufficient USDC balance. You need ${amountUSDC} USDC but only have ${balance} USDC.`);
    }

    // Check USDC allowance
    if (!hasAllowance(amountUSDC)) {
      throw new Error("Insufficient USDC allowance. Please approve USDC spending first.");
    }

    console.log("Payment session ready - USDC approved and sufficient balance");
  }, [walletClient, isError, isLoading, isConnected, contractConfig, hasAllowance, hasSufficientBalance, balance]);

  const approveUSDC = useCallback(async (amountUSDC: number) => {
    if (!isConnected) throw new Error("Please connect your wallet");
    if (!contractConfig) throw new Error("Unsupported network");
    
    await approve(amountUSDC);
  }, [isConnected, contractConfig, approve]);

  return { 
    createSession, 
    approveUSDC,
    hasAllowance,
    hasSufficientBalance,
    balance,
    isPending,
    isConfirming,
    error,
  };
}