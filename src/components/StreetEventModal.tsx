import React from 'react';
import type { StreetEventActive } from '../types/game';

interface StreetEventModalProps {
  event: StreetEventActive;
  cash: number;
  onResolve: (optionId: string) => void;
}

export const StreetEventModal: React.FC<StreetEventModalProps> = ({
  event,
  cash,
  onResolve,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-amber-500/60 shadow-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl">
            {event.icon}
          </div>
          <div>
            <div className="text-[11px] font-bold text-amber-400">🚨 موقف شارع إسكندراني</div>
            <h2 className="text-lg font-black text-white">{event.title}</h2>
          </div>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/60 rounded-2xl p-3 border border-slate-800">
          {event.description}
        </p>

        <div className="space-y-2">
          {event.options.map((opt) => {
            const disabled = (opt.cost ?? 0) > cash;
            return (
              <button
                key={opt.id}
                disabled={disabled}
                onClick={() => onResolve(opt.id)}
                className={`w-full text-right rounded-2xl p-3 border transition ${
                  disabled
                    ? 'bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-slate-800 hover:bg-amber-500/20 border-slate-700 hover:border-amber-400/60 text-white'
                }`}
              >
                <div className="font-extrabold text-sm">{opt.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{opt.sublabel}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
