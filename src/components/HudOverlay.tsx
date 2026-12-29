import React, { useState } from 'react';
import { SEASONS } from '../data/gameData';
import type { GameEngineApi } from '../engine/useGameEngine';
import type { ModalTab } from '../types/game';

interface HudOverlayProps {
  engine: GameEngineApi;
  activeModal: ModalTab;
  setActiveModal: (tab: ModalTab) => void;
}

function formatArabicHour(h: number): string {
  const whole = Math.floor(h);
  if (whole === 12) return '12ظ';
  if (whole > 12) return `${whole - 12}م`;
  return `${whole}ص`;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  engine,
  activeModal,
  setActiveModal,
}) => {
  const { state, activeBranch } = engine;
  const [menuOpen, setMenuOpen] = useState(false);

  const unreadWa = state.whatsapp.filter((m) => m.unread).length;
  const seasonInfo = SEASONS[state.season];
  const shiftLabel = state.hour < 16 ? 'وردية الصبح ☀️' : 'وردية الليل 🌙';
  const todayRev =
    state.todayLedger.cashSales +
    state.todayLedger.visaSales +
    state.todayLedger.instapaySales +
    state.todayLedger.tips;

  const speedLabel =
    state.speed === 0 ? '⏸️' : state.speed === 0.5 ? '0.5x' : state.speed === 2 ? '2x' : '1x';

  const handleAmSaberAction = () => {
    const act = state.amSaberBanner?.actionType;
    if (act === 'change_gas') engine.replaceGasCylinder();
    else if (act === 'open_inventory') setActiveModal('inventory');
    else if (act === 'boost') engine.activateBoost();
    else if (act === 'open_upgrades') setActiveModal('upgrades');
    engine.dismissAmSaber();
  };

  return (
    <>
      {/* ===== COMPACT TOP HUD (h-11) ===== */}
      <header className="fixed top-0 inset-x-0 z-30 h-11 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/90 px-2 flex items-center justify-between gap-1.5 text-xs">
        {/* Right: Branch Switcher + Calendar/Clock */}
        <div className="flex items-center gap-1.5 min-w-0">
          <select
            value={state.activeBranchId}
            onChange={(e) => engine.switchBranch(e.target.value)}
            className="bg-slate-800/90 text-amber-300 font-bold text-[11px] rounded-lg px-1.5 py-1 border border-slate-700 max-w-[115px] sm:max-w-[165px] truncate focus:outline-none"
          >
            {state.branches.map((b) => (
              <option key={b.id} value={b.id}>
                🏪 {b.name}
              </option>
            ))}
          </select>

          <div className="hidden xs:flex sm:flex items-center bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-200 whitespace-nowrap">
            ي{state.day}/30 • {formatArabicHour(state.hour)}
          </div>
        </div>

        {/* Center: Reputation + Level + Cash Safe */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-slate-900 border border-amber-500/30 rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-amber-300">
            ⭐ {state.reputation.toFixed(1)}
          </div>
          <div className="flex items-center gap-1 bg-slate-900 border border-indigo-500/30 rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-indigo-300">
            🏅 Lv.{state.level}
          </div>
          <div className="flex items-center gap-1 bg-emerald-950/90 border border-emerald-500/50 rounded-lg px-2 py-0.5 text-[11px] font-black text-emerald-400 whitespace-nowrap">
            💵 {Math.round(state.cash).toLocaleString()} ج
          </div>
        </div>

        {/* Left: Speed + 2nd Floor + Menu ☰ */}
        <div className="flex items-center gap-1">
          <button
            onClick={engine.cycleSpeed}
            title="تبديل السرعة"
            className="h-7 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-extrabold text-amber-300"
          >
            {speedLabel}
          </button>

          {(activeBranch.hasSecondFloor || activeBranch.floors === 2) && (
            <button
              onClick={engine.toggleFloor}
              title="تبديل الدور الثاني"
              className={`h-7 px-1.5 rounded-lg border text-[11px] font-extrabold ${
                state.viewingFloor === 2
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              🏢{state.viewingFloor}
            </button>
          )}

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-sm font-bold text-white"
          >
            ☰
          </button>
        </div>
      </header>

      {/* ===== HAMBURGER DROPDOWN MENU (☰) ===== */}
      {menuOpen && (
        <div className="fixed top-12 left-2 z-40 w-72 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <div className="font-extrabold text-amber-300">
                {seasonInfo.icon} {seasonInfo.name} (×{seasonInfo.multiplier})
              </div>
              <div className="text-[11px] text-slate-400">
                {shiftLabel} • ي{state.day}/30 • {formatArabicHour(state.hour)}
              </div>
            </div>
            <button onClick={() => setMenuOpen(false)} className="text-slate-400 hover:text-white text-base">
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-950/70 rounded-xl p-2">
            <div>
              <div className="text-[10px] text-slate-400">إيراد اليوم</div>
              <div className="font-black text-emerald-400">{todayRev.toLocaleString()} ج.م</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">طلبات اليوم</div>
              <div className="font-black text-amber-300">{state.todayLedger.ordersServed} طلب</div>
            </div>
          </div>

          {/* Audio Toggles */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => engine.toggleAudio('audioVoice')}
              className={`py-1.5 rounded-xl font-bold border text-[11px] ${
                state.audioVoice
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              🎙️ عم صابر
            </button>
            <button
              onClick={() => engine.toggleAudio('audioSfx')}
              className={`py-1.5 rounded-xl font-bold border text-[11px] ${
                state.audioSfx
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              🔊 مؤثرات
            </button>
            <button
              onClick={() => engine.toggleAudio('audioAmbience')}
              className={`py-1.5 rounded-xl font-bold border text-[11px] ${
                state.audioAmbience
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              📻 الشارع
            </button>
          </div>

          {/* Gas Cylinder Indicator & Replace */}
          <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-orange-300">🔥 أنبوبة الغاز</span>
              <span className="font-black text-white">{Math.round(activeBranch.gasLevel)}%</span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  activeBranch.gasLevel < 25 ? 'bg-red-500' : 'bg-orange-400'
                }`}
                style={{ width: `${activeBranch.gasLevel}%` }}
              />
            </div>
            <button
              onClick={engine.replaceGasCylinder}
              className="w-full py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-200 font-bold"
            >
              🔥 غيّر الأنبوبة الآن (250 ج.م)
            </button>
          </div>

          {/* Instant Event Triggers */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                engine.triggerMatchNight();
                setMenuOpen(false);
              }}
              className="py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-200 font-bold"
            >
              ⚽ ليلة ماتش
            </button>
            <button
              onClick={() => {
                engine.triggerVipChallenge();
                setMenuOpen(false);
              }}
              className="py-2 rounded-xl bg-amber-600/25 hover:bg-amber-600/35 border border-amber-500/40 text-amber-200 font-bold"
            >
              🌟 طلب VIP
            </button>
          </div>

          {/* Speed Selector */}
          <div className="grid grid-cols-4 gap-1">
            {([0, 0.5, 1, 2] as const).map((sp) => (
              <button
                key={sp}
                onClick={() => engine.setSpeed(sp)}
                className={`py-1 rounded-lg font-bold border ${
                  state.speed === sp
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {sp === 0 ? '⏸️' : `${sp}x`}
              </button>
            ))}
          </div>

          {/* Close Day Button */}
          <button
            onClick={() => {
              setMenuOpen(false);
              engine.openDayClosing();
            }}
            className="w-full py-2 rounded-xl bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 font-black shadow"
          >
            🧾 تقفيل اليوم وتسليم العهدة
          </button>
        </div>
      )}

      {/* ===== TOP STACK: QUICK QUESTS + LIVE EVENT BAR + AM SABER BANNER ===== */}
      <div className="fixed top-12 inset-x-2 z-20 pointer-events-none flex flex-col gap-1.5 max-w-xl mx-auto">
        {/* 3 Quick Quests */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {state.quests.map((q) => (
            <div
              key={q.id}
              className={`flex-1 min-w-[125px] rounded-xl px-2 py-1 border backdrop-blur-md text-[10px] ${
                q.completed
                  ? 'bg-emerald-950/85 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-950/80 border-slate-700/80 text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between font-bold truncate">
                <span className="truncate">{q.completed ? '✅' : '🎯'} {q.title}</span>
                <span className="text-amber-300 mr-1">
                  {q.progress}/{q.target}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Live Event Bar (Match Night, VIP Challenge, Active Marketing Campaign) */}
        {(state.activeMatch || state.activeVip || state.activeCampaign) && (
          <div className="pointer-events-auto flex flex-wrap gap-1.5">
            {state.activeMatch && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-950/90 border border-emerald-400/60 px-2.5 py-1 text-[11px] font-bold text-emerald-200 shadow-lg">
                <span>{state.activeMatch.title}</span>
                <span className="bg-emerald-500 text-slate-950 px-1.5 rounded-md font-black">
                  {state.activeMatch.remainingSec}ث
                </span>
              </div>
            )}
            {state.activeVip && (
              <div className="flex-1 min-w-[200px] rounded-xl bg-amber-950/90 border border-amber-400/60 px-2.5 py-1 text-[11px] font-bold text-amber-200 shadow-lg">
                <div className="flex items-center justify-between">
                  <span>{state.activeVip.title}</span>
                  <span>
                    {state.activeVip.served}/{state.activeVip.target} • {state.activeVip.remainingSec}ث
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${(state.activeVip.served / state.activeVip.target) * 100}%` }}
                  />
                </div>
              </div>
            )}
            {state.activeCampaign && (
              <div className="flex items-center gap-2 rounded-xl bg-fuchsia-950/90 border border-fuchsia-400/60 px-2.5 py-1 text-[11px] font-bold text-fuchsia-200 shadow-lg">
                <span>📣 {state.activeCampaign.name}</span>
                <span className="bg-fuchsia-400 text-slate-950 px-1.5 rounded-md font-black">
                  {state.activeCampaign.remainingSec}ث
                </span>
              </div>
            )}
          </div>
        )}

        {/* «عم صابر» Smart Assistant Top Banner with 1-Click Quick Fix */}
        {state.amSaberBanner && (
          <div className="pointer-events-auto rounded-2xl bg-slate-950/95 border border-amber-400/70 px-3 py-2 shadow-2xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xl shrink-0">👳‍♂️</span>
              <div className="min-w-0">
                <div className="text-[10px] font-black text-amber-400">عم صابر (مساعدك الذكي)</div>
                <div className="text-[11px] font-semibold text-white leading-snug">
                  {state.amSaberBanner.text}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {state.amSaberBanner.actionLabel && (
                <button
                  onClick={handleAmSaberAction}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black whitespace-nowrap"
                >
                  {state.amSaberBanner.actionLabel}
                </button>
              )}
              <button
                onClick={engine.dismissAmSaber}
                className="text-slate-400 hover:text-white px-1 text-sm"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== FLOATING TOAST ===== */}
      {state.toastMessage && (
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50 bg-slate-950/95 border border-amber-400/60 text-amber-200 px-4 py-2 rounded-full text-xs font-extrabold shadow-2xl whitespace-nowrap max-w-[92vw] truncate">
          {state.toastMessage}
        </div>
      )}

      {/* ===== «⚡ شد حيلك!» BOOST BUTTON ===== */}
      <div className="fixed bottom-16 right-3 z-20">
        <button
          onClick={engine.activateBoost}
          disabled={state.boostActiveSec > 0 || state.boostCooldownSec > 0}
          className={`px-3.5 py-2 rounded-2xl font-black text-xs shadow-xl border transition active:scale-95 ${
            state.boostActiveSec > 0
              ? 'bg-emerald-500 text-slate-950 border-emerald-300 animate-pulse'
              : state.boostCooldownSec > 0
              ? 'bg-slate-900/90 text-slate-400 border-slate-700'
              : 'bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 border-amber-300 pulse-glow'
          }`}
        >
          {state.boostActiveSec > 0
            ? `⚡ شغال! (${state.boostActiveSec}ث)`
            : state.boostCooldownSec > 0
            ? `⚡ تهدئة (${state.boostCooldownSec}ث)`
            : '⚡ شد حيلك!'}
        </button>
      </div>

      {/* ===== 6 BOTTOM NAVIGATION TABS ===== */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 px-1.5 py-1.5 safe-bottom">
        <div className="max-w-2xl mx-auto grid grid-cols-6 gap-1">
          {[
            { id: 'upgrades' as const, icon: '⬆️', label: 'التطويرات' },
            { id: 'branches' as const, icon: '🏪', label: 'المحلات' },
            { id: 'staff' as const, icon: '👨‍🍳', label: 'الاستاف' },
            { id: 'inventory' as const, icon: '📦', label: 'المخزن' },
            { id: 'whatsapp' as const, icon: '📱', label: 'موبايلك', badge: unreadWa },
            { id: 'finance' as const, icon: '💰', label: 'الماليات' },
          ].map((tab) => {
            const active = activeModal === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveModal(active ? null : tab.id)}
                className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition ${
                  active
                    ? 'bg-amber-500/20 border border-amber-400/60 text-amber-300'
                    : 'bg-slate-900/70 border border-transparent text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                <span className="text-[10px] font-bold mt-0.5 truncate">{tab.label}</span>
                {tab.badge ? (
                  <span className="absolute -top-1 -left-0.5 bg-red-500 text-white text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
