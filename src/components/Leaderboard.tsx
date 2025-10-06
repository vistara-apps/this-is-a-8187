import React from 'react';
import { Trophy, TrendingUp, Zap, Award } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  address: string;
  username?: string;
  totalWins: number;
  totalEarnings: number;
  longestStreak: number;
  isCurrentUser?: boolean;
}

const Leaderboard: React.FC = () => {
  // Mock leaderboard data
  const leaderboard: LeaderboardEntry[] = [
    {
      rank: 1,
      address: '0x1234...5678',
      username: 'CryptoWinner',
      totalWins: 15,
      totalEarnings: 2.45,
      longestStreak: 3
    },
    {
      rank: 2,
      address: '0x2345...6789',
      username: 'LastStandingPro',
      totalWins: 12,
      totalEarnings: 1.89,
      longestStreak: 5
    },
    {
      rank: 3,
      address: '0x3456...7890',
      username: 'NumberHunter',
      totalWins: 8,
      totalEarnings: 1.23,
      longestStreak: 2
    },
    {
      rank: 4,
      address: '0x4567...8901',
      totalWins: 6,
      totalEarnings: 0.98,
      longestStreak: 4
    },
    {
      rank: 5,
      address: '0x5678...9012',
      totalWins: 4,
      totalEarnings: 0.67,
      longestStreak: 1
    },
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-accent" />;
      case 2:
        return <Award className="w-5 h-5 text-text-muted" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-400" />;
      default:
        return <span className="w-5 h-5 text-center font-bold text-text-muted">{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-accent/20 to-accent/10 border-accent/30';
      case 2:
        return 'bg-gradient-to-r from-text-muted/20 to-text-muted/10 border-text-muted/30';
      case 3:
        return 'bg-gradient-to-r from-orange-400/20 to-orange-400/10 border-orange-400/30';
      default:
        return 'bg-surface border-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Champions Leaderboard</h1>
        <p className="text-text-muted">Top players by total earnings and wins</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface rounded-xl p-6 border border-border">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="font-semibold">Total Rounds</span>
          </div>
          <div className="text-2xl font-bold">1,247</div>
          <div className="text-sm text-text-muted">All-time completed</div>
        </div>
        
        <div className="bg-surface rounded-xl p-6 border border-border">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-5 h-5 text-accent" />
            <span className="font-semibold">Total Prizes</span>
          </div>
          <div className="text-2xl font-bold">45.67 ETH</div>
          <div className="text-sm text-text-muted">Awarded to winners</div>
        </div>
        
        <div className="bg-surface rounded-xl p-6 border border-border">
          <div className="flex items-center space-x-2 mb-2">
            <Trophy className="w-5 h-5 text-danger" />
            <span className="font-semibold">Biggest Win</span>
          </div>
          <div className="text-2xl font-bold">0.85 ETH</div>
          <div className="text-sm text-text-muted">Single round record</div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Top Players</h2>
        </div>
        
        <div className="divide-y divide-border">
          {leaderboard.map((entry) => (
            <div
              key={entry.address}
              className={`p-4 ${getRankBg(entry.rank)} ${
                entry.isCurrentUser ? 'ring-2 ring-primary' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-8 h-8">
                    {getRankIcon(entry.rank)}
                  </div>
                  
                  <div>
                    <div className="font-semibold">
                      {entry.username || `${entry.address.slice(0, 6)}...${entry.address.slice(-4)}`}
                    </div>
                    <div className="text-sm text-text-muted font-mono">
                      {entry.address.slice(0, 10)}...{entry.address.slice(-8)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-8 text-right">
                  <div>
                    <div className="font-semibold">{entry.totalWins}</div>
                    <div className="text-xs text-text-muted">Wins</div>
                  </div>
                  
                  <div>
                    <div className="font-semibold font-mono">
                      {entry.totalEarnings.toFixed(4)} ETH
                    </div>
                    <div className="text-xs text-text-muted">Earnings</div>
                  </div>
                  
                  <div>
                    <div className="font-semibold">{entry.longestStreak}</div>
                    <div className="text-xs text-text-muted">Streak</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Note */}
      <div className="text-center text-sm text-text-muted">
        Rankings updated in real-time • All wins verified on-chain
      </div>
    </div>
  );
};

export default Leaderboard;