import React, { useState } from 'react';
import { MANAGERS } from '../../data/gameData';
import type { GameEngineApi } from '../../engine/useGameEngine';
import { ModalShell } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
  forceClosingTab?: boolean;
}

export const FinanceModal: React.FC<Props> = ({ engine, onClose, forceClosingTab }) => {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const { state, activeBranch } = engine;
  const ledger = state.todayLedger;

  const staffWages = activeBranch.staff
    .filter((s) => !s.onLeave)
    .reduce((sum, s) => sum + s.dailyWage, 0);
  const managerWage = activeBranch.managerId ? MANAGERS[activeBranch.managerId].dailyWage : 0;
  const totalSales = ledger.cashSales + ledger.visaSales + ledger.instapaySales;
  const totalRev = totalSales + ledger.tips;
  const netProfit = totalRev - ledger.stockExpenses - staffWages - managerWage - ledger.fines;
  const canDetectTheft = activeBranch.equipment.cameras || activeBranch.hasAccountant;

  const bestSellers = [...state.menu]
    .filter((m) => m.unlocked)
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 5);

  const maxHist = Math.max(1000, ...state.dayHistory.map((d) => Math.abs(d.netProfit)));

  return (
    <ModalShell
      title={forceClosingTab ? `🧾 تقفيل اليوم ${state.day} وتسليم العهدة` : 'الماليات والتقفيل والتقارير'}
      icon="💰"
      onClose={onClose}
    >
      {!forceClosingTab && (
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 1 as const, label: '🧾 تقفيل العهدة' },
            { id: 2 as const, label: '🤝 الجمعية والقروض' },
            { id: 3 as const, label: '📊 التقارير والإنجازات' },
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
      )}

      {/* TAB 1: Daily Closing & Handover */}
      {(tab === 1 || forceClosingTab) && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-3.5 space-y-2 text-xs">
            <div className="font-black text-amber-300 border-b border-slate-800 pb-1.5">
              📋 جرد يوم {state.day}/30 — الشهر {state.month} ({ledger.ordersServed} طلب)
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">💵 مبيعات الكاش:</span>
              <span className="font-bold text-emerald-400">+{ledger.cashSales.toLocaleString()} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">💳 مبيعات الفيزا:</span>
              <span className="font-bold text-sky-300">+{ledger.visaSales.toLocaleString()} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">📲 مبيعات إنستاباي:</span>
              <span className="font-bold text-fuchsia-300">+{ledger.instapaySales.toLocaleString()} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">🪙 البقشيش:</span>
              <span className="font-bold text-amber-300">+{ledger.tips.toLocaleString()} ج</span>
            </div>
            <div className="border-t border-slate-800 my-1" />
            <div className="flex justify-between">
              <span className="text-slate-300">📦 مصروفات البضاعة والغاز:</span>
              <span className="font-bold text-rose-400">-{ledger.stockExpenses.toLocaleString()} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">👨‍🍳 يوميات الاستاف والمدير:</span>
              <span className="font-bold text-rose-400">-{(staffWages + managerWage).toLocaleString()} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">🚨 الغرامات ومواقف الشارع:</span>
              <span className="font-bold text-rose-400">-{ledger.fines.toLocaleString()} ج</span>
            </div>

            {/* Theft / Drawer Shortage Detection */}
            {ledger.drawerShortage > 0 && canDetectTheft && (
              <div className="rounded-xl bg-red-950/70 border border-red-500/60 p-2 text-red-200 font-bold">
                📹 تنبيه الكاميرات/المحاسب: تم اكتشاف عجز وسرقة في الدرج بقيمة{' '}
                {ledger.drawerShortage.toLocaleString()} ج! (راجع مدير الفرع!)
              </div>
            )}

            <div className="border-t border-slate-700 pt-2 flex justify-between text-sm font-black">
              <span>صافي ربح اليوم:</span>
              <span className={netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {netProfit >= 0 ? '+' : ''}
                {netProfit.toLocaleString()} ج.م
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-800/60 rounded-xl p-2.5">
            📅 كل 30 يوماً يتم خصم الإيجارات الشهرية والفواتير الثابتة وتحديث الموسم، وكل سنة تطبق الزيادة السنوية والتضخم ({Math.round((state.inflationRate - 1) * 100)}%).
          </div>

          <button
            onClick={() => {
              engine.closeDayAndAdvance();
              onClose();
            }}
            className="w-full py-3 rounded-2xl bg-gradient-to-l from-amber-500 to-emerald-500 text-slate-950 font-black text-sm shadow-xl"
          >
            ✅ استلام العهدة والانتقال لليوم التالي (ي{state.day === 30 ? 1 : state.day + 1})
          </button>
        </div>
      )}

      {/* TAB 2: Gam3eya, Home Expense, Bank Loan, Partner, Shukuk, Ramadan */}
      {tab === 2 && !forceClosingTab && (
        <div className="space-y-2.5">
          {/* الجمعية مع تجار الشارع */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-amber-300">🤝 الجمعية مع تجار الشارع</div>
              <div className="text-[10px] text-slate-300">
                قسط أسبوعي 3,500 ج وتقبض 28,000 ج كاملة في دورك (الأسبوع 5) لفتح فرع جديد!
              </div>
              {state.gam3eyaJoined && (
                <div className="text-[10px] text-emerald-400 font-bold mt-0.5">
                  أنت حالياً في الأسبوع {state.gam3eyaWeek}/8
                </div>
              )}
            </div>
            <button
              disabled={state.gam3eyaJoined}
              onClick={() => engine.financeExtraAction('join_gam3eya')}
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-black disabled:opacity-40 shrink-0"
            >
              {state.gam3eyaJoined ? 'مشترك ✅' : 'اشترك'}
            </button>
          </div>

          {/* مصروف البيت الأسبوعي */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between text-xs">
            <div>
              <div className="font-extrabold text-white">🏠 مصروف البيت الأسبوعي</div>
              <div className="text-[10px] text-slate-400">يُخصم تلقائياً كل 7 أيام</div>
            </div>
            <span className="font-black text-rose-300">{state.homeWeeklyExpense.toLocaleString()} ج/أسبوع</span>
          </div>

          {/* قرض البنك */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-sky-300">🏦 قرض البنك التجاري</div>
              <div className="text-[10px] text-slate-300">
                {state.bankLoanRemaining > 0
                  ? `متبقي عليك: ${state.bankLoanRemaining.toLocaleString()} ج (قسط يومي ${state.bankLoanDailyInstallment} ج)`
                  : 'استلم 50,000 ج سيولة فورية بأقساط يومية ميسّرة'}
              </div>
            </div>
            <button
              disabled={state.bankLoanRemaining > 0}
              onClick={() => engine.financeExtraAction('take_loan')}
              className="px-3 py-1.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-black disabled:opacity-40 shrink-0"
            >
              {state.bankLoanRemaining > 0 ? 'قائم' : 'اقترض 50K'}
            </button>
          </div>

          {/* دخول شريك بنسبة */}
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-indigo-300">💼 دخول شريك مموّل بنسبة</div>
              <div className="text-[10px] text-slate-300">
                {state.partnerSharePercent > 0
                  ? `شريكك يمتلك ${state.partnerSharePercent}% من صافي الربح اليومي`
                  : 'يدفعلك 80,000 ج كاش فوراً مقابل 20% من صافي الأرباح'}
              </div>
            </div>
            <button
              disabled={state.partnerSharePercent > 0}
              onClick={() => engine.financeExtraAction('add_partner')}
              className="px-3 py-1.5 rounded-xl bg-indigo-500 text-white text-xs font-black disabled:opacity-40 shrink-0"
            >
              {state.partnerSharePercent > 0 ? 'شريك 20%' : 'دخول شريك'}
            </button>
          </div>

          {/* دفتر الشُكُك (عم أشرف) */}
          <div className="rounded-2xl bg-slate-800/80 border border-amber-500/40 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-amber-200">📒 دفتر الشُكُك (عم أشرف والزباين الدائمين)</div>
              <div className="text-[11px] font-black text-emerald-400">
                الرصيد المستحق: {state.shukukTab.toLocaleString()} ج.م
              </div>
            </div>
            <button
              disabled={state.shukukTab === 0}
              onClick={() => engine.financeExtraAction('collect_shukuk')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black disabled:opacity-40"
            >
              تحصيل 💵
            </button>
          </div>

          {/* سداد الحاج بركات */}
          {state.creditDebtBarakat > 0 && (
            <div className="rounded-2xl bg-amber-950/40 border border-amber-500/40 p-3 flex items-center justify-between gap-2">
              <div>
                <div className="font-extrabold text-xs text-amber-300">📦 حساب الآجل — الحاج بركات</div>
                <div className="text-[11px] text-white">المبلغ المستحق: {state.creditDebtBarakat.toLocaleString()} ج</div>
              </div>
              <button
                onClick={() => engine.financeExtraAction('pay_barakat')}
                className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-black"
              >
                سداد الآن
              </button>
            </div>
          )}

          {/* تبرعات مائدة رمضان */}
          <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/40 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-emerald-300">🌙 تبرعات مائدة رمضان</div>
              <div className="text-[10px] text-slate-300">
                تبرع بـ 1,500 ج لإطعام الصائمين وارفع سمعة المحل +0.25 ⭐ (تبرعت {state.ramadanDonationsCount} مرة)
              </div>
            </div>
            <button
              onClick={() => engine.financeExtraAction('donate_ramadan')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black shrink-0"
            >
              تبرّع (1,500 ج)
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Profit Chart, Best Sellers, Interactive Reviews, 5 Achievements */}
      {tab === 3 && !forceClosingTab && (
        <div className="space-y-4">
          {/* Profit Bar Chart */}
          <section className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
            <div className="text-xs font-black text-amber-300">📈 رسم بياني لصافي أرباح آخر الأيام</div>
            <div className="flex items-end gap-2 h-24 pt-2">
              {state.dayHistory.map((d, i) => {
                const hPct = Math.max(12, Math.round((Math.abs(d.netProfit) / maxHist) * 100));
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="text-[9px] font-bold text-slate-400">
                      {d.netProfit >= 1000 ? `${(d.netProfit / 1000).toFixed(1)}K` : d.netProfit}
                    </div>
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        d.netProfit >= 0 ? 'bg-emerald-500' : 'bg-red-500'
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                    <div className="text-[9px] text-slate-400">ي{d.day}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Best Sellers */}
          <section className="rounded-2xl bg-slate-800/70 border border-slate-700 p-3 space-y-1.5">
            <div className="text-xs font-black text-sky-300">🏆 أكثر الأصناف مبيعاً</div>
            {bestSellers.map((m) => (
              <div key={m.id} className="flex justify-between text-xs">
                <span>
                  {m.icon} {m.name}
                </span>
                <span className="font-bold text-amber-300">{m.soldCount} طلب</span>
              </div>
            ))}
          </section>

          {/* Interactive Reviews & Complaints */}
          <section className="space-y-2">
            <div className="text-xs font-black text-amber-300">⭐ تقييمات وشكاوى صفحة المحل</div>
            {state.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-white">{rev.customerName}</span>
                  <span className="text-amber-400">{'⭐'.repeat(rev.rating)}</span>
                </div>
                <p className="text-[11px] text-slate-300">{rev.comment}</p>
                {rev.reply && (
                  <div className="text-[10px] text-emerald-300 bg-emerald-950/50 rounded-lg px-2 py-1">
                    ردك: {rev.reply}
                  </div>
                )}
                {!rev.handled && (
                  <div className="flex gap-2 pt-1">
                    {rev.rating <= 3 ? (
                      <button
                        onClick={() => engine.handleReview(rev.id, 'coupon')}
                        className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 text-[11px] font-black"
                      >
                        🤝 اعتذر وابعت كوبون -150 ج (تحويل لـ 5 نجوم!)
                      </button>
                    ) : (
                      <button
                        onClick={() => engine.handleReview(rev.id, 'thanks')}
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold"
                      >
                        ❤️ شكر وتقدير
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* 5 Major Achievements */}
          <section className="space-y-2">
            <div className="text-xs font-black text-amber-400">🏅 الإنجازات الرئيسية (مكافآت حتى 15,000 ج.م)</div>
            {state.achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-extrabold text-xs text-white">
                    {ach.claimed ? '✅' : ach.unlocked ? '🏆' : '🔒'} {ach.title}
                  </div>
                  <div className="text-[10px] text-slate-400">{ach.description}</div>
                </div>
                {ach.claimed ? (
                  <span className="text-[11px] font-black text-emerald-400">تم الاستلام</span>
                ) : ach.unlocked ? (
                  <button
                    onClick={() => engine.claimAchievement(ach.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black animate-bounce"
                  >
                    استلم +{ach.rewardCash.toLocaleString()} ج
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-amber-300">
                    +{ach.rewardCash.toLocaleString()} ج
                  </span>
                )}
              </div>
            ))}
          </section>
        </div>
      )}
    </ModalShell>
  );
};
