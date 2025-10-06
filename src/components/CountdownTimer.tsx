import React from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  timeRemaining: number; // in seconds
  variant?: 'circle' | 'bar';
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ 
  timeRemaining, 
  variant = 'circle' 
}) => {
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getColorClass = () => {
    if (timeRemaining > 600) return 'text-success'; // > 10 minutes
    if (timeRemaining > 300) return 'text-accent'; // 5-10 minutes
    return 'text-danger animate-pulse'; // < 5 minutes
  };

  const progress = Math.max(0, Math.min(100, (timeRemaining / 3600) * 100));

  if (variant === 'circle') {
    return (
      <div className="flex flex-col items-center space-y-2">
        <div className="relative w-16 h-16">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray={`${progress}, 100`}
              className={getColorClass()}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Clock className="w-6 h-6 text-text-muted" />
          </div>
        </div>
        <div className={`font-mono text-sm font-semibold ${getColorClass()}`}>
          {formatTime(timeRemaining)}
        </div>
        <div className="text-xs text-text-muted text-center">
          Next Elimination
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-muted">Next Elimination</span>
        <span className={`font-mono text-sm font-semibold ${getColorClass()}`}>
          {formatTime(timeRemaining)}
        </span>
      </div>
      <div className="w-full bg-surface rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ${
            timeRemaining > 600 ? 'bg-success' :
            timeRemaining > 300 ? 'bg-accent' : 'bg-danger'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default CountdownTimer;