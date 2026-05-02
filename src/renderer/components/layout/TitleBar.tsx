import React from 'react';
import { Minus, Square, X, Maximize2 } from 'lucide-react';

interface TitleBarProps {
  onMinimize: () => void;
  onMaximize: () => void;
  onClose: () => void;
}

export function TitleBar({ onMinimize, onMaximize, onClose }: TitleBarProps) {
  return (
    <div className="h-8 flex items-center justify-between bg-background-light border-b border-background-lighter select-none" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}>
      <div className="flex items-center gap-2 px-3">
        <div className="w-4 h-4 bg-gradient-to-br from-primary to-accent rounded-sm" />
        <span className="text-sm font-semibold text-gray-300">QuickForge</span>
      </div>
      <div className="flex" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <button
          onClick={onMinimize}
          className="w-11 h-8 flex items-center justify-center hover:bg-background-lighter transition-colors"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={onMaximize}
          className="w-11 h-8 flex items-center justify-center hover:bg-background-lighter transition-colors"
        >
          <Maximize2 size={12} />
        </button>
        <button
          onClick={onClose}
          className="w-11 h-8 flex items-center justify-center hover:bg-error transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}