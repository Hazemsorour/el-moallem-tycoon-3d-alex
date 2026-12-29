import React from 'react';
import type { GameEngineApi } from '../../engine/useGameEngine';
import { ModalShell } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<Props> = ({ engine, onClose }) => {
  const { state } = engine;

  return (
    <ModalShell title="موبايل المحل (واتساب الأونر)" icon="📱" onClose={onClose}>
      <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-2.5 text-[11px] text-emerald-200 flex items-center justify-between">
        <span>💬 رسائل السمسار، المدير، الموردين، العمال، الواسطة والمنافسين</span>
        <span className="font-black">{state.whatsapp.length} محادثة</span>
      </div>

      <div className="space-y-3">
        {state.whatsapp.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-2xl p-3.5 border space-y-2 ${
              msg.unread
                ? 'bg-emerald-950/35 border-emerald-500/50'
                : 'bg-slate-800/80 border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{msg.avatar}</span>
                <div>
                  <div className="font-extrabold text-xs text-white">{msg.sender}</div>
                  <div className="text-[10px] text-slate-400">{msg.time}</div>
                </div>
              </div>
              {msg.unread && (
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                  جديد
                </span>
              )}
            </div>

            <div className="bg-slate-900/90 rounded-2xl p-2.5 text-xs text-slate-100 leading-relaxed">
              {msg.text}
            </div>

            {msg.replyText && (
              <div className="bg-emerald-600/25 border border-emerald-500/40 rounded-2xl p-2 text-xs text-emerald-100 mr-6">
                ✓✓ أنت: {msg.replyText}
              </div>
            )}

            {!msg.resolved && msg.actions && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {msg.actions.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => engine.handleWhatsAppAction(msg.id, act.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                      act.style === 'primary'
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : act.style === 'danger'
                        ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40'
                        : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </ModalShell>
  );
};
