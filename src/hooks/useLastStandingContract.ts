import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits, formatUnits, Address } from 'viem';
import { useState, useEffect } from 'react';
import { getContractConfig, USDC_CONFIG, GAME_CONFIG } from '../contracts/config';
import LastStandingABI from '../contracts/LastStanding.json';

export interface Round {
  roundId: bigint;
  startTime: bigint;
  endTime: bigint;
  totalPool: bigint;
  platformFee: bigint;
  eliminatedNumbers: bigint[];
  winningNumber: bigint;
  winner: Address;
  status: number; // 0: Preparing, 1: Active, 2: Completed, 3: Cancelled
  nextEliminationTime: bigint;
  vrfRequestId: string;
}

export interface Bet {
  betId: bigint;
  roundId: bigint;
  user: Address;
  number: bigint;
  amount: bigint;
  timestamp: bigint;
  status: number; // 0: Active, 1: Eliminated, 2: Won, 3: Cancelled
}

export function useLastStandingContract() {
  const { address, chainId } = useAccount();
  const [contractConfig, setContractConfig] = useState<ReturnType<typeof getContractConfig> | null>(null);

  useEffect(() => {
    if (chainId) {
      try {
        setContractConfig(getContractConfig(chainId));
      } catch (error) {
        console.error('Unsupported chain:', error);
        setContractConfig(null);
      }
    }
  }, [chainId]);

  // Read contract data
  const { data: currentRound, refetch: refetchCurrentRound } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getCurrentRound',
    query: { enabled: !!contractConfig },
  });

  const { data: userBets, refetch: refetchUserBets } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getUserBets',
    args: address && currentRound ? [address, (currentRound as Round).roundId] : undefined,
    query: { enabled: !!contractConfig && !!address && !!currentRound },
  });

  const { data: availableNumbers, refetch: refetchAvailableNumbers } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getAvailableNumbers',
    args: currentRound ? [(currentRound as Round).roundId] : undefined,
    query: { enabled: !!contractConfig && !!currentRound },
  });

  const { data: timeToNextElimination, refetch: refetchTimeToNextElimination } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getTimeToNextElimination',
    args: currentRound ? [(currentRound as Round).roundId] : undefined,
    query: { enabled: !!contractConfig && !!currentRound },
  });

  const { data: userWinnings, refetch: refetchUserWinnings } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getUserWinnings',
    args: address ? [address] : undefined,
    query: { enabled: !!contractConfig && !!address },
  });

  const { data: minBetAmount } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getMinBetAmount',
    query: { enabled: !!contractConfig },
  });

  const { data: maxBetAmount } = useReadContract({
    address: contractConfig?.lastStanding,
    abi: LastStandingABI.abi,
    functionName: 'getMaxBetAmount',
    query: { enabled: !!contractConfig },
  });

  // Write contract functions
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Helper functions to format data
  const formatRound = (round: any): Round | null => {
    if (!round) return null;
    return {
      roundId: round.roundId,
      startTime: round.startTime,
      endTime: round.endTime,
      totalPool: round.totalPool,
      platformFee: round.platformFee,
      eliminatedNumbers: round.eliminatedNumbers,
      winningNumber: round.winningNumber,
      winner: round.winner,
      status: round.status,
      nextEliminationTime: round.nextEliminationTime,
      vrfRequestId: round.vrfRequestId,
    };
  };

  const formatBets = (bets: any[]): Bet[] => {
    if (!bets) return [];
    return bets.map(bet => ({
      betId: bet.betId,
      roundId: bet.roundId,
      user: bet.user,
      number: bet.number,
      amount: bet.amount,
      timestamp: bet.timestamp,
      status: bet.status,
    }));
  };

  // Contract interaction functions
  const placeBet = async (number: number, amountUSDC: number) => {
    if (!contractConfig) throw new Error('Contract not configured');
    
    const amount = parseUnits(amountUSDC.toString(), USDC_CONFIG.decimals);
    
    writeContract({
      address: contractConfig.lastStanding,
      abi: LastStandingABI.abi,
      functionName: 'placeBet',
      args: [BigInt(number), amount],
    });
  };

  const eliminateNumber = async () => {
    if (!contractConfig) throw new Error('Contract not configured');
    
    writeContract({
      address: contractConfig.lastStanding,
      abi: LastStandingABI.abi,
      functionName: 'eliminateNumber',
    });
  };

  const withdrawWinnings = async () => {
    if (!contractConfig) throw new Error('Contract not configured');
    
    writeContract({
      address: contractConfig.lastStanding,
      abi: LastStandingABI.abi,
      functionName: 'withdrawWinnings',
    });
  };

  // Refetch all data
  const refetchAll = () => {
    refetchCurrentRound();
    refetchUserBets();
    refetchAvailableNumbers();
    refetchTimeToNextElimination();
    refetchUserWinnings();
  };

  // Format values for display
  const formatUSDC = (amount: bigint | undefined): string => {
    if (!amount) return '0';
    return formatUnits(amount, USDC_CONFIG.decimals);
  };

  const formatTimeRemaining = (timestamp: bigint | undefined): number => {
    if (!timestamp) return 0;
    const now = Math.floor(Date.now() / 1000);
    const remaining = Number(timestamp) - now;
    return Math.max(0, remaining);
  };

  return {
    // Contract config
    contractConfig,
    isSupported: !!contractConfig,
    
    // Contract data
    currentRound: formatRound(currentRound),
    userBets: formatBets(userBets as any[]),
    availableNumbers: (availableNumbers as bigint[])?.map(n => Number(n)) || [],
    eliminatedNumbers: formatRound(currentRound)?.eliminatedNumbers.map(n => Number(n)) || [],
    timeToNextElimination: formatTimeRemaining((timeToNextElimination as bigint)),
    userWinnings: formatUSDC(userWinnings as bigint),
    minBetAmount: formatUSDC(minBetAmount as bigint),
    maxBetAmount: formatUSDC(maxBetAmount as bigint),
    
    // Contract interactions
    placeBet,
    eliminateNumber,
    withdrawWinnings,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
    
    // Utilities
    refetchAll,
    formatUSDC,
    gameConfig: GAME_CONFIG,
  };
}