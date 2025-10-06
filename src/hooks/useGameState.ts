import { useLastStandingContract } from './useLastStandingContract';
import { RoundStatus, BetStatus, TOTAL_NUMBERS } from '../contracts/config';

// Legacy interface for backwards compatibility
interface LegacyRound {
  roundId: number;
  startTime: Date;
  endTime: Date;
  status: 'Active' | 'Completed' | 'Cancelled';
  totalPool: number;
  platformSeed: number;
  eliminatedNumbers: number[];
  winningNumber?: number;
  winner?: string;
}

interface LegacyBet {
  betId: string;
  roundId: number;
  user: string;
  number: number;
  amount: number;
  timestamp: Date;
  isWinner: boolean;
  status: 'active' | 'eliminated' | 'won' | 'cancelled';
}

export const useGameState = () => {
  const {
    currentRound,
    userBets,
    availableNumbers,
    eliminatedNumbers,
    timeToNextElimination,
    formatUSDC,
    isRoundActive,
    placeBet: contractPlaceBet,
    isNumberAvailable,
  } = useLastStandingContract();

  // Convert contract data to legacy format for backwards compatibility
  const legacyCurrentRound: LegacyRound = currentRound ? {
    roundId: Number(currentRound.roundId),
    startTime: new Date(Number(currentRound.startTime) * 1000),
    endTime: currentRound.endTime > 0 ? new Date(Number(currentRound.endTime) * 1000) : new Date(),
    status: currentRound.status === RoundStatus.Active ? 'Active' : 
            currentRound.status === RoundStatus.Completed ? 'Completed' : 'Cancelled',
    totalPool: parseFloat(formatUSDC(currentRound.totalPool)),
    platformSeed: parseFloat(formatUSDC(currentRound.platformFee)),
    eliminatedNumbers: eliminatedNumbers?.map(n => Number(n)) || [],
    winningNumber: currentRound.winningNumber > 0 ? Number(currentRound.winningNumber) : undefined,
    winner: currentRound.winner !== '0x0000000000000000000000000000000000000000' ? currentRound.winner : undefined,
  } : {
    roundId: 0,
    startTime: new Date(),
    endTime: new Date(),
    status: 'Active' as const,
    totalPool: 0,
    platformSeed: 0,
    eliminatedNumbers: [],
  };

  const legacyUserBets: LegacyBet[] = userBets?.map(bet => ({
    betId: bet.betId.toString(),
    roundId: Number(bet.roundId),
    user: bet.user,
    number: Number(bet.number),
    amount: parseFloat(formatUSDC(bet.amount)),
    timestamp: new Date(Number(bet.timestamp) * 1000),
    isWinner: bet.isWinner,
    status: bet.status === BetStatus.Active ? 'active' :
            bet.status === BetStatus.Eliminated ? 'eliminated' :
            bet.status === BetStatus.Won ? 'won' : 'cancelled',
  })) || [];

  // Generate all numbers array for backwards compatibility
  const allNumbers = Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1);
  const legacyAvailableNumbers = availableNumbers?.map(n => Number(n)) || allNumbers;

  const placeBet = async (number: number, amount: number) => {
    try {
      await contractPlaceBet(number, amount.toString());
    } catch (error) {
      console.error('Failed to place bet:', error);
      throw error;
    }
  };

  return {
    currentRound: legacyCurrentRound,
    availableNumbers: legacyAvailableNumbers,
    eliminatedNumbers: legacyCurrentRound.eliminatedNumbers,
    userBets: legacyUserBets,
    timeToNextElimination,
    placeBet,
    isRoundActive: isRoundActive(),
  };
};