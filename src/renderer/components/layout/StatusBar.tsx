import React from 'react';
import { Shield, ShieldOff } from 'lucide-react';

interface StatusBarProps {
  status: string;
  isAdmin: boolean;
}

export function StatusBar({ status, isAdmin }: StatusBarProps) {
  return (
    <div className="h-7 flex items-center justify-between px-4 bg-background-light border-t border-background-lighter text-xs">
      <span className="text-gray-400">{status}</span>
      <div className="flex items-center gap-1">
        {isAdmin ? (
          <>
            <Shield size={12} className="text-success" />
            <span className="text-success">Admin</span>
          </>
        ) : (
          <>
            <ShieldOff size={12} className="text-muted" />
            <span className="text-muted">User</span>
          </>
        )}
      </div>
    </div>
  );
}