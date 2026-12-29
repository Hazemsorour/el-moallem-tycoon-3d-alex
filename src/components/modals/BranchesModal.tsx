import React, { useState } from 'react';
import { PROPERTIES } from '../../data/gameData';
import type { GameEngineApi } from '../../engine/useGameEngine';
import type { PropertyListing } from '../../types/game';
import { ModalShell, SafeBuyButton } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
}

const SIGN_COLORS = [
  { name: 'عنبر إسكندراني', hex: '#b45309' },
  { name: 'أخضر ملكي', hex: '#065f46' },
  { name: 'أزرق بحري', hex: '#1e3a8a' },
  { name: 'أحمر ناري', hex: '#991b1b' },
  { name: 'بنفسجي كافيه', hex: '#581c87' },
];

export const BranchesModal: React.FC<Props> = ({ engine, onClose }) => {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const { state, activeBranch } = engine;

  // Interactive AI Landlord Negotiation State
  const [negotiatingProp, setNegotiatingProp] = useState<PropertyListing | null>(null);
  const [negRent, setNegRent] = useState(0);
  const [negDepositMonths, setNegDepositMonths] = useState(2);
  const [negRound, setNegRound] = useState(0);
  const [negChat, setNegChat] = useState<{ from: 'landlord' | 'you'; text: string }[]>([]);

  const startNegotiation = (prop: PropertyListing) => {
    setNegotiatingProp(prop);
    setNegRent(prop.monthlyRent);
    setNegDepositMonths(prop.depositMonths);
    setNegRound(0);
    setNegChat([
      {
        from: 'landlord',
        text: `أهلاً يا معلم! أنا ${prop.landlordName} (${prop.landlordStyle}). محل ${prop.name} إيجاره ${prop.monthlyRent.toLocaleString()} ج شهرياً + ${prop.depositMonths} شهور تأمين، أو تمليك بـ ${prop.freeholdPrice.toLocaleString()} ج.`,
      },
    ]);
  };

  const haggleAction = (type: 'lower_rent' | 'lower_deposit' | 'sweet_talk') => {
    if (!negotiatingProp || negRound >= 3) return;
    const p = negotiatingProp.landlordPersonality;
    let nextRent = negRent;
    let nextDep = negDepositMonths;
    let reply = '';
    let userMsg = '';

    if (type === 'lower_rent') {
      userMsg = 'يا حاج الإيجار شديد شوية، نزّلنا فيه عشان نبدأ على خير!';
      const drop = p === 'friendly' || p === 'haggler' ? 0.1 : p === 'strict_cash' ? 0.03 : 0.06;
      nextRent = Math.round((negRent * (1 - drop)) / 100) * 100;
      reply =
        drop >= 0.08
          ? `عشان خاطرك يا معلم نزّلته لـ ${nextRent.toLocaleString()} ج! مش خسارة فيك.`
          : `آخر كلام عشانك ${nextRent.toLocaleString()} ج، المنطقة دي ذهب!`;
    } else if (type === 'lower_deposit') {
      userMsg = 'ممكن نخفف شهور التأمين والمقدم شوية عشان التجهيز؟';
      if (negDepositMonths > 1 && (p === 'deposit_flex' || p === 'wise_kind' || p === 'friendly' || p === 'formal_grace')) {
        nextDep = Math.max(1, negDepositMonths - 1);
        reply = `ماشي يا بطل، نخلي التأمين ${nextDep} شهر بس وتسهيل ليك في الافتتاح!`;
      } else {
        reply = 'التأمين ده ضمان يا معلم بس ممكن أنزلك 500 ج في الإيجار بدلها.';
        nextRent = Math.max(5000, negRent - 500);
      }
    } else {
      userMsg = 'إحنا ناس بتوع شغل وهنعمّر الشارع وهندفع في الميعاد بالثانية!';
      nextRent = Math.round((negRent * 0.94) / 100) * 100;
      reply = `كلامك يطمن يا معلم! اتفقنا على ${nextRent.toLocaleString()} ج شهرياً.`;
    }

    setNegRent(nextRent);
    setNegDepositMonths(nextDep);
    setNegRound((r) => r + 1);
    setNegChat((prev) => [
      ...prev,
      { from: 'you', text: userMsg },
      { from: 'landlord', text: reply },
    ]);
  };

  return (
    <ModalShell title="المحلات والفروع والإمبراطورية" icon="🏪" onClose={onClose}>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: 1 as const, label: '🗺️ عقارات مصر (8)' },
          { id: 2 as const, label: '🏗️ توسيع فرعك' },
          { id: 3 as const, label: '🌍 الفرنشايز' },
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

      {/* TAB 1: 8 Real Locations + Interactive Negotiation */}
      {tab === 1 && !negotiatingProp && (
        <div className="space-y-2.5">
          {PROPERTIES.map((prop) => {
            const alreadyOwned = state.branches.some((b) => b.propertyId === prop.id && b.stage > 0);
            return (
              <div
                key={prop.id}
                className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-black text-sm text-amber-300">📍 {prop.name}</div>
                    <div className="text-[11px] text-slate-300">{prop.sizeType}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      المالك: <strong className="text-white">{prop.landlordName}</strong> ({prop.landlordStyle})
                    </div>
                  </div>
                  <div className="text-left text-[11px]">
                    <div className="font-bold text-emerald-400">إيجار: {prop.monthlyRent.toLocaleString()} ج</div>
                    <div className="font-bold text-sky-300">تمليك: {prop.freeholdPrice.toLocaleString()} ج</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] bg-slate-900 text-amber-200 px-2 py-0.5 rounded-full">
                    🔥 كثافة زباين ×{prop.trafficBonus}
                  </span>
                  {alreadyOwned ? (
                    <span className="text-xs font-black text-emerald-400">✅ عندك فرع هنا</span>
                  ) : (
                    <button
                      onClick={() => startNegotiation(prop)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black"
                    >
                      🤝 انزل فاصل وتعاقد
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AI Negotiation View */}
      {tab === 1 && negotiatingProp && (
        <div className="rounded-2xl bg-slate-950/90 border border-amber-500/50 p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <div className="font-black text-sm text-amber-300">
                🤝 تفاوض مع {negotiatingProp.landlordName}
              </div>
              <div className="text-[11px] text-slate-400">
                {negotiatingProp.name} • {negotiatingProp.sizeType}
              </div>
            </div>
            <button
              onClick={() => setNegotiatingProp(null)}
              className="text-xs bg-slate-800 px-2.5 py-1 rounded-lg text-slate-300"
            >
              رجوع للقائمة
            </button>
          </div>

          <div className="space-y-2 max-h-44 overflow-y-auto p-1">
            {negChat.map((c, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-2xl text-xs max-w-[88%] ${
                  c.from === 'landlord'
                    ? 'bg-slate-800 text-slate-100 ml-auto'
                    : 'bg-amber-500/20 border border-amber-500/40 text-amber-100 mr-auto'
                }`}
              >
                {c.text}
              </div>
            ))}
          </div>

          {/* Negotiation Buttons */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              disabled={negRound >= 3}
              onClick={() => haggleAction('lower_rent')}
              className="py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold disabled:opacity-40"
            >
              💬 فاصل في الإيجار
            </button>
            <button
              disabled={negRound >= 3}
              onClick={() => haggleAction('lower_deposit')}
              className="py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold disabled:opacity-40"
            >
              📉 خفّض التأمين
            </button>
            <button
              disabled={negRound >= 3}
              onClick={() => haggleAction('sweet_talk')}
              className="py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold disabled:opacity-40"
            >
              🤝 كلام جدعنة
            </button>
          </div>

          {/* Final Deal Summary */}
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div>
                الإيجار المتفق عليه: <strong className="text-emerald-400">{negRent.toLocaleString()} ج/شهر</strong>
              </div>
              <div className="text-[11px] text-slate-400">
                المقدم + التأمين ({negDepositMonths + 1} شهور):{' '}
                <strong className="text-amber-300">
                  {(negRent * (negDepositMonths + 1)).toLocaleString()} ج
                </strong>
              </div>
            </div>
            <div className="flex gap-2">
              <SafeBuyButton
                cost={negRent * (negDepositMonths + 1)}
                label={`توقيع الإيجار (${(negRent * (negDepositMonths + 1)).toLocaleString()} ج)`}
                onConfirm={() => {
                  engine.acquireProperty(
                    negotiatingProp.id,
                    'rent',
                    negRent,
                    negRent * (negDepositMonths + 1)
                  );
                  setNegotiatingProp(null);
                  onClose();
                }}
              />
              <SafeBuyButton
                cost={negotiatingProp.freeholdPrice}
                label={`تمليك (${(negotiatingProp.freeholdPrice / 1000).toFixed(0)}K ج)`}
                onConfirm={() => {
                  engine.acquireProperty(
                    negotiatingProp.id,
                    'buy',
                    0,
                    negotiatingProp.freeholdPrice
                  );
                  setNegotiatingProp(null);
                  onClose();
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Expand & Customize Current Branch */}
      {tab === 2 && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🏗️ تأجير المحل المجاور وتوسعة الصالة</div>
              <div className="text-[10px] text-slate-400">يوسّع مبنى الفرع في الـ 3D ويزيد استيعاب الزباين</div>
            </div>
            {activeBranch.expandedNeighbor ? (
              <span className="text-xs font-black text-emerald-400">✅ موسّع</span>
            ) : (
              <SafeBuyButton
                cost={28000}
                label="28,000 ج"
                disabled={activeBranch.stage === 0}
                onConfirm={() => engine.expandCurrentBranch('neighbor')}
              />
            )}
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🏢 فتح الدور الثاني</div>
              <div className="text-[10px] text-slate-400">يبني دور تاني 3D مع زرار 🏢2 للتنقل بين الدورين</div>
            </div>
            {activeBranch.hasSecondFloor ? (
              <span className="text-xs font-black text-emerald-400">✅ دورين</span>
            ) : (
              <SafeBuyButton
                cost={42000}
                label="42,000 ج"
                disabled={activeBranch.stage === 0}
                onConfirm={() => engine.expandCurrentBranch('second_floor')}
              />
            )}
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">📜 شراء المحل تمليك (إلغاء الإيجار للأبد!)</div>
              <div className="text-[10px] text-slate-400">
                الإيجار الحالي: {activeBranch.monthlyRent.toLocaleString()} ج/شهر
              </div>
            </div>
            {activeBranch.ownedFreehold ? (
              <span className="text-xs font-black text-emerald-400">✅ تمليك</span>
            ) : (
              <SafeBuyButton
                cost={activeBranch.freeholdPrice}
                label={`${activeBranch.freeholdPrice.toLocaleString()} ج`}
                disabled={activeBranch.stage === 0}
                onConfirm={() => engine.expandCurrentBranch('buy_freehold')}
              />
            )}
          </div>

          {/* Signboard Color & Decor */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2">
            <div className="font-extrabold text-xs text-amber-300">🎨 تغيير لون اليافطة المضيئة 3D</div>
            <div className="flex flex-wrap gap-2">
              {SIGN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => engine.updateSignColor(c.hex)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold ${
                    activeBranch.signColor === c.hex
                      ? 'border-amber-400 bg-slate-950 text-white'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Empire & Franchise */}
      {tab === 3 && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🏭 إنشاء المطبخ المركزي وعربية التوزيع</div>
              <div className="text-[10px] text-slate-400">يخفض تكلفة الخامات ويدعم كل فروعك في مصر</div>
            </div>
            {state.hasCentralKitchen ? (
              <span className="text-xs font-black text-emerald-400">✅ شغّال</span>
            ) : (
              <SafeBuyButton
                cost={65000}
                label="65,000 ج"
                onConfirm={() => engine.buyEmpireFeature('central_kitchen')}
              />
            )}
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🧑‍💼 تعيين مدير منطقة للفروع</div>
              <div className="text-[10px] text-slate-400">يرفع الدخل السلبي للفروع الأخرى بنسبة +25%</div>
            </div>
            {state.hasAreaManager ? (
              <span className="text-xs font-black text-emerald-400">✅ معيّن</span>
            ) : (
              <SafeBuyButton
                cost={35000}
                label="35,000 ج"
                onConfirm={() => engine.buyEmpireFeature('area_manager')}
              />
            )}
          </div>

          <div className="rounded-2xl bg-gradient-to-l from-amber-500/20 to-slate-800 border border-amber-500/50 p-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="font-black text-sm text-amber-300">
                🌍 بيع حقوق الفرنشايز لبراند «{state.brandName}»
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                عائد يومي ثابت <strong className="text-emerald-400">+2,500 ج</strong> لكل فرنشايز + 20,000 ج مقدم تعاقد (يتطلب سمعة 4.3+).
              </div>
              <div className="text-[11px] font-bold text-amber-200 mt-1">
                عدد الفرنشايز المباعة حالياً: {state.franchisesSold} (+{(state.franchisesSold * 2500).toLocaleString()} ج/يوم)
              </div>
            </div>
            <button
              onClick={() => engine.buyEmpireFeature('sell_franchise')}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shrink-0"
            >
              بيع فرنشايز 🤝
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
