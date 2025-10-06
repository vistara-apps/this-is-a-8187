import React from 'react';
import { CheckCircle, Clock, XCircle, ExternalLink } from 'lucide-react';

interface Bet {
  betId: string;
  roundId: number;
  number: number;
  amount: number;
  timestamp: Date;
  isWinner: boolean;
  status: 'active' | 'eliminated' | 'won' | 'cancelled';
}

interface BetCardProps {
  bet: Bet;
  variant: 'active' | 'past';
}

const BetCard: React.FC<BetCardProps> = ({ bet, variant }) => {
  const getStatusIcon = () => {
    switch (bet.status) {
      case 'won':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'eliminated':
        return <XCircle className="w-5 h-5 text-danger" />;
      case 'active':
        return <Clock className="w-5 h-5 text-accent animate-pulse" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-text-muted" />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (bet.status) {
      case 'won':
        return 'Winner! 🎉';
      case 'eliminated':
        return 'Eliminated';
      case 'active':
        return 'Still in the game';
      case 'cancelled':
        return 'Round cancelled';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = () => {
    switch (bet.status) {
      case 'won':
        return 'text-success';
      case 'eliminated':
        return 'text-danger';
      case 'active':
        return 'text-accent';
      case 'cancelled':
        return 'text-text-muted';
      default:
        return 'text-text';
    }
  };

  const getBorderColor = () => {
    switch (bet.status) {
      case 'won':
        return 'border-success/50 bg-success/5';
      case 'eliminated':
        return 'border-danger/50 bg-danger/5';
      case 'active':
        return 'border-accent/50 bg-accent/5';
      case 'cancelled':
        return 'border-border bg-surface';
      default:
        return 'border-border bg-surface';
    }
  };

  return (
    <div className={`rounded-xl p-6 border transition-all ${getBorderColor()}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          {getStatusIcon()}
          <div>
            <h3 className="font-semibold">Your Bet - Round #{bet.roundId}</h3>
            <p className={`text-sm ${getStatusColor()}`}>{getStatusText()}</p>
          </div>
        </div>
        
        <button
          onClick={() => window.open(`https://basescan.org/tx/${bet.betId}`, '_blank')}
          className="p-2 hover:bg-surface-hover rounded-lg transition-colors"
          title="View transaction"
        >
          <ExternalLink className="w-4 h-4 text-text-muted" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div>
          <div className="text-sm text-text-muted mb-1">Your Number</div>
          <div className={`text-2xl font-bold p-2 rounded-lg text-center ${
            bet.status === 'won' 
              ? 'bg-success text-white' 
              : bet.status === 'eliminated'
              ? 'bg-danger text-white'
              : 'bg-accent text-bg'
          }`}>
            {bet.number}
          </div>
        </div>
        
        <div>
          <div className="text-sm text-text-muted mb-1">Bet Amount</div>
          <div className="text-lg font-semibold font-mono">
            {bet.amount.toFixed(2)} USDC
          </div>
        </div>
        
        <div className="col-span-2 sm:col-span-1">
          <div className="text-sm text-text-muted mb-1">Placed</div>
          <div className="text-sm">
            {bet.timestamp.toLocaleDateString()} {bet.timestamp.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {bet.status === 'won' && (
        <div className="mt-4 p-3 bg-success/10 border border-success/30 rounded-lg">
          <div className="text-sm text-success font-semibold">
            🎉 Congratulations! You won {(bet.amount * 0.98).toFixed(2)} USDC
          </div>
        </div>
      )}
    </div>
  );
};

export default BetCard;