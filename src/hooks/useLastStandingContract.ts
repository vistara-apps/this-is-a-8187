import { useAccount, useReadContract, useWriteContract, useWatchContractEvent, useChainId } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { useState, useEffect } from 'react';
import { 
  ABIS, 
  getContractAddress, 
  Round, 
  Bet, 
  RoundStatus, 
  BetStatus,
  USDC_DECIMALS,
  MIN_BET_AMOUNT,
  MAX_BET_AMOUNT,
  TOTAL_NUMBERS
} from '../contracts/config';

export function useLastStandingContract() {
  const { address } = useAccount();
  const chainId = useChainId();
  const { writeContract } = useWriteContract();
  
  const contractAddress = getContractAddress(chainId, 'LastStanding');
  const usdcAddress = getContractAddress(chainId, 'USDC');

  // Read current round
  const { data: currentRound, refetch: refetchCurrentRound } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getCurrentRound',
  });

  // Read user bets for current round
  const { data: userBets, refetch: refetchUserBets } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getUserBets',
    args: address && currentRound ? [address, (currentRound as Round).roundId] : undefined,
    query: {
      enabled: !!address && !!currentRound,
    },
  });

  // Read available numbers
  const { data: availableNumbers, refetch: refetchAvailableNumbers } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getAvailableNumbers',
    args: currentRound ? [(currentRound as Round).roundId] : undefined,
    query: {
      enabled: !!currentRound,
    },
  });

  // Read eliminated numbers
  const { data: eliminatedNumbers, refetch: refetchEliminatedNumbers } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getEliminatedNumbers',
    args: currentRound ? [(currentRound as Round).roundId] : undefined,
    query: {
      enabled: !!currentRound,
    },
  });

  // Read USDC balance
  const { data: usdcBalance, refetch: refetchUsdcBalance } = useReadContract({
    address: usdcAddress,
    abi: ABIS.ERC20,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Read USDC allowance
  const { data: usdcAllowance, refetch: refetchUsdcAllowance } = useReadContract({
    address: usdcAddress,
    abi: ABIS.ERC20,
    functionName: 'allowance',
    args: address ? [address, contractAddress] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Read min/max bet amounts
  const { data: minBetAmount } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getMinBetAmount',
  });

  const { data: maxBetAmount } = useReadContract({
    address: contractAddress,
    abi: ABIS.LastStanding,
    functionName: 'getMaxBetAmount',
  });

  // State for time calculations
  const [timeToNextElimination, setTimeToNextElimination] = useState<number>(0);

  // Calculate time to next elimination
  useEffect(() => {
    if (!currentRound) return;

    const round = currentRound as Round;
    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const nextElimination = Number(round.lastEliminationTime + round.eliminationInterval);
      const timeLeft = Math.max(0, nextElimination - now);
      setTimeToNextElimination(timeLeft);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [currentRound]);

  // Watch for contract events
  useWatchContractEvent({
    address: contractAddress,
    abi: ABIS.LastStanding,
    eventName: 'BetPlaced',
    onLogs: () => {
      refetchCurrentRound();
      refetchUserBets();
      refetchUsdcBalance();
      refetchUsdcAllowance();
    },
  });

  useWatchContractEvent({
    address: contractAddress,
    abi: ABIS.LastStanding,
    eventName: 'NumberEliminated',
    onLogs: () => {
      refetchCurrentRound();
      refetchAvailableNumbers();
      refetchEliminatedNumbers();
      refetchUserBets();
    },
  });

  useWatchContractEvent({
    address: contractAddress,
    abi: ABIS.LastStanding,
    eventName: 'RoundCompleted',
    onLogs: () => {
      refetchCurrentRound();
      refetchUserBets();
    },
  });

  // Contract write functions
  const approveUSDC = async (amount: bigint) => {
    return writeContract({
      address: usdcAddress,
      abi: ABIS.ERC20,
      functionName: 'approve',
      args: [contractAddress, amount],
    });
  };

  const placeBet = async (number: number, amount: string) => {
    if (!currentRound) throw new Error('No active round');
    
    const amountWei = parseUnits(amount, USDC_DECIMALS);
    const round = currentRound as Round;
    
    return writeContract({
      address: contractAddress,
      abi: ABIS.LastStanding,
      functionName: 'placeBet',
      args: [round.roundId, BigInt(number), amountWei],
    });
  };

  const withdrawPrize = async (roundId: bigint) => {
    return writeContract({
      address: contractAddress,
      abi: ABIS.LastStanding,
      functionName: 'withdrawPrize',
      args: [roundId],
    });
  };

  // Helper functions
  const formatUSDC = (amount: bigint | undefined) => {
    if (!amount) return '0';
    return formatUnits(amount, USDC_DECIMALS);
  };

  const parseUSDC = (amount: string) => {
    return parseUnits(amount, USDC_DECIMALS);
  };

  const isNumberAvailable = (number: number): boolean => {
    if (!availableNumbers) return false;
    return (availableNumbers as bigint[]).some(n => Number(n) === number);
  };

  const isNumberEliminated = (number: number): boolean => {
    if (!eliminatedNumbers) return false;
    return (eliminatedNumbers as bigint[]).some(n => Number(n) === number);
  };

  const getUserBetForNumber = (number: number): Bet | undefined => {
    if (!userBets) return undefined;
    return (userBets as Bet[]).find(bet => Number(bet.number) === number);
  };

  const needsApproval = (amount: string): boolean => {
    if (!usdcAllowance) return true;
    const amountWei = parseUSDC(amount);
    return (usdcAllowance as bigint) < amountWei;
  };

  const canEliminateNumber = (): boolean => {
    return timeToNextElimination <= 0;
  };

  const isRoundActive = (): boolean => {
    if (!currentRound) return false;
    return (currentRound as Round).status === RoundStatus.Active;
  };

  return {
    // Contract data
    currentRound: currentRound as Round | undefined,
    userBets: userBets as Bet[] | undefined,
    availableNumbers: availableNumbers as bigint[] | undefined,
    eliminatedNumbers: eliminatedNumbers as bigint[] | undefined,
    usdcBalance: usdcBalance as bigint | undefined,
    usdcAllowance: usdcAllowance as bigint | undefined,
    minBetAmount: minBetAmount as bigint | undefined,
    maxBetAmount: maxBetAmount as bigint | undefined,
    
    // Computed values
    timeToNextElimination,
    
    // Contract functions
    approveUSDC,
    placeBet,
    withdrawPrize,
    
    // Helper functions
    formatUSDC,
    parseUSDC,
    isNumberAvailable,
    isNumberEliminated,
    getUserBetForNumber,
    needsApproval,
    canEliminateNumber,
    isRoundActive,
    
    // Refetch functions
    refetchAll: () => {
      refetchCurrentRound();
      refetchUserBets();
      refetchAvailableNumbers();
      refetchEliminatedNumbers();
      refetchUsdcBalance();
      refetchUsdcAllowance();
    },
  };
}