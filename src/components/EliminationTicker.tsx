import React from 'react';
import { X, ExternalLink } from 'lucide-react';

interface Elimination {
  id: string;
  number: number;
  timestamp: Date;
  txHash: string;
  hourNumber: number;
}

interface EliminationTickerProps {
  variant?: 'live' | 'static';
}

const EliminationTicker: React.FC<EliminationTickerProps> = ({ 
  variant = 'static' 
}) => {
  // Mock elimination data
  const eliminations: Elimination[] = [
    {
      id: '1',
      number: 15,
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      txHash: '0x1234...5678',
      hourNumber: 1
    },
    {
      id: '2',
      number: 3,
      timestamp: new Date(Date.now() - 7200000), // 2 hours ago
      txHash: '0x2345...6789',
      hourNumber: 2
    },
    {
      id: '3',
      number: 22,
      timestamp: new Date(Date.now() - 10800000), // 3 hours ago
      txHash: '0x3456...7890',
      hourNumber: 3
    },
  ];

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ago`;
    }
    return `${diffMins}m ago`;
  };

  if (eliminations.length === 0) {
    return (
      <div className="text-center text-text-muted py-8">
        <X className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No eliminations yet</p>
        <p className="text-sm">First elimination starts soon!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {eliminations.map((elimination, index) => (
        <div
          key={elimination.id}
          className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
            index === 0 
              ? 'bg-danger/10 border-danger/30 animate-pulse' 
              : 'bg-surface border-border'
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
              index === 0 ? 'bg-danger text-white' : 'bg-eliminated text-eliminated'
            }`}>
              {elimination.number}
            </div>
            <div>
              <div className="font-semibold text-sm">
                Number {elimination.number} eliminated
              </div>
              <div className="text-xs text-text-muted">
                Hour {elimination.hourNumber} • {formatTimeAgo(elimination.timestamp)}
              </div>
            </div>
          </div>
          
          <button
            onClick={() => window.open(`https://basescan.org/tx/${elimination.txHash}`, '_blank')}
            className="p-1 hover:bg-surface-hover rounded transition-colors"
            title="View on BaseScan"
          >
            <ExternalLink className="w-4 h-4 text-text-muted" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default EliminationTicker;