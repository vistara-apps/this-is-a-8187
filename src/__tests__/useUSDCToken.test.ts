import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useUSDCToken } from '../hooks/useUSDCToken';

// Mock wagmi hooks
vi.mock('wagmi', () => ({
  useAccount: () => ({
    address: '0x1234567890123456789012345678901234567890',
    chainId: 84532, // Base Sepolia
  }),
  useReadContract: vi.fn(() => ({
    data: undefined,
    refetch: vi.fn(),
  })),
  useWriteContract: () => ({
    writeContract: vi.fn(),
    data: undefined,
    isPending: false,
    error: null,
  }),
  useWaitForTransactionReceipt: () => ({
    isLoading: false,
    isSuccess: false,
  }),
}));

vi.mock('viem', () => ({
  parseUnits: (value: string, decimals: number) => BigInt(value) * BigInt(10 ** decimals),
  formatUnits: (value: bigint, decimals: number) => (Number(value) / 10 ** decimals).toString(),
  erc20Abi: [],
}));

describe('useUSDCToken', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return default values when no data is available', () => {
    const { result } = renderHook(() => useUSDCToken());

    expect(result.current.balance).toBe('0');
    expect(result.current.allowance).toBe('0');
    expect(result.current.isPending).toBe(false);
    expect(result.current.isConfirming).toBe(false);
    expect(result.current.isConfirmed).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should have correct token config', () => {
    const { result } = renderHook(() => useUSDCToken());

    expect(result.current.tokenConfig).toEqual({
      decimals: 6,
      symbol: 'USDC',
      name: 'USD Coin',
    });
  });

  it('should check allowance correctly', () => {
    const { result } = renderHook(() => useUSDCToken());

    // With no allowance, should return false
    expect(result.current.hasAllowance(10)).toBe(false);
  });

  it('should check balance correctly', () => {
    const { result } = renderHook(() => useUSDCToken());

    // With no balance, should return false
    expect(result.current.hasSufficientBalance(10)).toBe(false);
  });

  it('should format balance correctly', () => {
    const { result } = renderHook(() => useUSDCToken());

    expect(result.current.formatBalance(undefined)).toBe('0');
  });
});