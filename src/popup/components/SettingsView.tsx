import React, { useState } from 'react';
import { FormBridgeSettings, LLMProvider } from '../../types/formbridge';
import { Settings as SettingsIcon, Key, Cpu, Eye, EyeOff, Sparkles, Sliders } from 'lucide-react';

interface SettingsViewProps {
  settings: FormBridgeSettings;
  onSaveSettings: (updatedSettings: FormBridgeSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSaveSettings }) => {
  const [currentSettings, setCurrentSettings] = useState<FormBridgeSettings>(settings);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);

  const handleProviderChange = (provider: LLMProvider) => {
    let defaultModel = 'gemini-1.5-flash';
    if (provider === 'claude') defaultModel = 'claude-3-haiku-20240307';
    if (provider === 'openai') defaultModel = 'gpt-4o-mini';

    const updated = {
      ...currentSettings,
      llmConfig: {
        ...currentSettings.llmConfig,
        provider,
        model: defaultModel,
      },
    };
    setCurrentSettings(updated);
    onSaveSettings(updated);
  };

  const handleApiKeyChange = (apiKey: string) => {
    const updated = {
      ...currentSettings,
      llmConfig: {
        ...currentSettings.llmConfig,
        apiKey,
      },
    };
    setCurrentSettings(updated);
    onSaveSettings(updated);
  };

  const handleToggleBadge = (showFloatingBadge: boolean) => {
    const updated = { ...currentSettings, showFloatingBadge };
    setCurrentSettings(updated);
    onSaveSettings(updated);
  };

  const handleToggleHighlight = (autoHighlightOnFill: boolean) => {
    const updated = { ...currentSettings, autoHighlightOnFill };
    setCurrentSettings(updated);
    onSaveSettings(updated);
  };

  return (
    <div className="flex flex-col h-full bg-ink-900 text-ink-100 p-4 space-y-4 overflow-y-auto">
      <div>
        <h2 className="text-xs font-mono font-semibold text-ink-200 uppercase tracking-wider flex items-center gap-1.5">
          <SettingsIcon className="w-3.5 h-3.5 text-dusty-500" />
          Extension Preferences
        </h2>
        <p className="text-[10px] text-ink-400 mt-0.5">Configure matching fallback, API keys, and visual indicators</p>
      </div>

      {/* LLM Engine Configuration */}
      <div className="bg-ink-850 border border-ink-750 rounded p-3 space-y-3">
        <div className="flex items-center justify-between border-b border-ink-800 pb-2">
          <span className="text-xs font-mono font-medium text-ink-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-dusty-500" />
            LLM Fallback Engine
          </span>
          <span className="text-[9px] font-mono text-ink-400">Pass 2 Matching</span>
        </div>

        <div>
          <label className="block text-[10px] font-mono text-ink-400 mb-1.5">SELECT AI PROVIDER</label>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleProviderChange('gemini')}
              className={`px-2 py-1.5 text-xs font-mono rounded border transition-colors ${
                currentSettings.llmConfig.provider === 'gemini'
                  ? 'bg-ink-800 border-dusty-500 text-dusty-400 font-medium'
                  : 'bg-ink-900 border-ink-750 text-ink-400 hover:text-ink-200'
              }`}
            >
              Google Gemini
            </button>
            <button
              onClick={() => handleProviderChange('claude')}
              className={`px-2 py-1.5 text-xs font-mono rounded border transition-colors ${
                currentSettings.llmConfig.provider === 'claude'
                  ? 'bg-ink-800 border-dusty-500 text-dusty-400 font-medium'
                  : 'bg-ink-900 border-ink-750 text-ink-400 hover:text-ink-200'
              }`}
            >
              Claude
            </button>
            <button
              onClick={() => handleProviderChange('openai')}
              className={`px-2 py-1.5 text-xs font-mono rounded border transition-colors ${
                currentSettings.llmConfig.provider === 'openai'
                  ? 'bg-ink-800 border-dusty-500 text-dusty-400 font-medium'
                  : 'bg-ink-900 border-ink-750 text-ink-400 hover:text-ink-200'
              }`}
            >
              OpenAI
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-mono text-ink-400 mb-1 flex items-center justify-between">
            <span>API KEY ({currentSettings.llmConfig.provider.toUpperCase()})</span>
            <button
              onClick={() => setShowApiKey(!showApiKey)}
              className="text-ink-500 hover:text-ink-300 flex items-center gap-1"
            >
              {showApiKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{showApiKey ? 'Hide' : 'Show'}</span>
            </button>
          </label>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={currentSettings.llmConfig.apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              className="w-full ink-input pr-8"
              placeholder={`Enter your ${currentSettings.llmConfig.provider} API key`}
            />
            <Key className="w-3.5 h-3.5 text-ink-500 absolute right-2.5 top-2.5" />
          </div>
          <p className="text-[9px] text-ink-500 mt-1">
            Optional. If blank, FormBridge operates in 100% local fuzzy matching mode.
          </p>
        </div>
      </div>

      {/* On-Page Visual & Feedback Settings */}
      <div className="bg-ink-850 border border-ink-750 rounded p-3 space-y-3">
        <div className="flex items-center justify-between border-b border-ink-800 pb-2">
          <span className="text-xs font-mono font-medium text-ink-200 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-dusty-500" />
            Visual Feedback & Triggers
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-ink-200 block">Dusty Red Review Outline</span>
            <span className="text-[10px] text-ink-500">Highlights filled fields for 3 seconds after autofill</span>
          </div>
          <input
            type="checkbox"
            checked={currentSettings.autoHighlightOnFill}
            onChange={(e) => handleToggleHighlight(e.target.checked)}
            className="w-4 h-4 accent-dusty-600 rounded cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between border-t border-ink-800 pt-2">
          <div>
            <span className="text-xs font-mono text-ink-200 block">On-Page Floating Badge</span>
            <span className="text-[10px] text-ink-500">Show subtle bottom-right trigger badge on form pages</span>
          </div>
          <input
            type="checkbox"
            checked={currentSettings.showFloatingBadge}
            onChange={(e) => handleToggleBadge(e.target.checked)}
            className="w-4 h-4 accent-dusty-600 rounded cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
