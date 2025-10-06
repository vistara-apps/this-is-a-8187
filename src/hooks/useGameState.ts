import { useState, useEffect } from 'react';

interface Round {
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

export const useGameState = () => {
  const [currentRound, setCurrentRound] = useState<Round>({
    roundId: 42,
    startTime: new Date(Date.now() - 3 * 3600000), // Started 3 hours ago
    endTime: new Date(Date.now() + 21 * 3600000), // Ends in 21 hours
    status: 'Active',
    totalPool: 0.1234,
    platformSeed: 0.05,
    eliminatedNumbers: [15, 3, 22], // 3 numbers eliminated
  });

  const [userBets, setUserBets] = useState<Bet[]>([]);
  const [timeToNextElimination, setTimeToNextElimination] = useState(2847); // 47 minutes 27 seconds

  // Mock available numbers (24 total minus eliminated)
  const allNumbers = Array.from({ length: 24 }, (_, i) => i + 1);
  const availableNumbers = allNumbers.filter(n => !currentRound.eliminatedNumbers.includes(n));

  const isRoundActive = currentRound.status === 'Active';

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeToNextElimination(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Mock elimination every hour (for demo, we'll simulate it faster)
  useEffect(() => {
    const eliminationInterval = setInterval(() => {
      if (availableNumbers.length > 1) {
        const randomIndex = Math.floor(Math.random() * availableNumbers.length);
        const eliminatedNumber = availableNumbers[randomIndex];
        
        setCurrentRound(prev => ({
          ...prev,
          eliminatedNumbers: [...prev.eliminatedNumbers, eliminatedNumber],
          totalPool: prev.totalPool + 0.01 + Math.random() * 0.05, // Add some random bets
        }));

        // Check if user's bet was eliminated
        setUserBets(prev => 
          prev.map(bet => 
            bet.number === eliminatedNumber && bet.roundId === currentRound.roundId
              ? { ...bet, status: 'eliminated' as const }
              : bet
          )
        );

        // Reset countdown
        setTimeToNextElimination(3600); // 1 hour
      }
    }, 60000); // Every minute for demo (should be every hour in production)

    return () => clearInterval(eliminationInterval);
  }, [availableNumbers.length, currentRound.roundId]);

  const placeBet = (number: number, amount: number) => {
    const newBet: Bet = {
      betId: `bet_${Date.now()}`,
      roundId: currentRound.roundId,
      user: '0x1234...5678', // Mock user address
      number,
      amount,
      timestamp: new Date(),
      isWinner: false,
      status: 'active',
    };

    setUserBets(prev => [...prev, newBet]);
    
    // Update pool with bet amount
    setCurrentRound(prev => ({
      ...prev,
      totalPool: prev.totalPool + amount,
    }));
  };

  return {
    currentRound,
    availableNumbers,
    eliminatedNumbers: currentRound.eliminatedNumbers,
    userBets,
    timeToNextElimination,
    placeBet,
    isRoundActive,
  };
};