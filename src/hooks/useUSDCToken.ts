import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits, formatUnits, Address, erc20Abi } from 'viem';
import { getContractConfig, USDC_CONFIG } from '../contracts/config';

export function useUSDCToken() {
  const { address, chainId } = useAccount();
  const contractConfig = chainId ? getContractConfig(chainId) : null;

  // Read USDC balance
  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: contractConfig?.usdc,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!contractConfig && !!address },
  });

  // Read USDC allowance for LastStanding contract
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: contractConfig?.usdc,
    abi: erc20Abi,
    functionName: 'allowance',
    args: address && contractConfig ? [address, contractConfig.lastStanding] : undefined,
    query: { enabled: !!contractConfig && !!address },
  });

  // Write contract for approvals
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Approve USDC spending
  const approve = async (amountUSDC: number) => {
    if (!contractConfig) throw new Error('Contract not configured');
    
    const amount = parseUnits(amountUSDC.toString(), USDC_CONFIG.decimals);
    
    writeContract({
      address: contractConfig.usdc,
      abi: erc20Abi,
      functionName: 'approve',
      args: [contractConfig.lastStanding, amount],
    });
  };

  // Approve maximum amount
  const approveMax = async () => {
    if (!contractConfig) throw new Error('Contract not configured');
    
    const maxAmount = BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff');
    
    writeContract({
      address: contractConfig.usdc,
      abi: erc20Abi,
      functionName: 'approve',
      args: [contractConfig.lastStanding, maxAmount],
    });
  };

  // Helper functions
  const formatBalance = (amount: bigint | undefined): string => {
    if (!amount) return '0';
    return formatUnits(amount, USDC_CONFIG.decimals);
  };

  const hasAllowance = (amountUSDC: number): boolean => {
    if (!allowance) return false;
    const requiredAmount = parseUnits(amountUSDC.toString(), USDC_CONFIG.decimals);
    return allowance >= requiredAmount;
  };

  const hasSufficientBalance = (amountUSDC: number): boolean => {
    if (!balance) return false;
    const requiredAmount = parseUnits(amountUSDC.toString(), USDC_CONFIG.decimals);
    return balance >= requiredAmount;
  };

  const refetchAll = () => {
    refetchBalance();
    refetchAllowance();
  };

  return {
    // Token data
    balance: formatBalance(balance),
    allowance: formatBalance(allowance),
    
    // Token interactions
    approve,
    approveMax,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
    
    // Utilities
    hasAllowance,
    hasSufficientBalance,
    refetchAll,
    formatBalance,
    
    // Config
    tokenConfig: USDC_CONFIG,
    contractConfig,
  };
}