import React, { useState, useEffect, useCallback } from 'react';
import { TitleBar } from './components/layout/TitleBar';
import { ActionGrid } from './components/layout/ActionGrid';
import { StatusBar } from './components/layout/StatusBar';
import { SettingsDialog } from './components/modals/SettingsDialog';
import { ErrorDialog } from './components/modals/ErrorDialog';

interface Action {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  enabled: boolean;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

export default function App() {
  const [actions, setActions] = useState<Action[]>([]);
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ActionResult | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState('Ready');

  useEffect(() => {
    loadConfig();
    const unsub = window.quickforge.onSettingsOpen(() => setShowSettings(true));
    return unsub;
  }, []);

  const loadConfig = async () => {
    try {
      const config = await window.quickforge.getConfig();
      setActions(config.actions || []);
      setStatus('Loaded');
    } catch (error) {
      console.error('Failed to load config', error);
      setStatus('Error');
    }
  };

  const handleActionClick = useCallback(async (action: Action) => {
    if (executingId) return;

    setExecutingId(action.id);
    setStatus(`Executing ${action.name}...`);

    try {
      if (action.requiresAdmin && !isAdmin) {
        setStatus(`Elevating ${action.name}...`);
      }

      const result = await window.quickforge.executeAction(action.id);
      setLastResult(result);

      if (result.success) {
        setStatus('Success');
        setTimeout(() => setStatus('Ready'), 2000);
      } else {
        setStatus(`Error: ${result.error}`);
        setTimeout(() => setStatus('Ready'), 3000);
      }
    } catch (error) {
      setLastResult({ success: false, error: String(error) });
      setStatus('Error');
    } finally {
      setExecutingId(null);
    }
  }, [executingId, isAdmin]);

  const handleMinimize = () => window.quickforge.window.minimize();
  const handleMaximize = () => window.quickforge.window.maximize();
  const handleClose = () => window.quickforge.window.close();

  return (
    <div className="h-screen flex flex-col bg-background text-white">
      <TitleBar onMinimize={handleMinimize} onMaximize={handleMaximize} onClose={handleClose} />
      <main className="flex-1 overflow-y-auto p-4">
        <ActionGrid actions={actions} executingId={executingId} onActionClick={handleActionClick} />
      </main>
      <StatusBar status={status} isAdmin={isAdmin} />
      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} />}
      {lastResult && !lastResult.success && (
        <ErrorDialog error={lastResult.error || 'Unknown error'} onClose={() => setLastResult(null)} />
      )}
    </div>
  );
}