import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useLastStandingContract } from './useLastStandingContract';

interface Round {
  roundId: number;
  startTime: Date;
  endTime: Date;
  status: 'Active' | 'Completed' | 'Cancelled' | 'Preparing';
  totalPool: number;
  platformSeed: number;
  eliminatedNumbers: number[];
  winningNumber?: number;
  winner?: string;
}

interface Bet {
  betId: string;
  roundId: number;
  user: string;
  number: number;
  amount: number;
  timestamp: Date;
  isWinner: boolean;
  status: 'active' | 'eliminated' | 'won' | 'cancelled';
}

const statusMap = ['Preparing', 'Active', 'Completed', 'Cancelled'] as const;
const betStatusMap = ['active', 'eliminated', 'won', 'cancelled'] as const;

export const useGameState = () => {
  const { address } = useAccount();
  const {
    currentRound: contractRound,
    userBets: contractUserBets,
    availableNumbers: contractAvailableNumbers,
    eliminatedNumbers: contractEliminatedNumbers,
    timeToNextElimination: contractTimeToNextElimination,
    placeBet: contractPlaceBet,
    isSupported,
    formatUSDC,
    refetchAll,
    isPending,
    isConfirming,
    isConfirmed,
    error,
  } = useLastStandingContract();

  // Fallback to mock data if contract is not available
  const [mockCurrentRound] = useState<Round>({
    roundId: 42,
    startTime: new Date(Date.now() - 3 * 3600000),
    endTime: new Date(Date.now() + 21 * 3600000),
    status: 'Active',
    totalPool: 123.45,
    platformSeed: 2.47,
    eliminatedNumbers: [15, 3, 22],
  });

  const [mockUserBets] = useState<Bet[]>([]);
  const [mockTimeToNextElimination, setMockTimeToNextElimination] = useState(2847);

  // Use contract data if available, otherwise use mock data
  const currentRound: Round = isSupported && contractRound ? {
    roundId: Number(contractRound.roundId),
    startTime: new Date(Number(contractRound.startTime) * 1000),
    endTime: contractRound.endTime > 0 ? new Date(Number(contractRound.endTime) * 1000) : new Date(),
    status: statusMap[contractRound.status] || 'Active',
    totalPool: parseFloat(formatUSDC(contractRound.totalPool)),
    platformSeed: parseFloat(formatUSDC(contractRound.platformFee)),
    eliminatedNumbers: contractEliminatedNumbers,
    winningNumber: contractRound.winningNumber > 0 ? Number(contractRound.winningNumber) : undefined,
    winner: contractRound.winner !== '0x0000000000000000000000000000000000000000' ? contractRound.winner : undefined,
  } : mockCurrentRound;

  const userBets: Bet[] = isSupported && contractUserBets ? contractUserBets.map(bet => ({
    betId: bet.betId.toString(),
    roundId: Number(bet.roundId),
    user: bet.user,
    number: Number(bet.number),
    amount: parseFloat(formatUSDC(bet.amount)),
    timestamp: new Date(Number(bet.timestamp) * 1000),
    isWinner: bet.status === 2, // Won status
    status: betStatusMap[bet.status] || 'active',
  })) : mockUserBets;

  const availableNumbers = isSupported ? contractAvailableNumbers : 
    Array.from({ length: 24 }, (_, i) => i + 1).filter(n => !mockCurrentRound.eliminatedNumbers.includes(n));

  const eliminatedNumbers = isSupported ? contractEliminatedNumbers : mockCurrentRound.eliminatedNumbers;

  const timeToNextElimination = isSupported ? contractTimeToNextElimination : mockTimeToNextElimination;

  const isRoundActive = currentRound.status === 'Active';

  // Mock countdown timer for fallback
  useEffect(() => {
    if (!isSupported) {
      const interval = setInterval(() => {
        setMockTimeToNextElimination(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isSupported]);

  // Refetch contract data when transaction is confirmed
  useEffect(() => {
    if (isConfirmed) {
      refetchAll();
    }
  }, [isConfirmed, refetchAll]);

  const placeBet = async (number: number, amount: number) => {
    if (isSupported) {
      await contractPlaceBet(number, amount);
    } else {
      // Mock implementation for demo
      console.log(`Mock bet placed: ${number} for ${amount} USDC`);
    }
  };

  return {
    currentRound,
    availableNumbers,
    eliminatedNumbers,
    userBets,
    timeToNextElimination,
    placeBet,
    isRoundActive,
    isSupported,
    // Transaction states
    isPending,
    isConfirming,
    isConfirmed,
    error,
  };
};