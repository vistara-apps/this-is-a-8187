import React, { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import Header from './components/Header';
import NumberGrid from './components/NumberGrid';
import CountdownTimer from './components/CountdownTimer';
import PoolCounter from './components/PoolCounter';
import EliminationTicker from './components/EliminationTicker';
import Leaderboard from './components/Leaderboard';
import BetCard from './components/BetCard';
import USDCBalance from './components/USDCBalance';
import ApprovalButton from './components/ApprovalButton';
import { useGameState } from './hooks/useGameState';
import { usePaymentContext } from './hooks/usePaymentContext';
import { useLastStandingContract } from './hooks/useLastStandingContract';

function App() {
  const { isConnected, address } = useAccount();
  const [view, setView] = useState<'game' | 'spectator' | 'leaderboard'>('game');
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState('10');
  
  const {
    currentRound,
    availableNumbers,
    eliminatedNumbers,
    userBets,
    timeToNextElimination,
    placeBet,
    isRoundActive
  } = useGameState();

  const { createSession } = usePaymentContext();
  const { needsApproval } = useLastStandingContract();

  const handleNumberSelect = (number: number) => {
    if (availableNumbers.includes(number) && isConnected) {
      setSelectedNumber(number);
    }
  };

  const handlePlaceBet = async () => {
    if (selectedNumber && betAmount && isConnected) {
      try {
        // Place bet using the smart contract
        await placeBet(selectedNumber, parseFloat(betAmount));
        setSelectedNumber(null);
      } catch (error) {
        console.error('Bet placement failed:', error);
        // You might want to show a user-friendly error message here
      }
    }
  };

  const userBet = userBets.find(bet => bet.roundId === currentRound.roundId);

  return (
    <div className="min-h-screen gradient-bg">
      <div className="min-h-screen bg-bg/90 backdrop-blur-sm">
        <Header />
        
        <main className="container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
          {/* Navigation */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            <button
              onClick={() => setView('game')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                view === 'game' 
                  ? 'bg-primary text-white shadow-glow' 
                  : 'bg-surface text-text-muted hover:bg-surface-hover'
              }`}
            >
              Play Game
            </button>
            <button
              onClick={() => setView('spectator')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                view === 'spectator' 
                  ? 'bg-primary text-white shadow-glow' 
                  : 'bg-surface text-text-muted hover:bg-surface-hover'
              }`}
            >
              Watch Live
            </button>
            <button
              onClick={() => setView('leaderboard')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                view === 'leaderboard' 
                  ? 'bg-primary text-white shadow-glow' 
                  : 'bg-surface text-text-muted hover:bg-surface-hover'
              }`}
            >
              Leaderboard
            </button>
          </div>

          {view === 'leaderboard' ? (
            <Leaderboard />
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left Column - Game Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Round Status */}
                <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                    <div className="text-center sm:text-left">
                      <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                        Round #{currentRound.roundId}
                      </h1>
                      <p className="text-text-muted">
                        {isRoundActive ? 'Active' : 'Preparing'} • {availableNumbers.length} numbers remaining
                      </p>
                    </div>
                    <CountdownTimer timeRemaining={timeToNextElimination} />
                  </div>
                  
                  <PoolCounter 
                    currentPool={currentRound.totalPool} 
                    variant="hero"
                  />
                </div>

                {/* Number Grid */}
                <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Choose Your Number</h2>
                    {!isConnected && (
                      <div className="text-sm bg-accent/10 text-accent px-3 py-1 rounded-lg">
                        Connect wallet to play
                      </div>
                    )}
                  </div>
                  
                  <NumberGrid
                    availableNumbers={availableNumbers}
                    eliminatedNumbers={eliminatedNumbers}
                    selectedNumber={selectedNumber}
                    userNumber={userBet?.number}
                    onNumberSelect={handleNumberSelect}
                    disabled={!isConnected || !isRoundActive}
                  />

                  {/* Bet Controls */}
                  {isConnected && selectedNumber && isRoundActive && (
                    <div className="mt-6 p-4 bg-bg rounded-xl border border-border">
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-text-muted mb-2">
                              Bet Amount (USDC)
                            </label>
                            <input
                              type="number"
                              value={betAmount}
                              onChange={(e) => setBetAmount(e.target.value)}
                              min="1"
                              max="1000"
                              step="1"
                              className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-text focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                          </div>
                          {needsApproval(betAmount) ? (
                            <ApprovalButton
                              amount={betAmount}
                              onApproved={() => {}}
                              disabled={!betAmount || parseFloat(betAmount) <= 0}
                            />
                          ) : (
                            <button
                              onClick={handlePlaceBet}
                              disabled={!betAmount || parseFloat(betAmount) <= 0}
                              className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-all shadow-glow hover:shadow-glow-accent disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Lock In #{selectedNumber}
                            </button>
                          )}
                        </div>
                        <div className="text-xs text-text-muted">
                          Min: 1 USDC • Max: 1000 USDC • 2% platform fee
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* User's Bet */}
                {userBet && (
                  <BetCard bet={userBet} variant="active" />
                )}
              </div>

              {/* Right Column - Live Updates */}
              <div className="space-y-6">
                {/* Wallet Connection */}
                <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-4">Wallet</h3>
                    <ConnectButton />
                  </div>
                </div>

                {/* USDC Balance */}
                <USDCBalance />

                {/* Elimination Ticker */}
                <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
                  <h3 className="text-lg font-semibold mb-4">Recent Eliminations</h3>
                  <EliminationTicker variant="static" />
                </div>

                {/* Game Rules */}
                <div className="bg-surface rounded-2xl p-6 shadow-card border border-border">
                  <h3 className="text-lg font-semibold mb-4">How It Works</h3>
                  <ul className="space-y-2 text-sm text-text-muted">
                    <li>• Pick a number from 1-24</li>
                    <li>• One number eliminated every hour</li>
                    <li>• Last standing number wins the pool</li>
                    <li>• Minimum bet: 1 USDC</li>
                    <li>• 2% platform fee</li>
                    <li>• Provably fair with Chainlink VRF</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;