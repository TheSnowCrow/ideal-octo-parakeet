import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useModel } from '../contexts/ModelContext';
import {
  getAllSettings,
  saveSetting,
  clearAllData,
  exportSermons,
  importSermons,
  getVerseCount,
  getAllSermons
} from '../utils/database';
import { isBibleLoaded, loadBibleData } from '../utils/bibleLoader';
import {
  Moon,
  Sun,
  Database,
  Trash2,
  Download,
  Upload,
  HardDrive,
  AlertTriangle,
  Check,
  Loader2,
  RefreshCw,
  Cpu
} from 'lucide-react';

function Settings() {
  const { darkMode, toggleDarkMode } = useTheme();
  const { availableModels, selectedModel, isLoaded: modelLoaded, unloadModel, loadModel } = useModel();

  const [stats, setStats] = useState({
    bibleVerses: 0,
    sermons: 0,
    bibleLoaded: false
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isLoadingBible, setIsLoadingBible] = useState(false);
  const [bibleProgress, setBibleProgress] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedModelId, setSelectedModelId] = useState(selectedModel);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoadingStats(true);
    try {
      const [bibleVerses, sermons, bibleLoaded] = await Promise.all([
        getVerseCount(),
        getAllSermons(),
        isBibleLoaded()
      ]);
      setStats({
        bibleVerses,
        sermons: sermons.length,
        bibleLoaded
      });
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleLoadBible = async () => {
    setIsLoadingBible(true);
    setBibleProgress('Initializing...');
    try {
      await loadBibleData((progress) => {
        setBibleProgress(progress.message);
      });
      await loadStats();
      setMessage({ type: 'success', text: 'Bible data loaded successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load Bible data: ' + err.message });
    } finally {
      setIsLoadingBible(false);
      setBibleProgress('');
    }
  };

  const handleClearData = async () => {
    setIsClearing(true);
    try {
      await clearAllData();
      unloadModel();
      await loadStats();
      setMessage({ type: 'success', text: 'All data cleared successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to clear data: ' + err.message });
    } finally {
      setIsClearing(false);
      setShowClearConfirm(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await exportSermons();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sermon-analysis-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: 'Sermons exported successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to export: ' + err.message });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const count = await importSermons(text);
      await loadStats();
      setMessage({ type: 'success', text: `Imported ${count} sermon(s) successfully!` });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to import: ' + err.message });
    } finally {
      setIsImporting(false);
      event.target.value = '';
    }
  };

  const handleModelChange = async (modelId) => {
    setSelectedModelId(modelId);
    await saveSetting('selectedModel', modelId);
    if (modelLoaded) {
      unloadModel();
    }
    setMessage({ type: 'success', text: 'Model selection saved. It will be used for the next analysis.' });
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: '', text: '' }), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your app preferences and data</p>
      </div>

      {/* Status Message */}
      {message.text && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
            : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
        }`}>
          <Check className="w-5 h-5" />
          {message.text}
        </div>
      )}

      {/* Appearance */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Appearance</h2>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="w-5 h-5 text-slate-500" /> : <Sun className="w-5 h-5 text-slate-500" />}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {darkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              darkMode ? 'bg-primary-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                darkMode ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>
      </section>

      {/* AI Model Selection */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-slate-500" />
          AI Model
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Select the AI model for sermon analysis. Larger models are more capable but require more memory and time to load.
        </p>

        <div className="space-y-2">
          {availableModels.map(model => (
            <label
              key={model.id}
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedModelId === model.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <input
                type="radio"
                name="model"
                value={model.id}
                checked={selectedModelId === model.id}
                onChange={() => handleModelChange(model.id)}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="font-medium text-slate-900 dark:text-white">{model.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {model.description} ({model.size})
                </p>
              </div>
            </label>
          ))}
        </div>

        {modelLoaded && (
          <p className="text-sm text-green-600 dark:text-green-400">
            Model is currently loaded and ready for analysis.
          </p>
        )}
      </section>

      {/* Data Management */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-slate-500" />
          Data Management
        </h2>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {isLoadingStats ? '-' : stats.bibleVerses.toLocaleString()}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Bible verses loaded</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {isLoadingStats ? '-' : stats.sermons}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Saved sermons</p>
          </div>
        </div>

        {/* Bible Data */}
        {!stats.bibleLoaded && (
          <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">Bible data not loaded</p>
              <p className="text-sm text-amber-600 dark:text-amber-400">
                {isLoadingBible ? bibleProgress : 'Required for passage lookup'}
              </p>
            </div>
            <button
              onClick={handleLoadBible}
              disabled={isLoadingBible}
              className="btn-secondary flex items-center gap-2"
            >
              {isLoadingBible ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Load Bible
                </>
              )}
            </button>
          </div>
        )}

        {/* Export/Import */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            disabled={isExporting || stats.sermons === 0}
            className="btn-secondary flex items-center gap-2"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export Sermons
          </button>

          <label className="btn-secondary flex items-center gap-2 cursor-pointer">
            {isImporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Import Sermons
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              disabled={isImporting}
              className="hidden"
            />
          </label>

          <button
            onClick={loadStats}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Stats
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="card p-6 space-y-4 border-red-200 dark:border-red-900">
        <h2 className="text-lg font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Danger Zone
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          These actions are irreversible. Please export your data before clearing.
        </p>

        {showClearConfirm ? (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg space-y-3">
            <p className="text-sm text-red-700 dark:text-red-400">
              Are you sure you want to delete all data? This will remove all saved sermons, Bible data, and settings.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleClearData}
                disabled={isClearing}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex items-center gap-2"
              >
                {isClearing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Clearing...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Yes, Delete All
                  </>
                )}
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                disabled={isClearing}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="px-4 py-2 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg font-medium flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </button>
        )}
      </section>

      {/* Storage Info */}
      <section className="card p-6">
        <div className="flex items-start gap-3">
          <HardDrive className="w-5 h-5 text-slate-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-slate-900 dark:text-white">Storage Information</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              All data is stored locally in your browser using IndexedDB. AI model weights are cached separately.
              Data is never sent to external servers.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Settings;
