import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useGameState } from '../hooks/useGameState';

// Mock the contract hooks
vi.mock('../hooks/useLastStandingContract', () => ({
  useLastStandingContract: () => ({
    currentRound: null,
    userBets: [],
    availableNumbers: [],
    eliminatedNumbers: [],
    timeToNextElimination: 0,
    placeBet: vi.fn(),
    isSupported: false,
    formatUSDC: (amount: bigint) => '0',
    refetchAll: vi.fn(),
    isPending: false,
    isConfirming: false,
    isConfirmed: false,
    error: null,
  }),
}));

vi.mock('wagmi', () => ({
  useAccount: () => ({
    address: '0x1234567890123456789012345678901234567890',
  }),
}));

describe('useGameState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return mock data when contract is not supported', () => {
    const { result } = renderHook(() => useGameState());

    expect(result.current.currentRound).toBeDefined();
    expect(result.current.currentRound.roundId).toBe(42);
    expect(result.current.currentRound.status).toBe('Active');
    expect(result.current.availableNumbers).toHaveLength(21); // 24 - 3 eliminated
    expect(result.current.eliminatedNumbers).toEqual([15, 3, 22]);
    expect(result.current.isRoundActive).toBe(true);
    expect(result.current.isSupported).toBe(false);
  });

  it('should have correct available numbers', () => {
    const { result } = renderHook(() => useGameState());

    const { availableNumbers, eliminatedNumbers } = result.current;
    
    // Check that eliminated numbers are not in available numbers
    eliminatedNumbers.forEach(eliminatedNumber => {
      expect(availableNumbers).not.toContain(eliminatedNumber);
    });

    // Check that available numbers are in valid range
    availableNumbers.forEach(number => {
      expect(number).toBeGreaterThanOrEqual(1);
      expect(number).toBeLessThanOrEqual(24);
    });
  });

  it('should handle placeBet correctly', async () => {
    const { result } = renderHook(() => useGameState());

    // Should not throw when placing a mock bet
    await expect(result.current.placeBet(5, 10)).resolves.toBeUndefined();
  });
});