import React, { useState } from 'react';
import type { GameEngineApi } from '../engine/useGameEngine';

interface WelcomeScreenProps {
  engine: GameEngineApi;
  onStartNew: (brandName: string) => void;
  onContinue: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  engine,
  onStartNew,
  onContinue,
}) => {
  const { state, hasSavedGame } = engine;
  const [brandName, setBrandName] = useState('أكيلة وقهوة المعلم');
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-amber-950/85 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl border border-amber-500/40 bg-slate-900/95 backdrop-blur-xl shadow-2xl p-6 space-y-5">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 px-3 py-0.5 text-xs font-bold text-amber-300">
            🌊 إسكندرية 3D • رحلة الكفاح من الصفر
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-amber-500">
            المعلّم تايكون 3D — إسكندرية
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            ابدأ من <strong className="text-amber-300">عربية الفول لوحدك</strong> برأس مال 1,500 ج.م على الرصيف، وكبّر شغلك خطوة بخطوة حتى تبني إمبراطورية مطاعم وكافيهات في إسكندرية والقاهرة والساحل!
          </p>
        </div>

        {!showSettings ? (
          <>
            {/* Brand / Signboard Name */}
            <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3.5 space-y-1.5">
              <label className="block text-xs font-bold text-amber-300">
                ✨ اسم البراند / اليافطة المضيئة 3D:
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                maxLength={32}
                placeholder="أكيلة وقهوة المعلم"
                className="w-full rounded-xl bg-slate-950 border border-amber-500/40 px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {/* 3 Main Menu Buttons: لعبة جديدة - استكمال اللعبة السابقة - الإعدادات */}
            <div className="space-y-2.5">
              <button
                onClick={() => onStartNew(brandName)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-l from-amber-500 via-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black text-base shadow-xl transition active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>🛒</span>
                <span>لعبة جديدة</span>
              </button>

              <button
                onClick={onContinue}
                disabled={!hasSavedGame}
                className={`w-full py-3.5 px-4 rounded-2xl font-black text-base border transition flex items-center justify-center gap-2 ${
                  hasSavedGame
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/60 text-emerald-200 active:scale-[0.98]'
                    : 'bg-slate-800/60 border-slate-700/70 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>▶️</span>
                <span>استكمال اللعبة السابقة</span>
                {!hasSavedGame && <span className="text-[11px] font-semibold">(لا يوجد حفظ بعد)</span>}
              </button>

              <button
                onClick={() => setShowSettings(true)}
                className="w-full py-3 px-4 rounded-2xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-600 text-slate-100 font-extrabold text-sm transition active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>⚙️</span>
                <span>الإعدادات</span>
              </button>
            </div>
          </>
        ) : (
          /* Settings Panel */
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-base font-black text-amber-300">⚙️ إعدادات اللعبة</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="px-3 py-1 rounded-xl bg-slate-800 text-xs font-bold text-slate-200"
              >
                رجوع ↩️
              </button>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => engine.toggleAudio('audioVoice')}
                className="w-full flex items-center justify-between rounded-2xl bg-slate-800/80 border border-slate-700 px-4 py-3 text-xs font-bold"
              >
                <span>🎙️ صوت المساعد الذكي «عم صابر»</span>
                <span className={state.audioVoice ? 'text-emerald-400 font-black' : 'text-rose-400'}>
                  {state.audioVoice ? 'مفعّل ✅' : 'مقفول 🔇'}
                </span>
              </button>

              <button
                onClick={() => engine.toggleAudio('audioSfx')}
                className="w-full flex items-center justify-between rounded-2xl bg-slate-800/80 border border-slate-700 px-4 py-3 text-xs font-bold"
              >
                <span>🔊 المؤثرات الصوتية (الكاشير والجريل والواتساب)</span>
                <span className={state.audioSfx ? 'text-emerald-400 font-black' : 'text-rose-400'}>
                  {state.audioSfx ? 'مفعّل ✅' : 'مقفول 🔇'}
                </span>
              </button>

              <button
                onClick={() => engine.toggleAudio('audioAmbience')}
                className="w-full flex items-center justify-between rounded-2xl bg-slate-800/80 border border-slate-700 px-4 py-3 text-xs font-bold"
              >
                <span>📻 أجواء الشارع الإسكندراني (كلاكس التاكسي)</span>
                <span className={state.audioAmbience ? 'text-emerald-400 font-black' : 'text-rose-400'}>
                  {state.audioAmbience ? 'مفعّل ✅' : 'مقفول 🔇'}
                </span>
              </button>

              {hasSavedGame && (
                <button
                  onClick={() => {
                    engine.resetSavedGame();
                  }}
                  className="w-full py-2.5 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-black"
                >
                  🗑️ مسح بيانات اللعبة المحفوظة
                </button>
              )}
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="w-full py-3 rounded-2xl bg-amber-500 text-slate-950 font-black text-sm"
            >
              حفظ والعودة للقائمة الرئيسية
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
