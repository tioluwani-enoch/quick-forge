import React, { useState } from 'react';
import { X, Settings } from 'lucide-react';

interface SettingsDialogProps {
  onClose: () => void;
}

export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const [settings, setSettings] = useState({
    gridColumns: 3,
    minimizeToTray: false,
    startMinimized: false,
    alwaysOnTop: false,
    showNotifications: true
  });

  const handleSave = async () => {
    await window.quickforge.setSettings(settings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background-light rounded-lg w-80 shadow-xl border border-background-lighter">
        <div className="flex items-center justify-between p-4 border-b border-background-lighter">
          <div className="flex items-center gap-2">
            <Settings size={18} />
            <span className="font-semibold">Settings</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-background-lighter rounded">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <label className="flex items-center justify-between">
            <span>Minimize to tray</span>
            <input
              type="checkbox"
              checked={settings.minimizeToTray}
              onChange={(e) => setSettings({ ...settings, minimizeToTray: e.target.checked })}
              className="w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span>Start minimized</span>
            <input
              type="checkbox"
              checked={settings.startMinimized}
              onChange={(e) => setSettings({ ...settings, startMinimized: e.target.checked })}
              className="w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span>Always on top</span>
            <input
              type="checkbox"
              checked={settings.alwaysOnTop}
              onChange={(e) => setSettings({ ...settings, alwaysOnTop: e.target.checked })}
              className="w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span>Show notifications</span>
            <input
              type="checkbox"
              checked={settings.showNotifications}
              onChange={(e) => setSettings({ ...settings, showNotifications: e.target.checked })}
              className="w-4 h-4"
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-background-lighter">
          <button onClick={onClose} className="px-4 py-2 text-sm hover:bg-background-lighter rounded">
            Cancel
          </button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary hover:bg-primary-hover rounded">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}