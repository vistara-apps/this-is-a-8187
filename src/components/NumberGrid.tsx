import React from 'react';
import { X } from 'lucide-react';

interface NumberGridProps {
  availableNumbers: number[];
  eliminatedNumbers: number[];
  selectedNumber: number | null;
  userNumber?: number;
  onNumberSelect: (number: number) => void;
  disabled?: boolean;
}

const NumberGrid: React.FC<NumberGridProps> = ({
  availableNumbers,
  eliminatedNumbers,
  selectedNumber,
  userNumber,
  onNumberSelect,
  disabled = false
}) => {
  const allNumbers = Array.from({ length: 24 }, (_, i) => i + 1);

  const getNumberState = (number: number) => {
    if (eliminatedNumbers.includes(number)) return 'eliminated';
    if (userNumber === number) return 'yours';
    if (!availableNumbers.includes(number)) return 'taken';
    if (selectedNumber === number) return 'selected';
    return 'available';
  };

  const getNumberClasses = (number: number) => {
    const state = getNumberState(number);
    const baseClasses = "w-12 h-12 sm:w-14 sm:h-14 rounded-xl font-bold text-lg transition-all duration-200 relative flex items-center justify-center";
    
    switch (state) {
      case 'eliminated':
        return `${baseClasses} bg-eliminated/20 text-eliminated cursor-not-allowed animate-fade-out`;
      case 'yours':
        return `${baseClasses} bg-accent text-bg border-2 border-accent shadow-glow-accent cursor-pointer`;
      case 'taken':
        return `${baseClasses} bg-surface text-text-muted cursor-not-allowed border border-border`;
      case 'selected':
        return `${baseClasses} bg-primary text-white border-2 border-primary shadow-glow cursor-pointer transform scale-105`;
      case 'available':
        return `${baseClasses} bg-surface hover:bg-surface-hover text-text border border-border hover:border-primary cursor-pointer hover:shadow-glow hover:scale-105`;
      default:
        return baseClasses;
    }
  };

  return (
    <div className="number-grid">
      {allNumbers.map((number) => {
        const state = getNumberState(number);
        const isClickable = state === 'available' || state === 'selected';
        
        return (
          <button
            key={number}
            onClick={() => isClickable && !disabled && onNumberSelect(number)}
            className={getNumberClasses(number)}
            disabled={disabled || !isClickable}
          >
            {state === 'eliminated' && (
              <X className="absolute inset-0 w-full h-full text-danger opacity-80" strokeWidth={3} />
            )}
            <span className={state === 'eliminated' ? 'line-through' : ''}>{number}</span>
          </button>
        );
      })}
    </div>
  );
};

export default NumberGrid;