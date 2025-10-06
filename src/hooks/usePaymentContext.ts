import { useWalletClient } from "wagmi";
import { useCallback } from "react";
import { useLastStandingContract } from "./useLastStandingContract";

export function usePaymentContext(): {
  createSession: () => Promise<void>;
} {
  const { data: walletClient, isError, isLoading } = useWalletClient();
  const { needsApproval, approveUSDC, parseUSDC } = useLastStandingContract();

  const createSession = useCallback(async () => {
    if (!walletClient || !walletClient.account) throw new Error("please connect your wallet");
    if (isError) throw new Error("wallet not connected");
    if (isLoading) throw new Error("wallet is loading");
    
    console.log("Processing USDC payment with wallet:", walletClient.account.address);
    
    // This function is now used to handle USDC approvals for betting
    // The actual bet placement will be handled by the placeBet function in useGameState
    
    return Promise.resolve();
  }, [walletClient, isError, isLoading]);

  return { createSession };
}