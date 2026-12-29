import React, { useState } from 'react';
import { MANAGERS, STAFF_ROLES } from '../../data/gameData';
import type { GameEngineApi } from '../../engine/useGameEngine';
import type { ManagementStyle, ManagerId, StaffRole } from '../../types/game';
import { ModalShell, SafeBuyButton } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
}

export const StaffModal: React.FC<Props> = ({ engine, onClose }) => {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const { activeBranch } = engine;

  return (
    <ModalShell title="الاستاف والمدير والمحاسب" icon="👨‍🍳" onClose={onClose}>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: 1 as const, label: `👥 فريقك (${activeBranch.staff.length})` },
          { id: 2 as const, label: '➕ تعيين (7 وظائف)' },
          { id: 3 as const, label: '👔 المدير والمحاسب' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-2 rounded-xl text-xs font-extrabold border ${
              tab === t.id
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Current Branch Staff */}
      {tab === 1 && (
        <div className="space-y-2.5">
          {activeBranch.staff.length === 0 ? (
            <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-5 text-center text-xs text-slate-300">
              أنت شغّال لوحدك دلوقتي يا معلم! افتح تبويب «➕ تعيين» عشان تكوّن فريق الفرع.
            </div>
          ) : (
            activeBranch.staff.map((st) => {
              const roleInfo = STAFF_ROLES[st.role];
              return (
                <div
                  key={st.id}
                  className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-sm text-white">
                        {roleInfo.icon} {st.name}{' '}
                        <span className="text-[11px] text-amber-300">({st.rank})</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {roleInfo.title} • يومية {st.dailyWage} ج • وردية{' '}
                        {st.shift === 'morning' ? 'الصبح ☀️' : 'الليل 🌙'}
                        {st.onLeave && ' • (في إجازة 🏖️)'}
                      </div>
                    </div>
                    <div className="text-[11px] text-left">
                      <div className="text-emerald-400 font-bold">⚡ طاقة {st.energy}%</div>
                      <div className="text-sky-300 font-bold">😊 مزاج {st.mood}%</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    <button
                      onClick={() => engine.staffAction(st.id, 'bonus')}
                      className="py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-bold"
                    >
                      🎁 مكافأة
                    </button>
                    <button
                      onClick={() => engine.staffAction(st.id, 'deduct')}
                      className="py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold"
                    >
                      ✂️ خصم
                    </button>
                    <button
                      onClick={() => engine.staffAction(st.id, 'leave')}
                      className="py-1 rounded-lg bg-sky-500/20 text-sky-300 text-[10px] font-bold"
                    >
                      🏖️ إجازة
                    </button>
                    <button
                      onClick={() => engine.staffAction(st.id, 'shift')}
                      className="py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-[10px] font-bold"
                    >
                      🔄 وردية
                    </button>
                    <button
                      onClick={() => engine.staffAction(st.id, 'fire')}
                      className="py-1 rounded-lg bg-red-500/20 text-red-300 text-[10px] font-bold"
                    >
                      ❌ استغناء
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: Hire 7 Roles */}
      {tab === 2 && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {(Object.keys(STAFF_ROLES) as StaffRole[]).map((roleKey) => {
            const r = STAFF_ROLES[roleKey];
            const hireFee = r.dailyWage * 2;
            return (
              <div
                key={roleKey}
                className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-white">
                      {r.icon} {r.title}
                    </span>
                    <span className="text-[11px] font-bold text-amber-300">
                      يومية {r.dailyWage} ج
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{r.desc}</p>
                </div>
                <button
                  onClick={() => engine.hireStaff(roleKey)}
                  className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black"
                >
                  تعيين الآن (مقدم {hireFee} ج)
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: 3 Managers + Management Style + Daily Budget + Certified Accountant */}
      {tab === 3 && (
        <div className="space-y-4">
          <section className="space-y-2">
            <h3 className="text-xs font-black text-amber-400">👔 اختر مدير الفرع</h3>
            <div className="space-y-2">
              {(Object.keys(MANAGERS) as ManagerId[]).map((mId) => {
                const m = MANAGERS[mId];
                const hired = activeBranch.managerId === mId;
                return (
                  <div
                    key={mId}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                      hired
                        ? 'bg-emerald-950/40 border-emerald-500/50'
                        : 'bg-slate-800/80 border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-xs text-white">
                        {m.icon} {m.name}{' '}
                        <span className="text-amber-300">
                          ({m.dailyWage} ج/يوم • كفاءة {Math.round(m.efficiency * 100)}%)
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5">{m.desc}</div>
                    </div>
                    {hired ? (
                      <button
                        onClick={() => engine.hireManager(null)}
                        className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 text-xs font-bold"
                      >
                        إنهاء
                      </button>
                    ) : (
                      <button
                        onClick={() => engine.hireManager(mId)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-black"
                      >
                        تعيين
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Management Style & Daily Supply Budget */}
          <section className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2.5">
            <div className="font-extrabold text-xs text-sky-300">⚙️ أسلوب الإدارة وميزانية الطلبيات</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'kind', label: '😊 حنيّن' },
                  { id: 'fair', label: '⚖️ عادل' },
                  { id: 'strict', label: '🔥 شديد' },
                ] as { id: ManagementStyle; label: string }[]
              ).map((st) => (
                <button
                  key={st.id}
                  onClick={() => engine.setManagerConfig(st.id, activeBranch.dailyOrderBudget)}
                  className={`py-1.5 rounded-xl text-xs font-bold border ${
                    activeBranch.managementStyle === st.id
                      ? 'bg-sky-500 text-slate-950 border-sky-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-300">ميزانية الطلبيات اليومية:</span>
                <span className="font-black text-amber-300">
                  {activeBranch.dailyOrderBudget.toLocaleString()} ج.م
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={8000}
                step={250}
                value={activeBranch.dailyOrderBudget}
                onChange={(e) =>
                  engine.setManagerConfig(activeBranch.managementStyle, Number(e.target.value))
                }
                className="w-full accent-amber-400"
              />
            </div>
          </section>

          {/* Certified Accountant */}
          <section className="rounded-2xl bg-gradient-to-l from-indigo-500/20 to-slate-800 border border-indigo-500/40 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-black text-xs text-indigo-200">📊 تعيين محاسب قانوني</div>
              <div className="text-[10px] text-slate-300 mt-0.5">
                يضبط الضرايب، يراقب العجز والزيادة في العهدة، وينظم الإيجارات والموردين.
              </div>
            </div>
            {activeBranch.hasAccountant ? (
              <span className="text-xs font-black text-emerald-400">✅ معيّن</span>
            ) : (
              <SafeBuyButton
                cost={4500}
                label="تعيين (4,500 ج)"
                onConfirm={engine.hireAccountant}
              />
            )}
          </section>
        </div>
      )}
    </ModalShell>
  );
};
