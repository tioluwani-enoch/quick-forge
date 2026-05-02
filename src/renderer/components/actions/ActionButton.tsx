import React from 'react';
import {
  Bot,
  Code,
  FileText,
  Folder,
  Loader2,
  Minus,
  Music,
  Plus,
  RefreshCcw,
  Shield,
  Sparkles,
  Terminal,
  TerminalSquare,
  Trash2,
  type LucideIcon
} from 'lucide-react';

interface Action {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  enabled: boolean;
}

interface ActionButtonProps {
  action: Action;
  isExecuting: boolean;
  onClick: () => void;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Music,
  Code,
  Bot,
  FilePenLine: FileText,
  FolderCode: Folder,
  RefreshCcw,
  Folder,
  Trash2,
  Plus,
  Minus,
  Terminal,
  TerminalSquare,
  Shield,
  Sparkles
};

function getIconComponent(iconName: string) {
  return ICON_MAP[iconName] || Terminal;
}

export function ActionButton({ action, isExecuting, onClick }: ActionButtonProps) {
  const IconComponent = getIconComponent(action.icon);
  const isDisabled = !action.enabled || isExecuting;

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`
        group relative flex h-28 min-w-0 flex-col justify-between overflow-hidden rounded-lg border p-3 text-left transition-all
        ${isExecuting ? 'scale-[0.98] border-accent bg-surface-raised' : ''}
        ${action.requiresAdmin ? 'border-admin/40 bg-surface-admin' : 'border-surface-border bg-surface'}
        ${!action.enabled ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:border-accent/60 hover:bg-surface-raised hover:shadow-lg hover:shadow-black/20 cursor-pointer'}
      `}
    >
      {isExecuting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <Loader2 size={24} className="animate-spin text-accent" />
        </div>
      )}

      <div className={`${isExecuting ? 'opacity-30' : ''} flex items-start justify-between gap-2`}>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${action.requiresAdmin ? 'bg-admin/15 text-admin' : 'bg-accent/10 text-accent'}`}>
          <IconComponent size={20} />
        </div>
        {action.requiresAdmin && (
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-admin/10" title="Runs elevated">
            <Shield size={13} className="text-admin" />
          </div>
        )}
      </div>

      <div className={`${isExecuting ? 'opacity-30' : ''} min-w-0`}>
        <span className="block truncate text-sm font-semibold text-white">
          {action.name}
        </span>
        <span className="mt-1 line-clamp-2 block text-xs leading-snug text-gray-400">
          {action.description}
        </span>
      </div>
    </button>
  );
}
