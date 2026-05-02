import React from 'react';
import { ActionButton } from '../actions/ActionButton';
import { Settings2 } from 'lucide-react';

interface Action {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  enabled: boolean;
}

interface ActionGridProps {
  actions: Action[];
  executingId: string | null;
  onActionClick: (action: Action) => void;
}

export function ActionGrid({ actions, executingId, onActionClick }: ActionGridProps) {
  const primaryActions = actions.filter((action) => !action.requiresAdmin);
  const adminActions = actions.filter((action) => action.requiresAdmin);

  if (actions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500">
        <Settings2 size={48} className="mb-4 opacity-50" />
        <p className="text-lg">No actions configured</p>
        <p className="text-sm opacity-70">Add actions to config/actions.json</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Launch</h2>
          <span className="text-xs text-gray-600">{primaryActions.length} actions</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {primaryActions.map((action) => (
            <ActionButton
              key={action.id}
              action={action}
              isExecuting={executingId === action.id}
              onClick={() => onActionClick(action)}
            />
          ))}
        </div>
      </section>

      {adminActions.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-admin/80">Elevated</h2>
            <span className="text-xs text-gray-600">UAC required</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {adminActions.map((action) => (
              <ActionButton
                key={action.id}
                action={action}
                isExecuting={executingId === action.id}
                onClick={() => onActionClick(action)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
