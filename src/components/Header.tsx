import React from 'react';
import { Trophy, Zap, Users } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-border bg-surface/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 py-4 max-w-6xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-text">LastStanding</h1>
            </div>
            <div className="hidden sm:block text-sm text-text-muted">
              Provably fair elimination lottery
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4 text-primary" />
                <span className="text-text-muted">24 Max Players</span>
              </div>
              <div className="flex items-center space-x-1">
                <Trophy className="w-4 h-4 text-accent" />
                <span className="text-text-muted">Winner Takes All</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;