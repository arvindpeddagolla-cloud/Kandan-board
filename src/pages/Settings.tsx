import React, { useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useBoard } from '../context/BoardContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import { 
  Sun, 
  Moon, 
  Download, 
  Upload, 
  Trash2, 
  FileCode,
  ShieldAlert,
  Sliders
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { currentUser, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { boards, importWorkspaceData } = useBoard();
  const { showSuccess, showError } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export full workspace to JSON
  const handleExportWorkspace = () => {
    if (!currentUser) return;
    try {
      const data = {
        theme,
        boards,
        activities: JSON.parse(localStorage.getItem('buildflow_activity_logs') || '[]'),
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      };

      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `buildflow-workspace-backup.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showSuccess("Workspace data exported successfully.");
    } catch (e) {
      showError("Failed to export workspace data.");
    }
  };

  // Import full workspace from JSON file
  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) return;

      try {
        const parsed = JSON.parse(result);
        
        // Import boards data
        if (parsed.boards) {
          const success = importWorkspaceData(JSON.stringify(parsed.boards));
          if (success) {
            // Import logs if present
            if (parsed.activities) {
              localStorage.setItem('buildflow_activity_logs', JSON.stringify(parsed.activities));
              // Dispatch event to trigger logs reload
              window.dispatchEvent(new Event('buildflow_activity_logs_updated'));
            }
            showSuccess("Workspace data imported successfully!");
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showError("Invalid boards structure in file.");
          }
        } else {
          // Check if file is just a single board or array of boards
          const success = importWorkspaceData(result);
          if (success) {
            showSuccess("Board data imported!");
          } else {
            showError("Import failed. Unknown file format.");
          }
        }
      } catch (err) {
        showError("Invalid file content. Must be a JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handleDeleteAccount = () => {
    if (window.confirm("🚨 WARNING: Are you sure you want to delete your account? This will permanently delete your user profile and all boards/tasks stored in this workspace. This action cannot be undone.")) {
      deleteAccount();
      showSuccess("Account deleted. Hope to see you again soon!");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      {/* HEADER */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">System Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure global display options, export backups, and manage your account.</p>
      </div>

      <div className="space-y-6">
        
        {/* DESIGN & APPEARANCE PANEL */}
        <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-primary-500" />
            Appearance
          </h3>

          <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/40">
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Dark Theme</p>
              <p className="text-xs text-slate-400 mt-0.5">Toggle display theme for your application workspace.</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-450 transition-colors"
            >
              {theme === 'dark' ? (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <Sun className="w-4 h-4" />
                  Light Mode
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Moon className="w-4 h-4" />
                  Dark Mode
                </span>
              )}
            </button>
          </div>
        </div>

        {/* BACKUP & DATA PANEL */}
        <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <FileCode className="w-4 h-4 text-emerald-500" />
            Workspace Backup & Recovery
          </h3>
          <p className="text-xs text-slate-400">
            Export all boards, columns, tasks, and audit activity feeds to a JSON file. Import this file later to restore your state.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {/* Export data */}
            <button
              onClick={handleExportWorkspace}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4 text-primary-500" />
              Backup Workspace (JSON)
            </button>

            {/* Import data */}
            <button
              onClick={handleImportClick}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              Restore Backup File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {/* DANGER ZONE PANEL */}
        <div className="p-6 rounded-3xl border border-red-200/50 dark:border-red-950/20 bg-red-50/5 dark:bg-red-950/5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            Danger Zone
          </h3>
          
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-semibold text-slate-850 dark:text-slate-200">Delete User Account</p>
              <p className="text-xs text-slate-400 mt-0.5">Permanently remove this account and delete all dashboard boards and settings files.</p>
            </div>
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-colors shadow-md shadow-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
              Delete Account
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
