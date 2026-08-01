import React from 'react';
import { Layers, Globe, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  activeDomain: string;
  detectedCount: number;
}

export const Header: React.FC<HeaderProps> = ({ activeDomain, detectedCount }) => {
  return (
    <header className="px-4 py-3 bg-ink-900 border-b border-ink-800 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded bg-ink-800 border border-ink-700 flex items-center justify-center text-dusty-500 font-mono text-sm font-bold shadow-inner">
          <Layers className="w-4 h-4 text-dusty-500" />
        </div>
        <div>
          <h1 className="font-mono text-sm font-semibold tracking-wide text-ink-100 flex items-center gap-1.5">
            FormBridge
            <span className="text-[10px] text-ink-400 font-normal px-1.5 py-0.2 rounded bg-ink-800 border border-ink-750">v1.0</span>
          </h1>
          <p className="text-[10px] text-ink-400 flex items-center gap-1 mt-0.5">
            <Globe className="w-3 h-3 text-ink-500" />
            <span className="truncate max-w-[140px]">{activeDomain || 'Local environment'}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-1 px-2 py-1 rounded bg-ink-850 border border-ink-750 text-[11px] font-mono text-ink-300">
          <ShieldCheck className="w-3.5 h-3.5 text-dusty-500" />
          <span>{detectedCount} fields</span>
        </div>
      </div>
    </header>
  );
};
