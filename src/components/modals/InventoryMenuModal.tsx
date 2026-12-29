import React, { useState } from 'react';
import { EXTRA_ACTIVITIES, SUPPLIERS } from '../../data/gameData';
import type { GameEngineApi } from '../../engine/useGameEngine';
import type { MaterialId, SupplierId } from '../../types/game';
import { ModalShell, SafeBuyButton } from './ModalShell';

interface Props {
  engine: GameEngineApi;
  onClose: () => void;
}

export const InventoryMenuModal: React.FC<Props> = ({ engine, onClose }) => {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierId>('abu_saree');
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState(75);
  const [customMat, setCustomMat] = useState<MaterialId>('meat');
  const [customIngs, setCustomIngs] = useState<string[]>(['طحينة إسكندراني', 'فلفل حامي']);

  const { state, activeBranch } = engine;
  const sup = SUPPLIERS[selectedSupplier];

  const toggleIng = (ing: string) => {
    setCustomIngs((prev) =>
      prev.includes(ing) ? prev.filter((x) => x !== ing) : [...prev, ing]
    );
  };

  return (
    <ModalShell title="المخزن والموردين والمنيو" icon="📦" onClose={onClose}>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: 1 as const, label: '📦 المخزن والموردين' },
          { id: 2 as const, label: '🍽️ المنيو وأكلة باسمك' },
          { id: 3 as const, label: '🥭 أنشطة جديدة' },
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

      {/* TAB 1: 5 Raw Materials + Gas + Fridge + 3 Suppliers */}
      {tab === 1 && (
        <div className="space-y-3">
          {/* Gas & Fridge Summary */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-slate-800/80 border border-orange-500/40 p-2.5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold text-orange-300">🔥 أنبوبة الغاز</div>
                <div className="text-sm font-black">{Math.round(activeBranch.gasLevel)}%</div>
              </div>
              <button
                onClick={engine.replaceGasCylinder}
                className="px-2.5 py-1.5 rounded-xl bg-orange-500 text-slate-950 text-[11px] font-black"
              >
                غيّر (250 ج)
              </button>
            </div>
            <div className="rounded-2xl bg-slate-800/80 border border-sky-500/40 p-2.5">
              <div className="text-[11px] font-bold text-sky-300">🧊 سعة التلاجة والمخزن</div>
              <div className="text-sm font-black">
                +{activeBranch.fridgeCapacityBonus} سعة إضافية
              </div>
            </div>
          </div>

          {/* 3 Suppliers Selector */}
          <div className="space-y-1.5">
            <div className="text-xs font-black text-amber-300">🚚 اختر المورّد:</div>
            <div className="grid sm:grid-cols-3 gap-1.5">
              {(Object.keys(SUPPLIERS) as SupplierId[]).map((sId) => {
                const s = SUPPLIERS[sId];
                const active = selectedSupplier === sId;
                return (
                  <button
                    key={sId}
                    onClick={() => setSelectedSupplier(sId)}
                    className={`text-right rounded-2xl p-2.5 border transition ${
                      active
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-slate-800/70 border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="font-extrabold text-xs">
                      {s.icon} {s.name}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{s.desc}</div>
                  </button>
                );
              })}
            </div>
            {state.creditDebtBarakat > 0 && (
              <div className="text-[11px] text-amber-300 font-bold bg-amber-950/50 border border-amber-500/30 rounded-xl px-3 py-1.5">
                🤝 حساب الآجل عند الحاج بركات: {state.creditDebtBarakat.toLocaleString()} ج.م (تقدر تسدده من شاشة الماليات)
              </div>
            )}
          </div>

          {/* 5 Raw Materials */}
          <div className="space-y-2">
            {(Object.keys(state.stock) as MaterialId[]).map((matId) => {
              const mat = state.stock[matId];
              const maxCap = mat.maxCapacity + activeBranch.fridgeCapacityBonus;
              const cost25 = Math.round(mat.unitCost * 25 * sup.priceMultiplier);
              const cost50 = Math.round(mat.unitCost * 50 * sup.priceMultiplier);
              return (
                <div
                  key={matId}
                  className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-[160px] flex-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>
                        {mat.icon} {mat.name}
                      </span>
                      <span className={mat.quantity <= 8 ? 'text-red-400' : 'text-emerald-400'}>
                        {mat.quantity}/{maxCap}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full mt-1 overflow-hidden">
                      <div
                        className={`h-full ${mat.quantity <= 8 ? 'bg-red-500' : 'bg-emerald-400'}`}
                        style={{ width: `${Math.min(100, (mat.quantity / maxCap) * 100)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      ⏳ الصلاحية المتبقية: {mat.expiryDays} أيام
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => engine.orderMaterial(matId, 25, selectedSupplier)}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-[11px] font-bold"
                    >
                      +25 ({sup.isCredit ? 'آجل' : `${cost25} ج`})
                    </button>
                    <button
                      onClick={() => engine.orderMaterial(matId, 50, selectedSupplier)}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black"
                    >
                      +50 ({sup.isCredit ? 'آجل' : `${cost50} ج`})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Menu Items + «أكلة باسمك» + Combos */}
      {tab === 2 && (
        <div className="space-y-4">
          {/* Core & Unlocked Menu */}
          <div className="grid sm:grid-cols-2 gap-2">
            {state.menu.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                  m.unlocked
                    ? 'bg-slate-800/80 border-emerald-500/40'
                    : 'bg-slate-900/80 border-slate-700'
                }`}
              >
                <div>
                  <div className="font-extrabold text-xs text-white">
                    {m.icon} {m.name} {m.isTrending && <span className="text-amber-300">🔥 تريند</span>}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    سعر البيع: {m.price} ج • مبيعات: {m.soldCount}
                  </div>
                </div>
                {m.unlocked ? (
                  <span className="text-[11px] font-black text-emerald-400">✅ متاح</span>
                ) : (
                  <SafeBuyButton
                    cost={m.unlockCost}
                    label={`افتح (${m.unlockCost.toLocaleString()} ج)`}
                    onConfirm={() => engine.unlockMenuItem(m.id)}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Unlock Combos */}
          <div className="rounded-2xl bg-slate-800/80 border border-indigo-500/40 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-black text-xs text-indigo-200">🍱 فتح الكومبوهات العائلية</div>
              <div className="text-[10px] text-slate-400">يرفع متوسط قيمة كل فاتورة بنسبة +12%</div>
            </div>
            {state.combosUnlocked ? (
              <span className="text-xs font-black text-emerald-400">✅ مفعّل</span>
            ) : (
              <SafeBuyButton
                cost={4000}
                label="فتح (4,000 ج)"
                onConfirm={engine.unlockCombos}
              />
            )}
          </div>

          {/* «أكلة باسمك» Custom Dish Creator */}
          <div className="rounded-2xl bg-gradient-to-l from-amber-500/15 to-slate-800/90 border border-amber-500/50 p-3.5 space-y-2.5">
            <div className="font-black text-sm text-amber-300">🔥 ميزة «أكلة باسمك» (ابتكر تريند!)</div>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="مثلاً: قنبلة المعلم كبدة بالجبنة"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs font-bold text-white"
            />
            <div className="flex flex-wrap gap-1.5">
              {['طحينة إسكندراني', 'فلفل حامي', 'جبنة سايحة', 'كراميل وموكا', 'سمن بلدي', 'صوص المعلم'].map(
                (ing) => (
                  <button
                    key={ing}
                    onClick={() => toggleIng(ing)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                      customIngs.includes(ing)
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    {ing}
                  </button>
                )
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={customMat}
                onChange={(e) => setCustomMat(e.target.value as MaterialId)}
                className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="ful">أساس: فول وطعمية</option>
                <option value="meat">أساس: كبدة وسجق</option>
                <option value="coffee">أساس: قهوة وبن</option>
                <option value="dairy">أساس: لبن وعصاير</option>
                <option value="bread">أساس: مخبوزات</option>
              </select>
              <div className="flex items-center justify-between bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs">
                <span className="text-slate-400">السعر:</span>
                <input
                  type="number"
                  min={25}
                  max={250}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(Number(e.target.value))}
                  className="w-16 bg-transparent text-left font-black text-amber-300 focus:outline-none"
                />
                <span>ج</span>
              </div>
            </div>
            <button
              disabled={!customName.trim()}
              onClick={() => {
                engine.createCustomDish(customName, customIngs, customPrice, customMat);
                setCustomName('');
              }}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black disabled:opacity-40"
            >
              🚀 إطلاق «أكلة باسمك» كتريند (1,500 ج)
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Extra Activities + Delivery Apps + Insurance/Fire */}
      {tab === 3 && (
        <div className="space-y-3">
          {EXTRA_ACTIVITIES.map((act) => {
            const owned = activeBranch.extraActivities[act.id];
            return (
              <div
                key={act.id}
                className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-extrabold text-sm text-white">
                    {act.icon} {act.name}
                  </div>
                  <div className="text-[11px] text-slate-400">{act.desc}</div>
                </div>
                {owned ? (
                  <span className="text-xs font-black text-emerald-400">✅ مفتوح</span>
                ) : (
                  <SafeBuyButton
                    cost={act.cost}
                    label={`${act.cost.toLocaleString()} ج`}
                    onConfirm={() => engine.unlockExtraActivity(act.id)}
                  />
                )}
              </div>
            );
          })}

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🛵 الاشتراك في تطبيقات الدليفري</div>
              <div className="text-[10px] text-slate-400">يزوّد المبيعات +12% على كل الأوردرات</div>
            </div>
            {activeBranch.deliveryAppsSubscribed ? (
              <span className="text-xs font-black text-emerald-400">✅ مشترك</span>
            ) : (
              <SafeBuyButton
                cost={3500}
                label="3,500 ج"
                onConfirm={() => engine.toggleBranchAddon('delivery_apps')}
              />
            )}
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs">🧯 التأمين وطفايات الحريق</div>
              <div className="text-[10px] text-slate-400">أمان كامل للفرع وحماية من غرامات السلامة</div>
            </div>
            {activeBranch.hasInsuranceAndFire ? (
              <span className="text-xs font-black text-emerald-400">✅ مؤمّن</span>
            ) : (
              <SafeBuyButton
                cost={4200}
                label="4,200 ج"
                onConfirm={() => engine.toggleBranchAddon('insurance')}
              />
            )}
          </div>
        </div>
      )}
    </ModalShell>
  );
};
