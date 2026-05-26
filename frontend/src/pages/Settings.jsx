import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Palette,
  KeyRound,
  CheckCircle,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';

const Settings = () => {
  const { user, updateSettings } = useAuth();
  const { theme, setTheme } = useTheme();

  // Settings State
  const [preferredSummaryMode, setPreferredSummaryMode] = useState('detailed');
  const [selectedTheme, setSelectedTheme] = useState('dark');
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState('success');

  // Custom Groq API Key (stored locally in browser)
  const [groqKey, setGroqKey] = useState(() => localStorage.getItem('custom_groq_key') || '');
  const [showGroq, setShowGroq] = useState(false);

  // Sync user profile settings
  useEffect(() => {
    if (user?.settings) {
      setPreferredSummaryMode(user.settings.preferredSummaryMode || 'detailed');
      setSelectedTheme(user.settings.theme || 'dark');
    }
  }, [user]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setMessage('');

    const res = await updateSettings({
      theme: selectedTheme,
      preferredSummaryMode
    });

    if (res.success) {
      setTheme(selectedTheme);
      setMessage('Preferences saved successfully!');
      setMsgType('success');
    } else {
      setMessage(res.error || 'Failed to update preferences.');
      setMsgType('error');
    }

    // Save custom Groq API Key
    if (groqKey.trim()) {
      localStorage.setItem('custom_groq_key', groqKey.trim());
    } else {
      localStorage.removeItem('custom_groq_key');
    }
  };

  return (
    <Layout pageTitle="User Preferences">
      <div className="max-w-2xl mx-auto space-y-6 animate-slide-up">
        
        {message && (
          <div className={`rounded-xl border p-4 flex items-start gap-3 text-sm animate-fade-in ${
            msgType === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
              : 'bg-red-950/40 border-red-500/20 text-red-400'
          }`}>
            {msgType === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
            <p className="font-semibold">{message}</p>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* Card 1: Default Settings */}
          <div className="rounded-2xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-dark-100 dark:border-dark-800">
              <Palette className="h-4.5 w-4.5 text-primary-500" />
              <h4 className="font-bold text-dark-950 dark:text-white text-sm">Dashboard Configuration</h4>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-400 mb-2">Default Theme</label>
                <select
                  id="settings-theme-select"
                  value={selectedTheme}
                  onChange={(e) => setSelectedTheme(e.target.value)}
                  className="w-full rounded-lg border border-dark-300 bg-white px-3 py-2 text-sm text-dark-800 outline-none focus:border-primary-500 dark:border-dark-800 dark:bg-dark-950 dark:text-dark-200"
                >
                  <option value="light">Light Aesthetic</option>
                  <option value="dark">Dark Slate Aesthetic</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-400 mb-2">Default Summary Mode</label>
                <select
                  id="settings-summary-mode-select"
                  value={preferredSummaryMode}
                  onChange={(e) => setPreferredSummaryMode(e.target.value)}
                  className="w-full rounded-lg border border-dark-300 bg-white px-3 py-2 text-sm text-dark-800 outline-none focus:border-primary-500 dark:border-dark-800 dark:bg-dark-950 dark:text-dark-200"
                >
                  <option value="short">Short Summary</option>
                  <option value="medium">Medium Summary</option>
                  <option value="detailed">Detailed Summary</option>
                  <option value="bullet">Bullet Points</option>
                  <option value="executive">Executive Summary</option>
                  <option value="key-insights">Key Insights Mode</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Custom Groq Key override */}
          <div className="rounded-2xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-dark-100 dark:border-dark-800">
              <KeyRound className="h-4.5 w-4.5 text-brand-500" />
              <h4 className="font-bold text-dark-950 dark:text-white text-sm">Groq API Key Override</h4>
            </div>

            <p className="text-xs text-dark-400 leading-normal">
              You can save your own Groq API Key directly in this browser to bypass the shared backend keys. The key is saved locally in your browser storage and never exposed to other accounts.
            </p>

            {/* Groq Key Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dark-400">Groq API Key</label>
              <div className="relative">
                <input
                  id="settings-groq-key"
                  type={showGroq ? 'text' : 'password'}
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full rounded-lg border border-dark-300 bg-white py-2 pl-3 pr-10 text-sm text-dark-800 outline-none focus:border-primary-500 dark:border-dark-800 dark:bg-dark-950 dark:text-white"
                />
                <button
                  id="toggle-groq-key"
                  type="button"
                  onClick={() => setShowGroq(!showGroq)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-350"
                >
                  {showGroq ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            id="save-settings-btn"
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-primary-600 to-brand-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 active:scale-[0.98]"
          >
            Save All Preferences
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default Settings;
