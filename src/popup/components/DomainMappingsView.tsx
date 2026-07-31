import React, { useEffect, useState } from 'react';
import { getAllDomainMappings, deleteDomainMapping } from '../../lib/storage';
import { DomainMappingCache } from '../../types/formbridge';
import { Globe, Trash2, Database, Zap, RefreshCw } from 'lucide-react';

export const DomainMappingsView: React.FC = () => {
  const [mappings, setMappings] = useState<Record<string, DomainMappingCache>>({});
  const [loading, setLoading] = useState<boolean>(true);

  const loadMappings = async () => {
    setLoading(true);
    const data = await getAllDomainMappings();
    setMappings(data);
    setLoading(false);
  };

  useEffect(() => {
    loadMappings();
  }, []);

  const handleDeleteDomain = async (hostname: string) => {
    await deleteDomainMapping(hostname);
    await loadMappings();
  };

  const domainList = Object.keys(mappings);

  return (
    <div className="flex flex-col h-full bg-ink-900 text-ink-100 p-4 space-y-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-mono font-semibold text-ink-200 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-dusty-500" />
            Saved Domain Rules
          </h2>
          <p className="text-[10px] text-ink-400 mt-0.5">FormBridge remembers field mappings per domain</p>
        </div>
        <button
          onClick={loadMappings}
          className="p-1 text-ink-400 hover:text-ink-200 bg-ink-850 hover:bg-ink-800 rounded transition-colors"
          title="Refresh mappings"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {domainList.length === 0 ? (
        <div className="p-6 border border-dashed border-ink-800 rounded text-center space-y-2">
          <Globe className="w-8 h-8 text-ink-600 mx-auto" />
          <p className="font-mono text-xs text-ink-400">No domain rules cached yet</p>
          <p className="text-[10px] text-ink-500">Visit any form page and trigger autofill to save mappings automatically.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {domainList.map((hostname) => {
            const domainCache = mappings[hostname];
            const rules = Object.entries(domainCache.mappings || {});

            return (
              <div key={hostname} className="bg-ink-850 border border-ink-750 rounded p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-ink-800 pb-2">
                  <div className="flex items-center gap-1.5 font-mono text-xs text-dusty-400 font-medium">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{hostname}</span>
                    <span className="text-[9px] text-ink-400 bg-ink-800 px-1.5 py-0.5 rounded font-normal">
                      {rules.length} fields
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteDomain(hostname)}
                    className="text-ink-500 hover:text-dusty-400 p-1 transition-colors"
                    title="Clear rules for domain"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {rules.map(([label, rule]) => (
                    <div key={label} className="flex items-center justify-between text-[11px] font-mono bg-ink-900 px-2 py-1 rounded">
                      <span className="text-ink-300 truncate max-w-[150px]">{label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-dusty-400 text-[10px]">{rule.profileKey}</span>
                        <span className={`text-[9px] px-1 rounded ${rule.source === 'llm' ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-ink-800 text-ink-400'}`}>
                          {rule.source}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
