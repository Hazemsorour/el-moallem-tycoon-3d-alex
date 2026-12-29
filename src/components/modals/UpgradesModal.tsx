import React, { useState } from 'react';
import {
  EQUIPMENT_CATALOG,
  MARKETING_CAMPAIGNS,
  MULTI_UPGRADES,
  SHOP_VISUAL_TIERS,
  STAFF_ROLES,
} from '../../data/gameData';
import type { GameEngineApi } from '../../engine/useGameEngine';
import { ModalShell, SafeBuyButton } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
}

export const UpgradesModal: React.FC<Props> = ({ engine, onClose }) => {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const { state, activeBranch } = engine;

  return (
    <ModalShell title="التطويرات والأجهزة والمهارات" icon="⬆️" onClose={onClose}>
      {/* Top Level/XP Bar + Budget Guard */}
      <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-black text-indigo-300">
            🏅 المستوى {state.level} ({state.xp}/{state.xpToNext} XP)
          </span>
          <span className="text-[11px] text-slate-400">
            تأكيد بضغطتين على أي شراء من 4,000 ج.م فأكثر
          </span>
        </div>
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-amber-400 to-indigo-500 transition-all"
            style={{ width: `${Math.min(100, (state.xp / state.xpToNext) * 100)}%` }}
          />
        </div>

        {/* Budget Guard Red Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-bold text-rose-300">🛡️ حارس الميزانية (الخط الأحمر):</span>
          <div className="flex gap-1">
            {([0, 5000, 15000, 30000] as const).map((lim) => (
              <button
                key={lim}
                onClick={() => engine.setBudgetGuard(lim)}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border ${
                  state.budgetGuardLimit === lim
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {lim === 0 ? 'بدون حد' : `${lim / 1000}K ج`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: 1 as const, label: '🚀 تطويرات وأرباح' },
          { id: 2 as const, label: '🔧 الأجهزة (10)' },
          { id: 3 as const, label: '🎓 المهارات والأسعار' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-2 rounded-xl text-xs font-extrabold border transition ${
              tab === t.id
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Quick Upgrades, Ful Cart Journey, Visual Tiers, Marketing, 7 Multi-Upgrades */}
      {tab === 1 && (
        <div className="space-y-4">
          {/* رحلة الكفاح (Stage 0 Ful Cart + First Shop Expansion) */}
          {(activeBranch.stage === 0 || !activeBranch.hasExpandedDining) && (
            <section className="space-y-2">
              <h3 className="text-xs font-black text-amber-400">🛒 رحلة الكفاح (من العربية للمحل)</h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {activeBranch.stage === 0 && !activeBranch.hasBelya && (
                  <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-xs">👦 هات صبي يساعدك «بلية الصبي»</div>
                      <div className="text-[10px] text-slate-400">Lv.1 • يسرّع خدمة الزباين معاك</div>
                    </div>
                    <SafeBuyButton
                      cost={1200}
                      label="1,200 ج"
                      onConfirm={() => engine.buyFulCartStep('belya')}
                    />
                  </div>
                )}

                {activeBranch.stage === 0 && !activeBranch.hasFriesCart && (
                  <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-xs">🍟 ضيف عربية بطاطس محمرة 3D</div>
                      <div className="text-[10px] text-slate-400">Lv.1 • تظهر فوراً جنب العربية</div>
                    </div>
                    <SafeBuyButton
                      cost={2200}
                      label="2,200 ج"
                      onConfirm={() => engine.buyFulCartStep('fries')}
                    />
                  </div>
                )}

                {activeBranch.stage === 0 && !activeBranch.hasFalafelCart && (
                  <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-xs">🧆 ضيف عربية قلاية فلافل 3D</div>
                      <div className="text-[10px] text-slate-400">Lv.2 • طشة طعمية إسكندراني</div>
                    </div>
                    <SafeBuyButton
                      cost={3800}
                      label="3,800 ج"
                      disabled={state.level < 2}
                      onConfirm={() => engine.buyFulCartStep('falafel')}
                    />
                  </div>
                )}

                {activeBranch.stage === 0 && !activeBranch.hasTeaStand && (
                  <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-xs">🫖 ضيف نصبة شاي وقهوة بلدي 3D</div>
                      <div className="text-[10px] text-slate-400">Lv.2 • شاي كشري وقهوة عالرمال</div>
                    </div>
                    <SafeBuyButton
                      cost={5000}
                      label="5,000 ج"
                      disabled={state.level < 2}
                      onConfirm={() => engine.buyFulCartStep('tea')}
                    />
                  </div>
                )}

                {activeBranch.stage === 0 && (
                  <div className="sm:col-span-2 rounded-2xl bg-gradient-to-l from-amber-500/20 to-slate-800 border border-amber-500/50 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-black text-xs text-amber-300">
                        🏪 استأجر أول محل صغير جنب العربية (ينقلك للمحل الـ 3D)
                      </div>
                      <div className="text-[10px] text-slate-300">Lv.3 • واجهة زجاجية + صالة + مطبخ + يافطة مضيئة</div>
                    </div>
                    <SafeBuyButton
                      cost={12000}
                      label="12,000 ج"
                      disabled={state.level < 3}
                      onConfirm={() => engine.buyFulCartStep('first_shop')}
                    />
                  </div>
                )}

                {activeBranch.stage >= 1 && !activeBranch.hasExpandedDining && (
                  <div className="sm:col-span-2 rounded-2xl bg-gradient-to-l from-emerald-500/20 to-slate-800 border border-emerald-500/50 p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-black text-xs text-emerald-300">
                        🍽️ توسعة المحل وفتح صالة أكل كبيرة
                      </div>
                      <div className="text-[10px] text-slate-300">Lv.4 • يوسّع الصالة الـ 3D ويزوّد استيعاب الزباين</div>
                    </div>
                    <SafeBuyButton
                      cost={25000}
                      label="25,000 ج"
                      disabled={state.level < 4}
                      onConfirm={() => engine.buyFulCartStep('expand_dining')}
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ترقية شكل المحل 3D (4 مستويات مرئية) */}
          <section className="space-y-2">
            <h3 className="text-xs font-black text-amber-400">✨ ترقية شكل المحل 3D (4 مستويات مرئية)</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {SHOP_VISUAL_TIERS.filter((t) => t.stage > 0).map((tier) => {
                const owned = activeBranch.stage >= tier.stage;
                const locked = state.level < tier.minLevel;
                return (
                  <div
                    key={tier.stage}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                      owned
                        ? 'bg-emerald-950/40 border-emerald-500/40'
                        : 'bg-slate-800/80 border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-xs text-white">
                        {tier.name} {tier.profitBonus > 0 && `(+${tier.profitBonus}% ربح)`}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Lv.{tier.minLevel} • {tier.desc}
                      </div>
                    </div>
                    {owned ? (
                      <span className="text-[11px] font-black text-emerald-400">✅ مفعّل</span>
                    ) : (
                      <SafeBuyButton
                        cost={tier.cost}
                        label={`${tier.cost.toLocaleString()} ج`}
                        disabled={locked}
                        onConfirm={() => engine.upgradeShopVisualTier(tier.stage as 1 | 2 | 3)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* حملات التسويق والإعلانات */}
          <section className="space-y-2">
            <h3 className="text-xs font-black text-fuchsia-300">📣 حملات التسويق والإعلانات</h3>
            <div className="grid sm:grid-cols-3 gap-2">
              {MARKETING_CAMPAIGNS.map((camp) => (
                <div
                  key={camp.id}
                  className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="font-extrabold text-xs text-white">
                      {camp.icon} {camp.name}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Lv.{camp.minLevel} • {camp.desc}
                    </div>
                  </div>
                  <SafeBuyButton
                    cost={camp.cost}
                    label={`إطلاق (${camp.cost.toLocaleString()} ج)`}
                    disabled={state.level < camp.minLevel || Boolean(state.activeCampaign)}
                    onConfirm={() => engine.launchCampaign(camp.id)}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 7 تطويرات متعددة المستويات */}
          <section className="space-y-2">
            <h3 className="text-xs font-black text-sky-300">⚡ تطويرات متعددة المستويات (7 تطويرات)</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {MULTI_UPGRADES.map((u) => {
                const rank = activeBranch.multiUpgrades[u.id];
                const isMax = rank >= u.maxRank;
                const cost = Math.round(u.baseCost * Math.pow(1.45, rank - 1));
                return (
                  <div
                    key={u.id}
                    className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-extrabold text-xs text-white">
                        {u.icon} {u.name}{' '}
                        <span className="text-amber-300">
                          ({rank}/{u.maxRank})
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Lv.{u.minLevel} • {u.desc}
                      </div>
                    </div>
                    {isMax ? (
                      <span className="text-[11px] font-black text-emerald-400">MAX</span>
                    ) : (
                      <SafeBuyButton
                        cost={cost}
                        label={`${cost.toLocaleString()} ج`}
                        disabled={state.level < u.minLevel}
                        onConfirm={() => engine.buyMultiUpgrade(u.id)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 10 Equipment Items */}
      {tab === 2 && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {EQUIPMENT_CATALOG.map((eq) => {
            const owned = activeBranch.equipment[eq.id];
            const locked = state.level < eq.minLevel;
            const broken = eq.id === 'used_coffee_machine' && activeBranch.usedCoffeeBroken;
            return (
              <div
                key={eq.id}
                className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                  owned
                    ? 'bg-emerald-950/35 border-emerald-500/40'
                    : 'bg-slate-800/80 border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-white">
                      {eq.icon} {eq.name}
                    </span>
                    <span className="text-[10px] font-bold bg-slate-900 text-indigo-300 px-2 py-0.5 rounded-full">
                      Lv.{eq.minLevel}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-1">{eq.desc}</p>
                  <div className="text-[10px] font-bold text-amber-300 mt-1">✨ {eq.effect}</div>
                </div>
                {broken ? (
                  <button
                    onClick={engine.repairUsedCoffee}
                    className="w-full py-1.5 rounded-xl bg-red-500 text-white text-xs font-black"
                  >
                    🔧 تعطّلت! تصليح (600 ج)
                  </button>
                ) : owned ? (
                  <div className="text-center py-1 text-xs font-black text-emerald-400">
                    ✅ مركّب في الفرع
                  </div>
                ) : (
                  <SafeBuyButton
                    cost={eq.cost}
                    label={`شراء وتركيب (${eq.cost.toLocaleString()} ج)`}
                    disabled={locked}
                    onConfirm={() => engine.buyEquipment(eq.id)}
                    className="w-full"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Staff Skills Academy + Menu Pricing */}
      {tab === 3 && (
        <div className="space-y-4">
          <section className="space-y-2">
            <h3 className="text-xs font-black text-amber-400">🎓 أكاديمية مهارات الاستاف</h3>
            {activeBranch.staff.length === 0 ? (
              <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-4 text-center text-xs text-slate-400">
                مفيش عمال متعيّنين في الفرع ده لسه — عيّن فريقك من شاشة «👨‍🍳 الاستاف».
              </div>
            ) : (
              activeBranch.staff.map((st) => (
                <div
                  key={st.id}
                  className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-white">
                      {STAFF_ROLES[st.role].icon} {st.name} ({STAFF_ROLES[st.role].title})
                    </span>
                    <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-black">
                      رتبة: {st.rank}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { k: 'prep', label: '⚡ التحضير' },
                        { k: 'speed', label: '🏃 الحركة' },
                        { k: 'mastery', label: '⭐ الإتقان' },
                      ] as const
                    ).map((sk) => {
                      const val = st.skills[sk.k];
                      const cost = Math.round(450 * val);
                      return (
                        <div key={sk.k} className="bg-slate-900 rounded-xl p-2 space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span>{sk.label}</span>
                            <span className="text-amber-300">{val}/10</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400"
                              style={{ width: `${val * 10}%` }}
                            />
                          </div>
                          <button
                            disabled={val >= 10}
                            onClick={() => engine.trainStaffSkill(st.id, sk.k)}
                            className="w-full py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[10px] font-bold disabled:opacity-40"
                          >
                            {val >= 10 ? 'MAX' : `درّب (${cost} ج)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-black text-emerald-300">🏷️ تسعير المنيو وترقية الأصناف</h3>
            <div className="space-y-2">
              {state.menu
                .filter((m) => m.unlocked)
                .map((m) => {
                  const netUnit = m.price - m.unitCost;
                  const upgCost = 900 * m.level;
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-extrabold text-xs text-white">
                          {m.icon} {m.name}{' '}
                          <span className="text-indigo-300">Lv.{m.level}</span>
                        </div>
                        <div className="text-[10px] text-emerald-400 font-bold">
                          صافي الربح للوحدة: +{netUnit} ج (التكلفة {m.unitCost} ج)
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => engine.adjustMenuPrice(m.id, -5)}
                          className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 font-black"
                        >
                          -
                        </button>
                        <span className="min-w-[56px] text-center font-black text-xs text-amber-300">
                          {m.price} ج
                        </span>
                        <button
                          onClick={() => engine.adjustMenuPrice(m.id, 5)}
                          className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 font-black"
                        >
                          +
                        </button>
                        <SafeBuyButton
                          cost={upgCost}
                          label={`طوّر (${upgCost} ج)`}
                          onConfirm={() => engine.upgradeMenuItem(m.id)}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        </div>
      )}
    </ModalShell>
  );
};
