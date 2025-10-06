import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';

interface PoolCounterProps {
  currentPool: number;
  variant?: 'hero' | 'mini';
}

const PoolCounter: React.FC<PoolCounterProps> = ({ 
  currentPool, 
  variant = 'hero' 
}) => {
  const [displayValue, setDisplayValue] = useState(currentPool);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (currentPool !== displayValue) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setDisplayValue(currentPool);
        setIsAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentPool, displayValue]);

  const formatETH = (value: number) => {
    return value.toFixed(4);
  };

  if (variant === 'mini') {
    return (
      <div className="flex items-center space-x-2">
        <DollarSign className="w-4 h-4 text-accent" />
        <span className={`font-mono font-semibold transition-all ${
          isAnimating ? 'scale-110 text-accent' : 'text-text'
        }`}>
          {formatETH(displayValue)} ETH
        </span>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="flex items-center justify-center space-x-2 mb-2">
        <TrendingUp className="w-5 h-5 text-accent" />
        <span className="text-sm font-medium text-text-muted uppercase tracking-wide">
          Total Prize Pool
        </span>
      </div>
      <div className={`text-4xl sm:text-5xl font-bold font-mono transition-all duration-300 ${
        isAnimating 
          ? 'scale-110 text-accent shadow-glow-accent' 
          : 'text-text'
      }`}>
        {formatETH(displayValue)} <span className="text-2xl sm:text-3xl text-text-muted">ETH</span>
      </div>
      <div className="text-sm text-text-muted mt-2">
        Winner takes 98% • 2% platform fee
      </div>
    </div>
  );
};

export default PoolCounter;