import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { ProfileEditor } from './components/ProfileEditor';
import { DomainMappingsView } from './components/DomainMappingsView';
import { SettingsView } from './components/SettingsView';
import { getProfile, saveProfile, getSettings, saveSettings } from '../lib/storage';
import { UserProfile, FormBridgeSettings } from '../types/formbridge';
import { User, Database, Settings as SettingsIcon, Play, CheckCircle2, AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<FormBridgeSettings | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'mappings' | 'settings'>('profile');
  const [activeDomain, setActiveDomain] = useState<string>('');
  const [isFilling, setIsFilling] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [detectedCount, setDetectedCount] = useState<number>(0);

  useEffect(() => {
    async function loadInitialData() {
      const p = await getProfile();
      const s = await getSettings();
      setProfile(p);
      setSettings(s);

      // Query active browser tab
      if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0] && tabs[0].url) {
            try {
              const url = new URL(tabs[0].url);
              setActiveDomain(url.hostname);

              // Detect fields on current tab
              if (tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'DETECT_FIELDS' }, (res) => {
                  if (res && res.data) {
                    setDetectedCount(res.data.count || 0);
                  }
                });
              }
            } catch (e) {
              setActiveDomain('Local Environment');
            }
          }
        });
      } else {
        setActiveDomain('localhost');
        setDetectedCount(6); // preview mode default count
      }
    }

    loadInitialData();
  }, []);

  const handleSaveProfile = async (updated: UserProfile) => {
    setProfile(updated);
    await saveProfile(updated);
  };

  const handleSaveSettings = async (updated: FormBridgeSettings) => {
    setSettings(updated);
    await saveSettings(updated);
  };

  const handleTriggerFill = async () => {
    setIsFilling(true);
    setStatusMessage(null);

    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'FILL_FORM' }, (res) => {
            setIsFilling(false);
            if (res && res.success && res.data) {
              const { filled, total } = res.data;
              setStatusMessage(`Successfully filled ${filled} of ${total} fields!`);
              setDetectedCount(total);
            } else {
              setStatusMessage('No fillable fields detected on this page.');
            }
            setTimeout(() => setStatusMessage(null), 4000);
          });
        } else {
          setIsFilling(false);
          setStatusMessage('Active browser tab unavailable.');
        }
      });
    } else {
      // Preview / Dev Mode simulation
      setTimeout(() => {
        setIsFilling(false);
        setStatusMessage('Simulated autofill complete: 5 fields updated.');
        setTimeout(() => setStatusMessage(null), 4000);
      }, 600);
    }
  };

  if (!profile || !settings) {
    return (
      <div className="w-[380px] h-[580px] bg-ink-900 flex items-center justify-center text-ink-400 font-mono text-xs">
        Loading FormBridge...
      </div>
    );
  }

  return (
    <div className="w-[380px] h-[580px] bg-ink-900 text-ink-100 flex flex-col bg-grain select-none border border-ink-800">
      {/* Top Header */}
      <Header activeDomain={activeDomain} detectedCount={detectedCount} />

      {/* Primary Dusty Red Action Button */}
      <div className="p-3 bg-ink-950 border-b border-ink-800 flex flex-col gap-2">
        <button
          onClick={handleTriggerFill}
          disabled={isFilling}
          className="w-full btn-dusty-primary py-2.5 px-4 rounded font-mono text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isFilling ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Matching & Filling...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Fill This Form</span>
            </>
          )}
        </button>

        {statusMessage && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-ink-850 border border-ink-750 text-[11px] font-mono text-dusty-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Main Tab View */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'profile' && (
          <ProfileEditor profile={profile} onSaveProfile={handleSaveProfile} />
        )}
        {activeTab === 'mappings' && <DomainMappingsView />}
        {activeTab === 'settings' && (
          <SettingsView settings={settings} onSaveSettings={handleSaveSettings} />
        )}
      </main>

      {/* Footer Navigation Bar */}
      <footer className="h-12 bg-ink-950 border-t border-ink-800 flex items-center justify-around px-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center w-full py-1 text-[10px] font-mono transition-colors ${
            activeTab === 'profile' ? 'text-dusty-400 font-semibold' : 'text-ink-500 hover:text-ink-300'
          }`}
        >
          <User className="w-4 h-4 mb-0.5" />
          <span>Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('mappings')}
          className={`flex flex-col items-center justify-center w-full py-1 text-[10px] font-mono transition-colors ${
            activeTab === 'mappings' ? 'text-dusty-400 font-semibold' : 'text-ink-500 hover:text-ink-300'
          }`}
        >
          <Database className="w-4 h-4 mb-0.5" />
          <span>Mappings</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center w-full py-1 text-[10px] font-mono transition-colors ${
            activeTab === 'settings' ? 'text-dusty-400 font-semibold' : 'text-ink-500 hover:text-ink-300'
          }`}
        >
          <SettingsIcon className="w-4 h-4 mb-0.5" />
          <span>Settings</span>
        </button>
      </footer>
    </div>
  );
};
