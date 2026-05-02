import React from 'react';
import { X, AlertCircle } from 'lucide-react';

interface ErrorDialogProps {
  error: string;
  onClose: () => void;
}

export function ErrorDialog({ error, onClose }: ErrorDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background-light rounded-lg w-80 shadow-xl border border-error/50">
        <div className="flex items-center gap-3 p-4 border-b border-background-lighter">
          <AlertCircle size={20} className="text-error" />
          <span className="font-semibold">Error</span>
          <button onClick={onClose} className="ml-auto p-1 hover:bg-background-lighter rounded">
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          <p className="text-sm text-gray-300 break-words">{error}</p>
        </div>

        <div className="flex justify-end p-4 border-t border-background-lighter">
          <button onClick={onClose} className="px-4 py-2 text-sm bg-primary hover:bg-primary-hover rounded">
            OK
          </button>
        </div>
      </div>
    </div>
  );
}