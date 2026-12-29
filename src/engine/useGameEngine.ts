import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  AM_SABER_SCRIPTS,
  CUSTOMER_TYPES,
  EGYPTIAN_STAFF_NAMES,
  EQUIPMENT_CATALOG,
  EXTRA_ACTIVITIES,
  INITIAL_ACHIEVEMENTS,
  INITIAL_MENU,
  INITIAL_REVIEWS,
  INITIAL_STOCK,
  INITIAL_WHATSAPP,
  MANAGERS,
  MARKETING_CAMPAIGNS,
  MATCH_NIGHTS,
  MULTI_UPGRADES,
  PROPERTIES,
  SEASON_ORDER,
  SEASONS,
  SHOP_VISUAL_TIERS,
  STAFF_ROLES,
  SUPPLIERS,
  VIP_CHALLENGES,
} from '../data/gameData';
import type {
  ActiveCustomer3D,
  AmSaberAlertType,
  BranchState,
  CustomerTypeId,
  DailyLedger,
  EquipmentId,
  ExtraActivityId,
  GameSpeed,
  GameState,
  ManagementStyle,
  ManagerId,
  MaterialId,
  MultiUpgradeId,
  PlayMode,
  QuickQuest,
  StaffMember,
  StaffRank,
  StaffRole,
  StreetEventActive,
  StreetEventId,
  SupplierId,
} from '../types/game';

const emptyEquipment = (): Record<EquipmentId, boolean> => ({
  turbo_grill: false,
  double_espresso: false,
  pos_2: false,
  deluxe_fridge: false,
  italian_oven: false,
  cameras: false,
  match_tv: false,
  generator: false,
  ac_unit: false,
  used_coffee_machine: false,
});

const emptyMultiUpgrades = (): Record<MultiUpgradeId, number> => ({
  customer_capacity: 1,
  kitchen_speed: 1,
  barista_speed: 1,
  staff_movement: 1,
  kitchen_profit: 1,
  barista_profit: 1,
  instant_hire: 1,
});

const emptyExtraActivities = (): Record<ExtraActivityId, boolean> => ({
  mango_juice: false,
  italian_gelato: false,
  feteer_bakery: false,
});

const emptyLedger = (): DailyLedger => ({
  cashSales: 0,
  visaSales: 0,
  instapaySales: 0,
  tips: 0,
  stockExpenses: 0,
  staffWages: 0,
  managerWage: 0,
  fines: 0,
  drawerShortage: 0,
  shortageDetected: false,
  ordersServed: 0,
});

function createStaffMember(role: StaffRole, customName?: string, wageOverride?: number): StaffMember {
  const def = STAFF_ROLES[role];
  const name =
    customName ||
    EGYPTIAN_STAFF_NAMES[Math.floor(Math.random() * EGYPTIAN_STAFF_NAMES.length)];
  return {
    id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    role,
    rank: 'مساعد',
    dailyWage: wageOverride ?? def.dailyWage,
    energy: 95,
    mood: 88,
    shift: 'morning',
    onLeave: false,
    skills: { prep: 1, speed: 1, mastery: 1 },
  };
}

function createBranchFromProperty(
  propertyId: string,
  stage: 0 | 1 | 2 | 3,
  rentOverride?: number,
  ownedFreehold = false
): BranchState {
  const prop = PROPERTIES.find((p) => p.id === propertyId) || PROPERTIES[0];
  return {
    id: `br_${propertyId}_${Date.now().toString(36)}`,
    propertyId: prop.id,
    name: prop.name,
    city: prop.city,
    typeLabel: stage === 0 ? 'عربية فول على الرصيف' : prop.sizeType,
    stage,
    floors: prop.floors,
    hasSecondFloor: prop.floors === 2,
    expandedNeighbor: false,
    ownedFreehold,
    monthlyRent: ownedFreehold ? 0 : (rentOverride ?? (stage === 0 ? 0 : prop.monthlyRent)),
    freeholdPrice: prop.freeholdPrice,
    signColor: '#f59e0b',
    decorTheme: stage >= 3 ? 'royal' : stage >= 2 ? 'modern' : 'classic',
    outdoorChairsHidden: false,
    outdoorChairsHiddenUntil: 0,
    hasBelya: false,
    hasFriesCart: false,
    hasFalafelCart: false,
    hasTeaStand: false,
    hasExpandedDining: stage >= 1,
    staff: [],
    equipment: emptyEquipment(),
    usedCoffeeBroken: false,
    extraActivities: emptyExtraActivities(),
    deliveryAppsSubscribed: false,
    hasInsuranceAndFire: false,
    managerId: null,
    managementStyle: 'fair',
    dailyOrderBudget: 1500,
    hasAccountant: false,
    gasLevel: 100,
    fridgeCapacityBonus: 0,
    multiUpgrades: emptyMultiUpgrades(),
    mysteryBoxes: [
      { id: 'box_1', cashReward: 450, x: -3.6, z: -1.4 },
      { id: 'box_2', cashReward: 650, x: 3.7, z: -1.6 },
    ],
  };
}

function createInitialQuests(): QuickQuest[] {
  return [
    {
      id: 'q_serve_1',
      title: 'اخدم 8 زباين',
      type: 'serve',
      progress: 0,
      target: 8,
      rewardCash: 900,
      rewardXp: 40,
      completed: false,
    },
    {
      id: 'q_unlock_1',
      title: 'افتح صنف جديد في المنيو',
      type: 'unlock_item',
      progress: 0,
      target: 1,
      rewardCash: 1500,
      rewardXp: 55,
      completed: false,
    },
    {
      id: 'q_upgrade_1',
      title: 'طوّر أي صنف لمستوى أعلى',
      type: 'upgrade_item',
      progress: 0,
      target: 1,
      rewardCash: 1200,
      rewardXp: 45,
      completed: false,
    },
  ];
}

function buildInitialState(
  mode: PlayMode = 'ful_cart',
  brandName = 'أكيلة وقهوة المعلم',
  started = false
): GameState {
  let branch: BranchState;
  let startingCash = 1500;
  const menu = INITIAL_MENU.map((m) => ({ ...m }));

  if (mode === 'ful_cart') {
    branch = createBranchFromProperty('mansheya', 0, 0, false);
    branch.name = 'عربية الفول — المنشية';
    branch.monthlyRent = 0;
    branch.mysteryBoxes = [{ id: 'box_start', cashReward: 350, x: 2.8, z: -0.8 }];
    startingCash = 1500;
  } else if (mode === 'negotiate') {
    branch = createBranchFromProperty('mansheya', 0, 0, false);
    branch.name = 'مقر مؤقت — المنشية';
    branch.monthlyRent = 0;
    startingCash = 180000;
  } else {
    // ready_shop: Smouha branch + 120,000 EGP + 6 staff team
    branch = createBranchFromProperty('smouha', 1, 22000, false);
    branch.staff = [
      createStaffMember('chef', 'الشيف رجب'),
      createStaffMember('barista', 'الأسطى كريم'),
      createStaffMember('cashier_food', 'محمود الكاشير'),
      createStaffMember('cashier_barista', 'سلمى كافيه'),
      createStaffMember('waiter', 'يوسف صالة'),
      createStaffMember('delivery', 'ميدو دليفري'),
    ];
    branch.equipment.match_tv = true;
    menu.forEach((m) => {
      if (['ful_taameya', 'kebda_sogoq', 'coffee_espresso', 'iced_latte'].includes(m.id)) {
        m.unlocked = true;
      }
    });
    startingCash = 120000;
  }

  return {
    started,
    playMode: mode,
    brandName: brandName.trim() || 'أكيلة وقهوة المعلم',
    cash: startingCash,
    reputation: 4.2,
    level: 1,
    xp: 0,
    xpToNext: 120,
    day: 1,
    month: 1,
    year: 1,
    hour: 9.0,
    speed: 1,
    season: 'summer',
    activeBranchId: branch.id,
    branches: [branch],
    viewingFloor: 1,

    audioVoice: true,
    audioSfx: true,
    audioAmbience: true,

    budgetGuardLimit: 0,

    boostActiveSec: 0,
    boostCooldownSec: 0,

    activeMatch: null,
    activeVip: null,
    activeCampaign: null,
    activeStreetEvent: null,

    stock: Object.fromEntries(
      Object.entries(INITIAL_STOCK).map(([k, v]) => [k, { ...v }])
    ) as GameState['stock'],
    creditDebtBarakat: 0,
    pendingDeliveries: [],
    menu,
    combosUnlocked: false,

    hasCentralKitchen: false,
    hasAreaManager: false,
    franchisesSold: 0,

    gam3eyaJoined: false,
    gam3eyaWeek: 0,
    gam3eyaPayoutWeek: 5,
    gam3eyaWeeklyInstallment: 3500,
    gam3eyaTotalPot: 28000,
    homeWeeklyExpense: 1800,
    bankLoanRemaining: 0,
    bankLoanDailyInstallment: 0,
    partnerSharePercent: 0,
    shukukTab: 240,
    ramadanDonationsCount: 0,
    inflationRate: 1.0,

    todayLedger: emptyLedger(),
    dayHistory: [
      { day: 0, month: 1, revenue: 1200, netProfit: 650, orders: 14 },
    ],
    totalOrdersServed: 0,
    showDayClosingModal: false,

    quests: createInitialQuests(),
    whatsapp: INITIAL_WHATSAPP.map((w) => ({ ...w })),
    reviews: INITIAL_REVIEWS.map((r) => ({ ...r })),
    achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a })),

    customers: [],
    amSaberBanner: null,
    toastMessage: null,
  };
}

function buildStreetEvent(id: StreetEventId, stage: number): StreetEventActive {
  switch (id) {
    case 'municipality_raid':
      return {
        id,
        title: 'حملة إشغالات الحي!',
        icon: '🚨',
        description:
          stage === 0
            ? 'عربية الحي داخلة الشارع وبتلم إشغالات الرصيف! هتتصرف إزاي بسرعة؟'
            : 'حملة إشغالات الحي وصلت قدام المحل! الكراسي اللي على الرصيف في خطر!',
        options: [
          {
            id: 'hide_chairs',
            label: '🪑 خبّي كراسي الرصيف جوه فوراً!',
            sublabel: 'بتختفي فعلياً في الـ 3D مؤقتاً بدون غرامة (+30 XP)',
          },
          {
            id: 'tea_hospitality',
            label: '🍵 راضيهم بكوبايتين شاي وسندوتشين',
            sublabel: 'تكلفة 350 ج وبتعدّي على خير (+30 XP)',
            cost: 350,
          },
          {
            id: 'pay_fine',
            label: '💸 ادفع غرامة الإشغال رسمي',
            sublabel: 'غرامة 900 ج وتسيب الكراسي مكانها',
            cost: 900,
          },
        ],
      };
    case 'torn_100':
      return {
        id,
        title: 'ورقة 100 جنيه مقطوعة!',
        icon: '💵',
        description:
          'زبون غلبان معاه ورقة 100 جنيه مقطوعة وملزوقة بسولوتيب ومش معاه غيرها. هتعمل إيه؟',
        options: [
          {
            id: 'accept_polite',
            label: '🤝 خدها منه واجبر بخاطره',
            sublabel: 'الناس بتشوف الجدعنة (+0.15 سمعة، +30 XP)',
          },
          {
            id: 'refuse_firm',
            label: '❌ ارفضها واطلب ورقة سليمة',
            sublabel: 'تحافظ على الكاش بس السمعة تقل -0.05',
          },
        ],
      };
    case 'chef_barista_fight':
      return {
        id,
        title: 'خناقة الشيف والباريستا!',
        icon: '🤬',
        description:
          'صوتهم علي في المطبخ عشان كل واحد عايز ياخد الأوردر الأول والزباين سمعوهم!',
        options: [
          {
            id: 'calm_bonus',
            label: '🤝 صالحهم وادّي كل واحد 150 ج حافز',
            sublabel: 'يرجعوا يشتغلوا بروح عالية (+30 XP)',
            cost: 300,
          },
          {
            id: 'strict_warning',
            label: '📢 شد عليهم وخصم نص يومية للاثنين',
            sublabel: 'هدوء فوري بس المزاج يقل شوية (+30 XP)',
          },
        ],
      };
    case 'door_sayes':
      return {
        id,
        title: 'السايس قدام الباب!',
        icon: '🅿️',
        description:
          'السايس بيضايق الزباين اللي بتركن عربياتها قدام المحل وبيطلب منهم 30 جنيه بالعافية!',
        options: [
          {
            id: 'hire_sayes',
            label: '🤝 اتفق معاه بـ 250 ج يظبّط ركنة الزباين بأدب',
            sublabel: 'يزوّد الزباين ويرفع السمعة +0.12 (+30 XP)',
            cost: 250,
          },
          {
            id: 'shoo_away',
            label: '🗣️ اطلعه بره قدام المحل بحزم',
            sublabel: 'مجاناً — الزباين ترتاح (+30 XP)',
          },
        ],
      };
  }
}

const SAVE_STORAGE_KEY = 'el_moallem_tycoon_save_v1';

function loadSavedState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.branches) || parsed.branches.length === 0) return null;
    return { ...parsed, started: true, showDayClosingModal: false, toastMessage: null };
  } catch {
    return null;
  }
}

export function useGameEngine() {
  const [state, setState] = useState<GameState>(() => buildInitialState('ful_cart', 'أكيلة وقهوة المعلم', false));
  const [hasSavedGame, setHasSavedGame] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const toastTimerRef = useRef<number | null>(null);
  const tickCounterRef = useRef(0);

  // Auto-save game progress continuously whenever playing
  useEffect(() => {
    if (!state.started) return;
    try {
      const toSave = { ...state, toastMessage: null, amSaberBanner: null };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(toSave));
      setHasSavedGame(true);
    } catch {
      // Ignore storage quota errors
    }
  }, [state.started, state.day, state.cash, state.level, state.branches, state.menu, state.totalOrdersServed]);

  const showToast = useCallback((msg: string) => {
    setState((prev) => ({ ...prev, toastMessage: msg }));
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setState((prev) => ({ ...prev, toastMessage: null }));
    }, 3200);
  }, []);

  const triggerAmSaber = useCallback(
    (
      alertType: AmSaberAlertType,
      actionLabel?: string,
      actionType?: GameState['amSaberBanner'] extends infer T
        ? T extends { actionType?: infer A }
          ? A
          : never
        : never,
      force = false
    ) => {
      const fired = soundEngine.speakAmSaber(alertType, force);
      if (!fired) return;
      setState((prev) => ({
        ...prev,
        amSaberBanner: {
          type: alertType,
          text: AM_SABER_SCRIPTS[alertType],
          actionLabel,
          actionType,
          timestamp: Date.now(),
        },
      }));
    },
    []
  );

  const dismissAmSaber = useCallback(() => {
    setState((prev) => ({ ...prev, amSaberBanner: null }));
  }, []);

  // Sync audio toggles with soundEngine
  useEffect(() => {
    soundEngine.voiceEnabled = state.audioVoice;
    soundEngine.sfxEnabled = state.audioSfx;
    soundEngine.ambienceEnabled = state.audioAmbience;
  }, [state.audioVoice, state.audioSfx, state.audioAmbience]);

  useEffect(() => {
    if (state.started) {
      soundEngine.startStreetAmbience();
    }
    return () => {
      soundEngine.stopStreetAmbience();
    };
  }, [state.started]);

  const startGame = useCallback(
    (mode: PlayMode, brandName: string) => {
      soundEngine.unlock();
      soundEngine.playLevelUp();
      const next = buildInitialState(mode, brandName, true);
      setState(next);
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(next));
        setHasSavedGame(true);
      } catch {}
      setTimeout(() => {
        triggerAmSaber('welcome', '🚀 افتح التطويرات', 'open_upgrades', true);
      }, 600);
    },
    [triggerAmSaber]
  );

  const continueSavedGame = useCallback(() => {
    const saved = loadSavedState();
    if (!saved) return false;
    soundEngine.unlock();
    soundEngine.playLevelUp();
    setState(saved);
    return true;
  }, []);

  const resetSavedGame = useCallback(() => {
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
      setHasSavedGame(false);
    } catch {}
  }, []);

  const getActiveBranch = (s: GameState): BranchState =>
    s.branches.find((b) => b.id === s.activeBranchId) || s.branches[0];

  const canSpend = useCallback(
    (s: GameState, cost: number): { ok: boolean; reason?: string } => {
      if (s.cash < cost) {
        return { ok: false, reason: 'السيولة في الخزنة لا تكفي!' };
      }
      if (s.budgetGuardLimit > 0 && s.cash - cost < s.budgetGuardLimit) {
        return {
          ok: false,
          reason: `🛡️ حارس الميزانية منع الصرف تحت الخط الأحمر (${s.budgetGuardLimit.toLocaleString()} ج.م)`,
        };
      }
      return { ok: true };
    },
    []
  );

  const addXpToState = (s: GameState, amount: number): GameState => {
    let xp = s.xp + amount;
    let level = s.level;
    let xpToNext = s.xpToNext;
    let leveledUp = false;
    while (xp >= xpToNext) {
      xp -= xpToNext;
      level += 1;
      xpToNext = Math.round(xpToNext * 1.45);
      leveledUp = true;
    }
    if (leveledUp) {
      soundEngine.playLevelUp();
      setTimeout(() => {
        triggerAmSaber('level_upgrade', '🚀 افتح التطويرات', 'open_upgrades', false);
      }, 200);
    }
    return { ...s, xp, level, xpToNext };
  };

  // Main Simulation Tick (runs every 1000ms)
  useEffect(() => {
    if (!state.started || state.speed === 0 || state.showDayClosingModal) return;

    const intervalMs = Math.max(250, Math.round(1000 / state.speed));
    const timer = window.setInterval(() => {
      tickCounterRef.current += 1;
      const tick = tickCounterRef.current;

      setState((prev) => {
        if (!prev.started || prev.speed === 0 || prev.showDayClosingModal) return prev;
        let next = { ...prev };
        const branch = { ...getActiveBranch(next) };
        const boostMult = next.boostActiveSec > 0 ? 2.0 : 1.0;

        // 1. Advance clock (9:00 -> 23:00, ~14 hours per day; 0.08h per tick => ~175s per full day at 1x)
        next.hour = +(next.hour + 0.085).toFixed(3);
        if (next.hour >= 23.0) {
          next.hour = 23.0;
          next.showDayClosingModal = true;
          return next;
        }

        // 2. Cooldowns & live event timers
        if (next.boostActiveSec > 0) next.boostActiveSec = Math.max(0, next.boostActiveSec - 1);
        if (next.boostCooldownSec > 0) next.boostCooldownSec = Math.max(0, next.boostCooldownSec - 1);

        if (next.activeMatch) {
          const rem = next.activeMatch.remainingSec - 1;
          next.activeMatch = rem <= 0 ? null : { ...next.activeMatch, remainingSec: rem };
        }
        if (next.activeCampaign) {
          const rem = next.activeCampaign.remainingSec - 1;
          next.activeCampaign = rem <= 0 ? null : { ...next.activeCampaign, remainingSec: rem };
        }
        if (next.activeVip) {
          const rem = next.activeVip.remainingSec - 1;
          if (rem <= 0) {
            next.activeVip = null;
          } else {
            next.activeVip = { ...next.activeVip, remainingSec: rem };
          }
        }

        // Restore hidden outdoor chairs after raid passes
        if (branch.outdoorChairsHidden && Date.now() > branch.outdoorChairsHiddenUntil) {
          branch.outdoorChairsHidden = false;
        }

        // 3. Deliver pending supplier shipments
        if (next.pendingDeliveries.length > 0) {
          const arrived = next.pendingDeliveries.filter((d) => next.hour >= d.arriveAtHour);
          if (arrived.length > 0) {
            const newStock = { ...next.stock };
            arrived.forEach((d) => {
              const item = { ...newStock[d.materialId] };
              const maxCap = item.maxCapacity + branch.fridgeCapacityBonus;
              item.quantity = Math.min(maxCap, item.quantity + d.qty);
              newStock[d.materialId] = item;
            });
            next.stock = newStock;
            next.pendingDeliveries = next.pendingDeliveries.filter((d) => next.hour < d.arriveAtHour);
          }
        }

        // 4. Customer Spawning
        const maxCustomers =
          (branch.stage === 0 ? 4 : 6 + branch.stage * 2) +
          branch.multiUpgrades.customer_capacity +
          (branch.hasSecondFloor ? 3 : 0) +
          (branch.expandedNeighbor ? 2 : 0);

        const seasonMult = SEASONS[next.season].multiplier;
        const campaignMult = next.activeCampaign ? 1 + next.activeCampaign.trafficBoost : 1;
        const matchMult = next.activeMatch ? 1.55 : 1;
        const vipMult = next.activeVip ? 1.5 : 1;
        const repMult = 0.7 + (next.reputation / 5) * 0.6;
        const spawnProb = Math.min(0.85, 0.24 * seasonMult * campaignMult * matchMult * vipMult * repMult);

        const unlockedMenu = next.menu.filter((m) => m.unlocked);
        let customers = [...next.customers];

        if (customers.length < maxCustomers && unlockedMenu.length > 0 && Math.random() < spawnProb) {
          const typeKeys = Object.keys(CUSTOMER_TYPES) as CustomerTypeId[];
          const chosenType = typeKeys[Math.floor(Math.random() * typeKeys.length)];
          const cDef = CUSTOMER_TYPES[chosenType];
          const chosenItem = unlockedMenu[Math.floor(Math.random() * unlockedMenu.length)];
          const acBonus = branch.equipment.ac_unit ? 20 : 0;
          const paymentRoll = Math.random();
          const paymentMethod =
            chosenType === 'am_ashraf'
              ? 'shukuk'
              : paymentRoll < 0.55
              ? 'cash'
              : paymentRoll < 0.8
              ? 'instapay'
              : 'visa';

          const newCust: ActiveCustomer3D = {
            id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            type: chosenType,
            name: cDef.label,
            bubbleText: cDef.phrases[Math.floor(Math.random() * cDef.phrases.length)],
            orderItemId: chosenItem.id,
            orderValue: chosenItem.price,
            serviceProgress: 0,
            patience: cDef.patience + acBonus,
            maxPatience: cDef.patience + acBonus,
            state: 'waiting',
            seatIndex: customers.length % 8,
            paymentMethod,
            tipMultiplier: cDef.tipMultiplier,
          };
          customers.push(newCust);
        }

        // 5. Serving Customers
        const activeStaff = branch.staff.filter((st) => !st.onLeave);
        const avgPrep =
          activeStaff.length > 0
            ? activeStaff.reduce((acc, s) => acc + s.skills.prep, 0) / activeStaff.length
            : 1;
        const avgMastery =
          activeStaff.length > 0
            ? activeStaff.reduce((acc, s) => acc + s.skills.mastery, 0) / activeStaff.length
            : 1;
        const managerEff = branch.managerId ? MANAGERS[branch.managerId].efficiency : 1.0;

        // Calculate service speed
        const baseServiceChance =
          (0.32 +
            (branch.hasBelya ? 0.14 : 0) +
            activeStaff.length * 0.08 +
            branch.multiUpgrades.kitchen_speed * 0.05 +
            (branch.equipment.turbo_grill ? 0.12 : 0) +
            (branch.equipment.pos_2 ? 0.15 : 0) +
            avgPrep * 0.03) *
          managerEff *
          boostMult;

        const gasOk = branch.gasLevel > 0;
        const ledger = { ...next.todayLedger };
        const stock = { ...next.stock };
        const menu = [...next.menu];
        let xpGain = 0;

        // Serve customers progressively so they STAY standing at the cart until order finishes (~4-5s)!
        const maxServeThisTick = boostMult > 1 || branch.equipment.pos_2 ? 2 : 1;
        let servedCount = 0;

        const remainingCustomers: ActiveCustomer3D[] = [];
        for (const c of customers) {
          const curProg = c.serviceProgress ?? 0;
          const progStep = Math.round(18 + baseServiceChance * 22);
          const nextProg = gasOk ? curProg + progStep : curProg;

          if (servedCount < maxServeThisTick && gasOk && nextProg >= 100) {
            const itemIdx = menu.findIndex((m) => m.id === c.orderItemId);
            const item = itemIdx >= 0 ? menu[itemIdx] : menu[0];
            const mat = stock[item.materialId];

            if (mat && mat.quantity > 0) {
              // Consume 1 unit of material & small amount of gas
              stock[item.materialId] = { ...mat, quantity: mat.quantity - 1 };
              branch.gasLevel = Math.max(0, +(branch.gasLevel - 1.35).toFixed(1));

              // Used coffee machine breakdown chance in rush
              if (
                branch.equipment.used_coffee_machine &&
                !branch.usedCoffeeBroken &&
                item.category === 'barista' &&
                Math.random() < 0.06
              ) {
                branch.usedCoffeeBroken = true;
              }

              // Compute price with visual tier, multi-upgrades, match TV, trending, level
              const tierBonus = 1 + SHOP_VISUAL_TIERS[branch.stage].profitBonus / 100;
              const catBonus =
                item.category === 'barista'
                  ? 1 + (branch.multiUpgrades.barista_profit - 1) * 0.15
                  : 1 + (branch.multiUpgrades.kitchen_profit - 1) * 0.15;
              const matchBonus = next.activeMatch
                ? next.activeMatch.revenueMultiplier * (branch.equipment.match_tv ? 1.4 : 1)
                : 1;
              const levelMult = 1 + (item.level - 1) * 0.12;
              const trendMult = item.isTrending ? 1.25 : 1;
              const comboMult = next.combosUnlocked ? 1.12 : 1;
              const deliveryMult = branch.deliveryAppsSubscribed ? 1.12 : 1;
              const franchiseBonus = 1 + next.franchisesSold * 0.03;

              const finalPrice = Math.round(
                item.price *
                  tierBonus *
                  catBonus *
                  matchBonus *
                  levelMult *
                  trendMult *
                  comboMult *
                  deliveryMult *
                  franchiseBonus
              );

              const tip = Math.round(finalPrice * c.tipMultiplier * (1 + avgMastery * 0.06));

              // Manager Shokry theft if no cameras!
              if (
                branch.managerId === 'shokry' &&
                !branch.equipment.cameras &&
                c.paymentMethod === 'cash' &&
                Math.random() < 0.22
              ) {
                const stolen = Math.round(finalPrice * 0.3);
                ledger.drawerShortage += stolen;
                next.cash += Math.max(0, finalPrice - stolen) + tip;
              } else if (c.paymentMethod === 'shukuk') {
                next.shukukTab += finalPrice;
                next.cash += tip;
              } else {
                next.cash += finalPrice + tip;
              }

              if (c.paymentMethod === 'cash') ledger.cashSales += finalPrice;
              else if (c.paymentMethod === 'visa') ledger.visaSales += finalPrice;
              else if (c.paymentMethod === 'instapay') ledger.instapaySales += finalPrice;

              ledger.tips += tip;
              ledger.ordersServed += 1;
              next.totalOrdersServed += 1;
              xpGain += 14; // +14 XP per served order

              menu[itemIdx] = { ...item, soldCount: item.soldCount + 1 };

              // Blogger reputation boost
              if (c.type === 'food_blogger') {
                next.reputation = Math.min(5.0, +(next.reputation + 0.14).toFixed(2));
              } else {
                next.reputation = Math.min(5.0, +(next.reputation + 0.01).toFixed(2));
              }

              // Update VIP challenge progress
              if (next.activeVip) {
                const newServed = next.activeVip.served + 1;
                if (newServed >= next.activeVip.target) {
                  next.cash += next.activeVip.rewardCash;
                  xpGain += next.activeVip.rewardXp; // +90 XP
                  next.reputation = Math.min(5.0, +(next.reputation + 0.15).toFixed(2));
                  next.activeVip = null;
                  soundEngine.playLevelUp();
                } else {
                  next.activeVip = { ...next.activeVip, served: newServed };
                }
              }

              // Update Serve Quest progress
              next.quests = next.quests.map((q) => {
                if (q.type === 'serve' && !q.completed) {
                  const p = q.progress + 1;
                  if (p >= q.target) {
                    next.cash += q.rewardCash;
                    xpGain += q.rewardXp;
                    return { ...q, progress: p, completed: true };
                  }
                  return { ...q, progress: p };
                }
                return q;
              });

              servedCount += 1;
              if (tick % 2 === 0) soundEngine.playCashRegister();
              continue; // Customer served and leaves!
            }
          }

          // Customer waits while order is being prepared (does NOT vanish prematurely!)
          const newPatience = c.patience - (gasOk ? 1.8 : 5);
          if (newPatience <= 0) {
            next.reputation = Math.max(1.0, +(next.reputation - 0.04).toFixed(2));
          } else {
            remainingCustomers.push({ ...c, patience: newPatience, serviceProgress: Math.min(99, nextProg) });
          }
        }

        // 6. Passive Franchise daily drip + other branches passive income
        if (tick % 12 === 0) {
          if (next.franchisesSold > 0) {
            next.cash += Math.round((next.franchisesSold * 2500) / 14);
          }
          if (next.branches.length > 1) {
            const otherBranches = next.branches.filter((b) => b.id !== branch.id);
            const passive = otherBranches.reduce(
              (sum, b) => sum + 120 * (b.stage + 1) * (next.hasAreaManager ? 1.25 : 1),
              0
            );
            next.cash += Math.round(passive);
          }
        }

        // 7. Am Saber Smart Alerts (with 48s cooldown inside soundEngine)
        if (branch.gasLevel <= 18) {
          setTimeout(() => {
            triggerAmSaber('low_gas', '🔥 غيّرها بـ 250 ج', 'change_gas');
          }, 0);
        } else {
          const lowStock = Object.values(stock).some((m) => m.quantity <= 6);
          if (lowStock) {
            setTimeout(() => {
              triggerAmSaber('low_stock', '📦 افتح المخزن', 'open_inventory');
            }, 0);
          }
        }

        // 8. Random Street Events (~every 35-55 seconds when none active)
        if (!next.activeStreetEvent && tick % 38 === 0 && Math.random() < 0.55) {
          const evIds: StreetEventId[] = [
            'municipality_raid',
            'torn_100',
            'chef_barista_fight',
            'door_sayes',
          ];
          const chosen = evIds[Math.floor(Math.random() * evIds.length)];
          next.activeStreetEvent = buildStreetEvent(chosen, branch.stage);
          setTimeout(() => {
            triggerAmSaber('street_event', '🚨 اتعامل مع الموقف', 'open_event');
          }, 0);
        }

        // 9. Spawn a new clickable 3D mystery cash box occasionally
        if (branch.mysteryBoxes.length < 2 && tick % 45 === 0) {
          branch.mysteryBoxes = [
            ...branch.mysteryBoxes,
            {
              id: `box_${Date.now()}`,
              cashReward: 300 + next.level * 150,
              x: Math.random() > 0.5 ? 3.5 : -3.5,
              z: -1.2 - Math.random() * 1.4,
            },
          ];
        }

        // 10. Check Achievements unlock
        next.achievements = next.achievements.map((ach) => {
          if (ach.unlocked) return ach;
          if (ach.id === 'ach_first_50' && next.totalOrdersServed >= 25) return { ...ach, unlocked: true };
          if (ach.id === 'ach_shop_owner' && branch.stage >= 1) return { ...ach, unlocked: true };
          if (ach.id === 'ach_custom_dish' && menu.some((m) => m.category === 'custom')) return { ...ach, unlocked: true };
          if (ach.id === 'ach_rep_48' && next.reputation >= 4.8) return { ...ach, unlocked: true };
          if (ach.id === 'ach_empire' && (next.branches.length >= 2 || next.franchisesSold >= 1))
            return { ...ach, unlocked: true };
          return ach;
        });

        // 11. Refresh completed quests so player always has 3 active quick quests
        if (next.quests.every((q) => q.completed)) {
          next.quests = [
            {
              id: `q_serve_${Date.now()}`,
              title: `اخدم ${10 + next.level * 3} زباين`,
              type: 'serve',
              progress: 0,
              target: 10 + next.level * 3,
              rewardCash: 1200 + next.level * 300,
              rewardXp: 45,
              completed: false,
            },
            {
              id: `q_unlock_${Date.now()}`,
              title: 'افتح أو ابتكر صنف جديد',
              type: 'unlock_item',
              progress: 0,
              target: 1,
              rewardCash: 1800,
              rewardXp: 55,
              completed: false,
            },
            {
              id: `q_upgrade_${Date.now()}`,
              title: 'طوّر صنف في المنيو',
              type: 'upgrade_item',
              progress: 0,
              target: 1,
              rewardCash: 1500,
              rewardXp: 50,
              completed: false,
            },
          ];
        }

        // Write back branch & ledger
        next.branches = next.branches.map((b) => (b.id === branch.id ? branch : b));
        next.customers = remainingCustomers;
        next.todayLedger = ledger;
        next.stock = stock;
        next.menu = menu;

        if (xpGain > 0) {
          next = addXpToState(next, xpGain);
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [state.started, state.speed, state.showDayClosingModal, triggerAmSaber]);

  // ===== ACTIONS =====

  const cycleSpeed = useCallback(() => {
    soundEngine.playClick();
    setState((prev) => {
      const order: GameSpeed[] = [1, 2, 0.5, 0];
      const idx = order.indexOf(prev.speed);
      return { ...prev, speed: order[(idx + 1) % order.length] };
    });
  }, []);

  const setSpeed = useCallback((speed: GameSpeed) => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, speed }));
  }, []);

  const switchBranch = useCallback((branchId: string) => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, activeBranchId: branchId, viewingFloor: 1 }));
  }, []);

  const toggleFloor = useCallback(() => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, viewingFloor: prev.viewingFloor === 1 ? 2 : 1 }));
  }, []);

  const toggleAudio = useCallback((key: 'audioVoice' | 'audioSfx' | 'audioAmbience') => {
    setState((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const setBudgetGuard = useCallback((limit: 0 | 5000 | 15000 | 30000) => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, budgetGuardLimit: limit }));
    showToast(limit === 0 ? 'تم إلغاء حد حارس الميزانية' : `تم ضبط الخط الأحمر عند ${limit.toLocaleString()} ج.م`);
  }, [showToast]);

  const activateBoost = useCallback(() => {
    setState((prev) => {
      if (prev.boostActiveSec > 0 || prev.boostCooldownSec > 0) return prev;
      soundEngine.playLevelUp();
      return { ...prev, boostActiveSec: 15, boostCooldownSec: 45 };
    });
    showToast('⚡ شد حيلك! مضاعفة سرعة العمل والحركة لمدة 15 ثانية!');
  }, [showToast]);

  const replaceGasCylinder = useCallback(() => {
    setState((prev) => {
      const check = canSpend(prev, 250);
      if (!check.ok) {
        showToast(check.reason!);
        return prev;
      }
      soundEngine.playCashRegister();
      const b = getActiveBranch(prev);
      return {
        ...prev,
        cash: prev.cash - 250,
        todayLedger: { ...prev.todayLedger, stockExpenses: prev.todayLedger.stockExpenses + 250 },
        branches: prev.branches.map((br) => (br.id === b.id ? { ...br, gasLevel: 100 } : br)),
        amSaberBanner: prev.amSaberBanner?.type === 'low_gas' ? null : prev.amSaberBanner,
      };
    });
    showToast('🔥 تم تغيير أنبوبة الغاز (100%) بـ 250 ج.م!');
  }, [canSpend, showToast]);

  const triggerMatchNight = useCallback(() => {
    soundEngine.playMatchWhistleAndCheer();
    const title = MATCH_NIGHTS[Math.floor(Math.random() * MATCH_NIGHTS.length)];
    setState((prev) => ({
      ...prev,
      activeMatch: {
        title,
        remainingSec: 65,
        totalSec: 65,
        revenueMultiplier: 1.5,
      },
    }));
    triggerAmSaber('match_vip', '⚡ شد حيلك!', 'boost', true);
  }, [triggerAmSaber]);

  const triggerVipChallenge = useCallback(() => {
    soundEngine.playLevelUp();
    const vip = VIP_CHALLENGES[Math.floor(Math.random() * VIP_CHALLENGES.length)];
    setState((prev) => ({
      ...prev,
      activeVip: {
        title: vip.title,
        icon: vip.icon,
        served: 0,
        target: vip.target,
        remainingSec: 70,
        totalSec: 70,
        rewardCash: vip.rewardCash,
        rewardXp: vip.rewardXp,
      },
    }));
    triggerAmSaber('match_vip', '⚡ شد حيلك!', 'boost', true);
  }, [triggerAmSaber]);

  const openMysteryBox = useCallback(
    (boxId: string) => {
      setState((prev) => {
        const b = getActiveBranch(prev);
        const box = b.mysteryBoxes.find((x) => x.id === boxId);
        if (!box) return prev;
        soundEngine.playCashRegister();
        showToast(`📦 فتحت الصندوق ولقيت ${box.cashReward.toLocaleString()} ج.م كاش!`);
        return {
          ...prev,
          cash: prev.cash + box.cashReward,
          branches: prev.branches.map((br) =>
            br.id === b.id
              ? { ...br, mysteryBoxes: br.mysteryBoxes.filter((x) => x.id !== boxId) }
              : br
          ),
        };
      });
    },
    [showToast]
  );

  // Street Event Resolution
  const resolveStreetEvent = useCallback(
    (optionId: string) => {
      setState((prev) => {
        const ev = prev.activeStreetEvent;
        if (!ev) return prev;
        const opt = ev.options.find((o) => o.id === optionId);
        const cost = opt?.cost ?? 0;
        if (cost > 0 && prev.cash < cost) {
          showToast('السيولة لا تكفي لهذا الخيار!');
          return prev;
        }
        soundEngine.playClick();
        const b = { ...getActiveBranch(prev) };
        let cash = prev.cash - cost;
        let rep = prev.reputation;
        const ledger = { ...prev.todayLedger };
        if (cost > 0) ledger.fines += cost;

        if (ev.id === 'municipality_raid' && optionId === 'hide_chairs') {
          b.outdoorChairsHidden = true;
          b.outdoorChairsHiddenUntil = Date.now() + 28000;
          showToast('🪑 تم تخبية كراسي الرصيف في الـ 3D بنجاح! حملة الحي عدّت بسلام (+30 XP)');
        } else if (ev.id === 'torn_100' && optionId === 'accept_polite') {
          rep = Math.min(5, +(rep + 0.15).toFixed(2));
          showToast('🤝 جدعنتك انتشرت في الشارع (+0.15 سمعة، +30 XP)');
        } else if (ev.id === 'torn_100' && optionId === 'refuse_firm') {
          rep = Math.max(1, +(rep - 0.05).toFixed(2));
        } else if (ev.id === 'door_sayes' && optionId === 'hire_sayes') {
          rep = Math.min(5, +(rep + 0.12).toFixed(2));
          showToast('🅿️ السايس بقى يرحّب بالزباين بأدب (+0.12 سمعة، +30 XP)');
        } else {
          showToast('✅ تم التعامل مع موقف الشارع بنجاح (+30 XP)');
        }

        const updated: GameState = {
          ...prev,
          cash,
          reputation: rep,
          todayLedger: ledger,
          activeStreetEvent: null,
          amSaberBanner: prev.amSaberBanner?.type === 'street_event' ? null : prev.amSaberBanner,
          branches: prev.branches.map((br) => (br.id === b.id ? b : br)),
        };
        return addXpToState(updated, 30); // +30 XP for street events
      });
    },
    [showToast]
  );

  // Stage 0 Ful Cart Journey Upgrades
  const buyFulCartStep = useCallback(
    (step: 'belya' | 'fries' | 'falafel' | 'tea' | 'first_shop' | 'expand_dining') => {
      const config = {
        belya: { cost: 1200, minLevel: 1, label: 'بلية الصبي انضم لعربية الفول!' },
        fries: { cost: 2200, minLevel: 1, label: 'تم إضافة عربية البطاطس المحمرة 3D!' },
        falafel: { cost: 3800, minLevel: 2, label: 'تم إضافة عربية قلاية الفلافل 3D!' },
        tea: { cost: 5000, minLevel: 2, label: 'تم إضافة نصبة الشاي والقهوة البلدي 3D!' },
        first_shop: { cost: 12000, minLevel: 3, label: '🎉 مبروك! استأجرت أول محل 3D جنب العربية!' },
        expand_dining: { cost: 25000, minLevel: 4, label: '🎉 تم توسعة المحل وفتح صالة الأكل!' },
      }[step];

      setState((prev) => {
        if (prev.level < config.minLevel) {
          showToast(`محتاج توصل ليفل ${config.minLevel} الأول!`);
          return prev;
        }
        const check = canSpend(prev, config.cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        const b = { ...getActiveBranch(prev) };
        if (step === 'belya') b.hasBelya = true;
        if (step === 'fries') b.hasFriesCart = true;
        if (step === 'falafel') b.hasFalafelCart = true;
        if (step === 'tea') b.hasTeaStand = true;
        if (step === 'first_shop') {
          b.stage = 1;
          b.typeLabel = 'محل إسكندراني صغير';
          b.monthlyRent = 9500;
        }
        if (step === 'expand_dining') {
          b.hasExpandedDining = true;
          b.expandedNeighbor = true;
        }
        showToast(config.label);
        return {
          ...prev,
          cash: prev.cash - config.cost,
          branches: prev.branches.map((br) => (br.id === b.id ? b : br)),
        };
      });
    },
    [canSpend, showToast]
  );

  // Visual Tier Upgrade (Stage 1..3)
  const upgradeShopVisualTier = useCallback(
    (targetStage: 1 | 2 | 3) => {
      const tier = SHOP_VISUAL_TIERS[targetStage];
      setState((prev) => {
        if (prev.level < tier.minLevel) {
          showToast(`يتطلب ليفل ${tier.minLevel}!`);
          return prev;
        }
        const check = canSpend(prev, tier.cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        const b = { ...getActiveBranch(prev) };
        b.stage = targetStage;
        b.decorTheme = targetStage === 3 ? 'royal' : targetStage === 2 ? 'modern' : 'classic';
        showToast(`✨ تمت ترقية المحل إلى: ${tier.name}!`);
        return {
          ...prev,
          cash: prev.cash - tier.cost,
          branches: prev.branches.map((br) => (br.id === b.id ? b : br)),
        };
      });
    },
    [canSpend, showToast]
  );

  // Marketing Campaign
  const launchCampaign = useCallback(
    (campaignId: string) => {
      const camp = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId);
      if (!camp) return;
      setState((prev) => {
        if (prev.level < camp.minLevel) {
          showToast(`يتطلب ليفل ${camp.minLevel}!`);
          return prev;
        }
        const check = canSpend(prev, camp.cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        showToast(`📣 انطلقت حملة «${camp.name}»!`);
        return {
          ...prev,
          cash: prev.cash - camp.cost,
          reputation: Math.min(5, +(prev.reputation + camp.repBonus).toFixed(2)),
          activeCampaign: {
            id: camp.id,
            name: camp.name,
            remainingSec: camp.durationSec,
            totalSec: camp.durationSec,
            trafficBoost: camp.trafficBoost,
          },
        };
      });
    },
    [canSpend, showToast]
  );

  // Multi-level upgrades
  const buyMultiUpgrade = useCallback(
    (id: MultiUpgradeId) => {
      const def = MULTI_UPGRADES.find((u) => u.id === id);
      if (!def) return;
      setState((prev) => {
        if (prev.level < def.minLevel) {
          showToast(`يتطلب ليفل ${def.minLevel}!`);
          return prev;
        }
        const b = getActiveBranch(prev);
        const curRank = b.multiUpgrades[id];
        if (curRank >= def.maxRank) return prev;
        const cost = Math.round(def.baseCost * Math.pow(1.45, curRank - 1));
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playCashRegister();
        showToast(`⬆️ تم تطوير «${def.name}» إلى المستوى ${curRank + 1}!`);
        return {
          ...prev,
          cash: prev.cash - cost,
          branches: prev.branches.map((br) =>
            br.id === b.id
              ? { ...br, multiUpgrades: { ...br.multiUpgrades, [id]: curRank + 1 } }
              : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  // Equipment purchase & repair
  const buyEquipment = useCallback(
    (eqId: EquipmentId) => {
      const eq = EQUIPMENT_CATALOG.find((e) => e.id === eqId);
      if (!eq) return;
      setState((prev) => {
        if (prev.level < eq.minLevel) {
          showToast(`يتطلب ليفل ${eq.minLevel}!`);
          return prev;
        }
        const b = getActiveBranch(prev);
        if (b.equipment[eqId]) return prev;
        const check = canSpend(prev, eq.cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        const fridgeBonus = eqId === 'deluxe_fridge' ? 80 : 0;
        const repBonus = eqId === 'ac_unit' ? 0.2 : 0;
        showToast(`🔧 تم تركيب «${eq.name}» في الفرع!`);
        return {
          ...prev,
          cash: prev.cash - eq.cost,
          reputation: Math.min(5, +(prev.reputation + repBonus).toFixed(2)),
          branches: prev.branches.map((br) =>
            br.id === b.id
              ? {
                  ...br,
                  equipment: { ...br.equipment, [eqId]: true },
                  fridgeCapacityBonus: br.fridgeCapacityBonus + fridgeBonus,
                }
              : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  const repairUsedCoffee = useCallback(() => {
    setState((prev) => {
      const b = getActiveBranch(prev);
      if (!b.usedCoffeeBroken) return prev;
      const check = canSpend(prev, 600);
      if (!check.ok) {
        showToast(check.reason!);
        return prev;
      }
      soundEngine.playCashRegister();
      showToast('🔧 تم تصليح مكنة القهوة المستعملة!');
      return {
        ...prev,
        cash: prev.cash - 600,
        branches: prev.branches.map((br) =>
          br.id === b.id ? { ...br, usedCoffeeBroken: false } : br
        ),
      };
    });
  }, [canSpend, showToast]);

  // Staff actions
  const hireStaff = useCallback(
    (role: StaffRole) => {
      const def = STAFF_ROLES[role];
      const hireFee = def.dailyWage * 2;
      setState((prev) => {
        const check = canSpend(prev, hireFee);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playCashRegister();
        const b = getActiveBranch(prev);
        const member = createStaffMember(role);
        showToast(`👨‍🍳 تم تعيين ${member.name} (${def.title})!`);
        return {
          ...prev,
          cash: prev.cash - hireFee,
          branches: prev.branches.map((br) =>
            br.id === b.id ? { ...br, staff: [...br.staff, member] } : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  const staffAction = useCallback(
    (staffId: string, action: 'bonus' | 'deduct' | 'leave' | 'fire' | 'shift') => {
      setState((prev) => {
        const b = getActiveBranch(prev);
        let cash = prev.cash;
        const staff = b.staff
          .map((s) => {
            if (s.id !== staffId) return s;
            if (action === 'bonus') {
              if (cash < 150) return s;
              cash -= 150;
              return { ...s, mood: Math.min(100, s.mood + 20), energy: Math.min(100, s.energy + 10) };
            }
            if (action === 'deduct') {
              cash += 100;
              return { ...s, mood: Math.max(10, s.mood - 22) };
            }
            if (action === 'leave') {
              return { ...s, onLeave: !s.onLeave, energy: 100, mood: Math.min(100, s.mood + 15) };
            }
            if (action === 'shift') {
              return { ...s, shift: s.shift === 'morning' ? ('night' as const) : ('morning' as const) };
            }
            return s;
          })
          .filter((s) => !(action === 'fire' && s.id === staffId));

        soundEngine.playClick();
        return {
          ...prev,
          cash,
          branches: prev.branches.map((br) => (br.id === b.id ? { ...br, staff } : br)),
        };
      });
    },
    []
  );

  const trainStaffSkill = useCallback(
    (staffId: string, skill: 'prep' | 'speed' | 'mastery') => {
      setState((prev) => {
        const b = getActiveBranch(prev);
        const member = b.staff.find((s) => s.id === staffId);
        if (!member || member.skills[skill] >= 10) return prev;
        const discount = 1 - (b.multiUpgrades.instant_hire - 1) * 0.08;
        const cost = Math.round(450 * member.skills[skill] * discount);
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playCashRegister();
        const staff = b.staff.map((s) => {
          if (s.id !== staffId) return s;
          const nextSkills = { ...s.skills, [skill]: s.skills[skill] + 1 };
          const total = nextSkills.prep + nextSkills.speed + nextSkills.mastery;
          const rank: StaffRank = total >= 16 ? 'أسطى' : total >= 9 ? 'صنايعي' : 'مساعد';
          return { ...s, skills: nextSkills, rank };
        });
        return {
          ...prev,
          cash: prev.cash - cost,
          branches: prev.branches.map((br) => (br.id === b.id ? { ...br, staff } : br)),
        };
      });
    },
    [canSpend, showToast]
  );

  // Manager & Accountant
  const hireManager = useCallback(
    (managerId: ManagerId | null) => {
      soundEngine.playClick();
      setState((prev) => {
        const b = getActiveBranch(prev);
        return {
          ...prev,
          branches: prev.branches.map((br) =>
            br.id === b.id ? { ...br, managerId } : br
          ),
        };
      });
      showToast(managerId ? `👔 تم تعيين ${MANAGERS[managerId].name} مديراً للفرع!` : 'تم الاستغناء عن المدير.');
    },
    [showToast]
  );

  const setManagerConfig = useCallback((style: ManagementStyle, budget: number) => {
    setState((prev) => {
      const b = getActiveBranch(prev);
      return {
        ...prev,
        branches: prev.branches.map((br) =>
          br.id === b.id ? { ...br, managementStyle: style, dailyOrderBudget: budget } : br
        ),
      };
    });
  }, []);

  const hireAccountant = useCallback(() => {
    setState((prev) => {
      const b = getActiveBranch(prev);
      if (b.hasAccountant) return prev;
      const check = canSpend(prev, 4500);
      if (!check.ok) {
        showToast(check.reason!);
        return prev;
      }
      soundEngine.playLevelUp();
      showToast('📊 تم تعيين المحاسب القانوني! الآن يراقب العجز والضرايب والموردين.');
      return {
        ...prev,
        cash: prev.cash - 4500,
        branches: prev.branches.map((br) =>
          br.id === b.id ? { ...br, hasAccountant: true } : br
        ),
      };
    });
  }, [canSpend, showToast]);

  // Inventory & Suppliers
  const orderMaterial = useCallback(
    (materialId: MaterialId, qty: number, supplierId: SupplierId) => {
      const sup = SUPPLIERS[supplierId];
      setState((prev) => {
        const mat = prev.stock[materialId];
        const totalCost = Math.round(mat.unitCost * qty * sup.priceMultiplier);
        if (!sup.isCredit) {
          const check = canSpend(prev, totalCost);
          if (!check.ok) {
            showToast(check.reason!);
            return prev;
          }
        }
        soundEngine.playCashRegister();
        const delayed = Math.random() < sup.delayChance;
        if (delayed) {
          showToast(`🚚 ${sup.name} اتأخر شوية! الطلبية (${qty}) هتوصل بعد ساعتين.`);
          return {
            ...prev,
            cash: sup.isCredit ? prev.cash : prev.cash - totalCost,
            creditDebtBarakat: sup.isCredit ? prev.creditDebtBarakat + totalCost : prev.creditDebtBarakat,
            todayLedger: {
              ...prev.todayLedger,
              stockExpenses: prev.todayLedger.stockExpenses + totalCost,
            },
            pendingDeliveries: [
              ...prev.pendingDeliveries,
              { materialId, qty, arriveAtHour: Math.min(22.5, prev.hour + 2.0) },
            ],
          };
        }

        const b = getActiveBranch(prev);
        const maxCap = mat.maxCapacity + b.fridgeCapacityBonus;
        const newMat = {
          ...mat,
          quantity: Math.min(maxCap, mat.quantity + qty),
          expiryDays: mat.maxExpiryDays + sup.expiryBonus + (b.equipment.deluxe_fridge ? 2 : 0),
        };
        showToast(
          sup.isCredit
            ? `🤝 وصلت البضاعة بالآجل من ${sup.name} (+${qty})!`
            : `📦 تم توريد +${qty} ${mat.name} من ${sup.name}!`
        );
        return {
          ...prev,
          cash: sup.isCredit ? prev.cash : prev.cash - totalCost,
          creditDebtBarakat: sup.isCredit ? prev.creditDebtBarakat + totalCost : prev.creditDebtBarakat,
          todayLedger: {
            ...prev.todayLedger,
            stockExpenses: prev.todayLedger.stockExpenses + totalCost,
          },
          stock: { ...prev.stock, [materialId]: newMat },
          amSaberBanner: prev.amSaberBanner?.type === 'low_stock' ? null : prev.amSaberBanner,
        };
      });
    },
    [canSpend, showToast]
  );

  // Menu Actions
  const unlockMenuItem = useCallback(
    (itemId: string) => {
      setState((prev) => {
        const item = prev.menu.find((m) => m.id === itemId);
        if (!item || item.unlocked) return prev;
        const check = canSpend(prev, item.unlockCost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        let xpGain = 0;
        const quests = prev.quests.map((q) => {
          if (q.type === 'unlock_item' && !q.completed) {
            xpGain += q.rewardXp;
            return { ...q, progress: q.target, completed: true };
          }
          return q;
        });
        const questCash = prev.quests.some((q) => q.type === 'unlock_item' && !q.completed)
          ? prev.quests.find((q) => q.type === 'unlock_item')!.rewardCash
          : 0;
        showToast(`🍽️ تم فتح «${item.name}» في المنيو!`);
        const next: GameState = {
          ...prev,
          cash: prev.cash - item.unlockCost + questCash,
          menu: prev.menu.map((m) => (m.id === itemId ? { ...m, unlocked: true } : m)),
          quests,
        };
        return xpGain > 0 ? addXpToState(next, xpGain) : next;
      });
    },
    [canSpend, showToast]
  );

  const adjustMenuPrice = useCallback((itemId: string, delta: number) => {
    soundEngine.playClick();
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === itemId ? { ...m, price: Math.max(m.unitCost + 2, m.price + delta) } : m
      ),
    }));
  }, []);

  const upgradeMenuItem = useCallback(
    (itemId: string) => {
      setState((prev) => {
        const item = prev.menu.find((m) => m.id === itemId);
        if (!item) return prev;
        const cost = 900 * item.level;
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playCashRegister();
        let xpGain = 0;
        let questCash = 0;
        const quests = prev.quests.map((q) => {
          if (q.type === 'upgrade_item' && !q.completed) {
            xpGain += q.rewardXp;
            questCash += q.rewardCash;
            return { ...q, progress: q.target, completed: true };
          }
          return q;
        });
        showToast(`⭐ تم تطوير «${item.name}» إلى المستوى ${item.level + 1}!`);
        const next: GameState = {
          ...prev,
          cash: prev.cash - cost + questCash,
          menu: prev.menu.map((m) =>
            m.id === itemId ? { ...m, level: m.level + 1, price: m.price + 5 } : m
          ),
          quests,
        };
        return xpGain > 0 ? addXpToState(next, xpGain) : next;
      });
    },
    [canSpend, showToast]
  );

  const createCustomDish = useCallback(
    (name: string, ingredients: string[], price: number, materialId: MaterialId) => {
      if (!name.trim()) return;
      setState((prev) => {
        const cost = 1500;
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        const customItem = {
          id: `custom_${Date.now()}`,
          name: `🌟 ${name.trim()}`,
          icon: '🔥',
          category: 'custom' as const,
          unlocked: true,
          unlockCost: 0,
          basePrice: price,
          price,
          unitCost: Math.max(10, Math.round(price * 0.35)),
          level: 1,
          materialId,
          soldCount: 0,
          isTrending: true,
          ingredients,
        };
        showToast(`🔥 «${name.trim()}» نزل تريند في إسكندرية!`);
        return {
          ...prev,
          cash: prev.cash - cost,
          reputation: Math.min(5, +(prev.reputation + 0.15).toFixed(2)),
          menu: [...prev.menu, customItem],
        };
      });
    },
    [canSpend, showToast]
  );

  const unlockCombos = useCallback(() => {
    setState((prev) => {
      if (prev.combosUnlocked) return prev;
      const check = canSpend(prev, 4000);
      if (!check.ok) {
        showToast(check.reason!);
        return prev;
      }
      soundEngine.playLevelUp();
      showToast('🍱 تم فتح الكومبوهات العائلية! (+12% قيمة الفاتورة)');
      return { ...prev, cash: prev.cash - 4000, combosUnlocked: true };
    });
  }, [canSpend, showToast]);

  const unlockExtraActivity = useCallback(
    (id: ExtraActivityId) => {
      const def = EXTRA_ACTIVITIES.find((a) => a.id === id);
      if (!def) return;
      setState((prev) => {
        const b = getActiveBranch(prev);
        if (b.extraActivities[id]) return prev;
        const check = canSpend(prev, def.cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        showToast(`${def.icon} تم افتتاح «${def.name}» وإضافته للمنيو!`);
        return {
          ...prev,
          cash: prev.cash - def.cost,
          menu: [...prev.menu, { ...def.menuItem }],
          branches: prev.branches.map((br) =>
            br.id === b.id ? { ...br, extraActivities: { ...br.extraActivities, [id]: true } } : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  const toggleBranchAddon = useCallback(
    (addon: 'delivery_apps' | 'insurance') => {
      const cost = addon === 'delivery_apps' ? 3500 : 4200;
      setState((prev) => {
        const b = getActiveBranch(prev);
        if (addon === 'delivery_apps' && b.deliveryAppsSubscribed) return prev;
        if (addon === 'insurance' && b.hasInsuranceAndFire) return prev;
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playCashRegister();
        showToast(
          addon === 'delivery_apps'
            ? '🛵 تم الاشتراك في تطبيقات الدليفري (+12% مبيعات)!'
            : '🧯 تم تركيب طفايات الحريق والتأمين الشامل!'
        );
        return {
          ...prev,
          cash: prev.cash - cost,
          branches: prev.branches.map((br) =>
            br.id === b.id
              ? {
                  ...br,
                  deliveryAppsSubscribed: addon === 'delivery_apps' ? true : br.deliveryAppsSubscribed,
                  hasInsuranceAndFire: addon === 'insurance' ? true : br.hasInsuranceAndFire,
                }
              : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  // Real Estate Acquisition (after negotiation or direct freehold)
  const acquireProperty = useCallback(
    (propertyId: string, mode: 'rent' | 'buy', negotiatedRent: number, upfrontCost: number) => {
      setState((prev) => {
        const check = canSpend(prev, upfrontCost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        const newBranch = createBranchFromProperty(
          propertyId,
          1,
          mode === 'buy' ? 0 : negotiatedRent,
          mode === 'buy'
        );
        showToast(`🏪 مبروك! تم افتتاح فرع ${newBranch.name}!`);
        return {
          ...prev,
          cash: prev.cash - upfrontCost,
          activeBranchId: newBranch.id,
          branches: [...prev.branches, newBranch],
          viewingFloor: 1,
        };
      });
    },
    [canSpend, showToast]
  );

  // Branch Expansions & Customization
  const expandCurrentBranch = useCallback(
    (action: 'neighbor' | 'second_floor' | 'buy_freehold') => {
      setState((prev) => {
        const b = getActiveBranch(prev);
        const cost =
          action === 'neighbor' ? 28000 : action === 'second_floor' ? 42000 : b.freeholdPrice;
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        showToast(
          action === 'neighbor'
            ? '🏗️ تم تأجير المحل المجاور وتوسعة الصالة!'
            : action === 'second_floor'
            ? '🏢 تم فتح الدور الثاني! استخدم زرار 🏢2 بالأعلى.'
            : '📜 مبروك التمليك! تم إلغاء الإيجار الشهري لهذا الفرع للأبد!'
        );
        return {
          ...prev,
          cash: prev.cash - cost,
          branches: prev.branches.map((br) =>
            br.id === b.id
              ? {
                  ...br,
                  expandedNeighbor: action === 'neighbor' ? true : br.expandedNeighbor,
                  hasSecondFloor: action === 'second_floor' ? true : br.hasSecondFloor,
                  floors: action === 'second_floor' ? 2 : br.floors,
                  ownedFreehold: action === 'buy_freehold' ? true : br.ownedFreehold,
                  monthlyRent: action === 'buy_freehold' ? 0 : br.monthlyRent,
                }
              : br
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  const updateSignColor = useCallback((color: string) => {
    soundEngine.playClick();
    setState((prev) => {
      const b = getActiveBranch(prev);
      return {
        ...prev,
        branches: prev.branches.map((br) => (br.id === b.id ? { ...br, signColor: color } : br)),
      };
    });
  }, []);

  // Empire & Franchise
  const buyEmpireFeature = useCallback(
    (feature: 'central_kitchen' | 'area_manager' | 'sell_franchise') => {
      setState((prev) => {
        if (feature === 'sell_franchise') {
          if (prev.reputation < 4.3) {
            showToast('محتاج سمعة 4.3 على الأقل عشان تبيع حقوق الفرنشايز!');
            return prev;
          }
          soundEngine.playLevelUp();
          showToast('🌍 مبروك! بعت حق فرنشايز جديد (+20,000 ج مقدم و +2,500 ج يومياً)!');
          return {
            ...prev,
            cash: prev.cash + 20000,
            franchisesSold: prev.franchisesSold + 1,
          };
        }
        const cost = feature === 'central_kitchen' ? 65000 : 35000;
        const check = canSpend(prev, cost);
        if (!check.ok) {
          showToast(check.reason!);
          return prev;
        }
        soundEngine.playLevelUp();
        showToast(
          feature === 'central_kitchen'
            ? '🏭 تم إنشاء المطبخ المركزي وعربية التوزيع!'
            : '🧑‍💼 تم تعيين مدير المنطقة لجميع الفروع (+25% دخل سلبي)!'
        );
        return {
          ...prev,
          cash: prev.cash - cost,
          hasCentralKitchen: feature === 'central_kitchen' ? true : prev.hasCentralKitchen,
          hasAreaManager: feature === 'area_manager' ? true : prev.hasAreaManager,
        };
      });
    },
    [canSpend, showToast]
  );

  // WhatsApp Actions
  const handleWhatsAppAction = useCallback(
    (msgId: string, actionId: string) => {
      soundEngine.playWhatsAppPing();
      setState((prev) => {
        let cash = prev.cash;
        let rep = prev.reputation;
        let branches = prev.branches;
        let stock = prev.stock;
        let debt = prev.creditDebtBarakat;
        const b = getActiveBranch(prev);

        let replyText = 'تم الرد.';
        if (actionId === 'wasta_accept') {
          const hamada = createStaffMember('waiter', 'حمادة (ابن عمتك)', 150);
          branches = branches.map((br) =>
            br.id === b.id ? { ...br, staff: [...br.staff, hamada] } : br
          );
          replyText = 'عيوني يا خالي! حمادة نزل الشغل من دلوقتي.';
          rep = Math.min(5, +(rep + 0.05).toFixed(2));
        } else if (actionId === 'wasta_reject') {
          replyText = 'معلش يا خالي الشغل مزنوق اليومين دول.';
        } else if (actionId === 'sup_order') {
          stock = {
            ...stock,
            ful: { ...stock.ful, quantity: stock.ful.quantity + 30 },
            bread: { ...stock.bread, quantity: stock.bread.quantity + 30 },
          };
          debt += 360;
          replyText = 'تم استلام +30 فول و +30 عيش بالآجل يا حاج بركات!';
        } else if (actionId === 'broker_ok') {
          replyText = 'تمام يا أبو يوسف هبص على المحلات في شاشة العقارات!';
        } else if (actionId === 'staff_advance_yes') {
          if (cash >= 400) {
            cash -= 400;
            replyText = 'اتفضل 400 ج سلفة وربنا يعينك يا بطل.';
          } else {
            replyText = 'الخزنة فاضية دلوقتي يا صاحبي، بكرة بإذن الله.';
          }
        } else {
          replyText = 'تم الاطلاع يا كبير 👍';
        }

        return {
          ...prev,
          cash,
          reputation: rep,
          branches,
          stock,
          creditDebtBarakat: debt,
          whatsapp: prev.whatsapp.map((m) =>
            m.id === msgId ? { ...m, unread: false, resolved: true, replyText } : m
          ),
        };
      });
    },
    []
  );

  // Finance Extras: Gam3eya, Loan, Partner, Shukuk, Ramadan Donation, Reviews, Achievements
  const financeExtraAction = useCallback(
    (action: 'join_gam3eya' | 'take_loan' | 'add_partner' | 'collect_shukuk' | 'donate_ramadan' | 'pay_barakat') => {
      setState((prev) => {
        if (action === 'join_gam3eya' && !prev.gam3eyaJoined) {
          soundEngine.playCashRegister();
          showToast('🤝 اشتركت في جمعية تجار الشارع! تقبض 28,000 ج في الأسبوع الخامس.');
          return { ...prev, gam3eyaJoined: true, gam3eyaWeek: 1 };
        }
        if (action === 'take_loan' && prev.bankLoanRemaining === 0) {
          soundEngine.playCashRegister();
          showToast('🏦 استلمت قرض البنك 50,000 ج.م (قسط يومي 2,000 ج).');
          return {
            ...prev,
            cash: prev.cash + 50000,
            bankLoanRemaining: 58000,
            bankLoanDailyInstallment: 2000,
          };
        }
        if (action === 'add_partner' && prev.partnerSharePercent === 0) {
          soundEngine.playLevelUp();
          showToast('🤝 دخل معاك شريك بـ 80,000 ج.م مقابل 20% من صافي الربح اليومي.');
          return { ...prev, cash: prev.cash + 80000, partnerSharePercent: 20 };
        }
        if (action === 'collect_shukuk' && prev.shukukTab > 0) {
          soundEngine.playCashRegister();
          showToast(`📒 حصّلت ${prev.shukukTab.toLocaleString()} ج.م من دفتر الشُكُك (عم أشرف)!`);
          return { ...prev, cash: prev.cash + prev.shukukTab, shukukTab: 0 };
        }
        if (action === 'donate_ramadan') {
          const check = canSpend(prev, 1500);
          if (!check.ok) {
            showToast(check.reason!);
            return prev;
          }
          soundEngine.playLevelUp();
          showToast('🌙 جزاك الله خيراً! تبرعت لمائدة رمضان (+0.25 سمعة).');
          return {
            ...prev,
            cash: prev.cash - 1500,
            reputation: Math.min(5, +(prev.reputation + 0.25).toFixed(2)),
            ramadanDonationsCount: prev.ramadanDonationsCount + 1,
          };
        }
        if (action === 'pay_barakat' && prev.creditDebtBarakat > 0) {
          if (prev.cash < prev.creditDebtBarakat) {
            showToast('السيولة لا تكفي لسداد الحاج بركات!');
            return prev;
          }
          soundEngine.playCashRegister();
          showToast('🤝 تم سداد حساب الحاج بركات بالكامل!');
          return { ...prev, cash: prev.cash - prev.creditDebtBarakat, creditDebtBarakat: 0 };
        }
        return prev;
      });
    },
    [canSpend, showToast]
  );

  const handleReview = useCallback(
    (reviewId: string, action: 'coupon' | 'thanks') => {
      setState((prev) => {
        if (action === 'coupon') {
          const check = canSpend(prev, 150);
          if (!check.ok) {
            showToast(check.reason!);
            return prev;
          }
          soundEngine.playLevelUp();
          showToast('🤝 اعتذرت للزبون وبعتله كوبون — التقييم اتحوّل 5 نجوم! ⭐');
          return {
            ...prev,
            cash: prev.cash - 150,
            reputation: Math.min(5, +(prev.reputation + 0.12).toFixed(2)),
            reviews: prev.reviews.map((r) =>
              r.id === reviewId
                ? { ...r, rating: 5, handled: true, reply: 'حقك علينا يا فندم، بعتنالك كوبون -150 ج ونورتنا!' }
                : r
            ),
          };
        }
        soundEngine.playClick();
        return {
          ...prev,
          reputation: Math.min(5, +(prev.reputation + 0.03).toFixed(2)),
          reviews: prev.reviews.map((r) =>
            r.id === reviewId ? { ...r, handled: true, reply: '❤️ شرفتنا ونورت المحل يا غالي!' } : r
          ),
        };
      });
    },
    [canSpend, showToast]
  );

  const claimAchievement = useCallback(
    (achId: string) => {
      setState((prev) => {
        const ach = prev.achievements.find((a) => a.id === achId);
        if (!ach || !ach.unlocked || ach.claimed) return prev;
        soundEngine.playLevelUp();
        showToast(`🏆 استلمت مكافأة إنجاز «${ach.title}»: +${ach.rewardCash.toLocaleString()} ج.م!`);
        return {
          ...prev,
          cash: prev.cash + ach.rewardCash,
          achievements: prev.achievements.map((a) => (a.id === achId ? { ...a, claimed: true } : a)),
        };
      });
    },
    [showToast]
  );

  // Close Day & Advance to Next Day (handles wages, weekly gam3eya/home, 30-day rent & inflation)
  const openDayClosing = useCallback(() => {
    setState((prev) => ({ ...prev, showDayClosingModal: true }));
  }, []);

  const closeDayAndAdvance = useCallback(() => {
    soundEngine.playCashRegister();
    setState((prev) => {
      const b = getActiveBranch(prev);
      const staffWages = b.staff
        .filter((s) => !s.onLeave)
        .reduce((sum, s) => sum + s.dailyWage, 0);
      const managerWage = b.managerId ? MANAGERS[b.managerId].dailyWage : 0;
      const totalRevenue =
        prev.todayLedger.cashSales +
        prev.todayLedger.visaSales +
        prev.todayLedger.instapaySales +
        prev.todayLedger.tips;

      let cash = prev.cash - staffWages - managerWage;

      // Bank loan installment
      let loanRem = prev.bankLoanRemaining;
      if (loanRem > 0) {
        const pay = Math.min(loanRem, prev.bankLoanDailyInstallment);
        cash -= pay;
        loanRem -= pay;
      }

      // Partner profit share
      const rawNet = totalRevenue - prev.todayLedger.stockExpenses - staffWages - managerWage - prev.todayLedger.fines;
      if (prev.partnerSharePercent > 0 && rawNet > 0) {
        cash -= Math.round((rawNet * prev.partnerSharePercent) / 100);
      }

      // Advance Day / Month / Season
      let nextDay = prev.day + 1;
      let nextMonth = prev.month;
      let nextYear = prev.year;
      let nextSeason = prev.season;
      let inflationRate = prev.inflationRate;
      let branches = prev.branches;

      // Weekly events (every 7 days): Home expense + Gam3eya + Barakat credit reminder
      let gam3eyaJoined = prev.gam3eyaJoined;
      let gam3eyaWeek = prev.gam3eyaWeek;
      if (nextDay % 7 === 0) {
        cash -= prev.homeWeeklyExpense;
        if (gam3eyaJoined) {
          cash -= prev.gam3eyaWeeklyInstallment;
          if (gam3eyaWeek === prev.gam3eyaPayoutWeek) {
            cash += prev.gam3eyaTotalPot;
          }
          gam3eyaWeek += 1;
          if (gam3eyaWeek > 8) {
            gam3eyaJoined = false;
            gam3eyaWeek = 0;
          }
        }
      }

      // Monthly closing (every 30 days): Rent + Fixed utilities + Annual inflation
      if (nextDay > 30) {
        nextDay = 1;
        nextMonth += 1;
        const totalRent = branches.reduce((sum, br) => sum + (br.ownedFreehold ? 0 : br.monthlyRent), 0);
        const utilities = Math.round(1800 * branches.length * inflationRate);
        cash -= totalRent + utilities;

        // Rotate season every month
        const sIdx = SEASON_ORDER.indexOf(prev.season);
        nextSeason = SEASON_ORDER[(sIdx + 1) % SEASON_ORDER.length];

        if (nextMonth > 12) {
          nextMonth = 1;
          nextYear += 1;
          inflationRate = +(inflationRate * 1.08).toFixed(2);
          branches = branches.map((br) => ({
            ...br,
            monthlyRent: br.ownedFreehold ? 0 : Math.round(br.monthlyRent * 1.1),
          }));
        }
      }

      // Decrease stock expiry by 1 day
      const newStock = { ...prev.stock };
      (Object.keys(newStock) as MaterialId[]).forEach((k) => {
        const m = { ...newStock[k] };
        m.expiryDays = Math.max(0, m.expiryDays - 1);
        if (m.expiryDays === 0 && m.quantity > 5) {
          m.quantity = Math.floor(m.quantity * 0.65);
          m.expiryDays = m.maxExpiryDays;
        }
        newStock[k] = m;
      });

      // Add a fresh WhatsApp manager daily report
      const newWa = [
        {
          id: `wa_day_${Date.now()}`,
          sender: b.managerId ? MANAGERS[b.managerId].name : 'تقرير اليوم التلقائي',
          role: 'manager' as const,
          avatar: '📊',
          text: `تقفيل يوم ${prev.day}: إيراد ${totalRevenue.toLocaleString()} ج.م من ${prev.todayLedger.ordersServed} طلب. صافي الربح ${rawNet.toLocaleString()} ج.م.`,
          time: '11:00 م',
          unread: true,
          resolved: true,
        },
        ...prev.whatsapp.slice(0, 14),
      ];

      return {
        ...prev,
        cash,
        day: nextDay,
        month: nextMonth,
        year: nextYear,
        hour: 9.0,
        season: nextSeason,
        inflationRate,
        branches,
        stock: newStock,
        bankLoanRemaining: loanRem,
        gam3eyaJoined,
        gam3eyaWeek,
        todayLedger: emptyLedger(),
        dayHistory: [
          ...prev.dayHistory.slice(-9),
          {
            day: prev.day,
            month: prev.month,
            revenue: totalRevenue,
            netProfit: rawNet,
            orders: prev.todayLedger.ordersServed,
          },
        ],
        customers: [],
        whatsapp: newWa,
        showDayClosingModal: false,
      };
    });
    showToast('☀️ صباح يوم جديد ورزق جديد في إسكندرية!');
  }, [showToast]);

  const activeBranch = getActiveBranch(state);

  return {
    state,
    activeBranch,
    hasSavedGame,
    startGame,
    continueSavedGame,
    resetSavedGame,
    cycleSpeed,
    setSpeed,
    switchBranch,
    toggleFloor,
    toggleAudio,
    setBudgetGuard,
    activateBoost,
    replaceGasCylinder,
    triggerMatchNight,
    triggerVipChallenge,
    openMysteryBox,
    resolveStreetEvent,
    buyFulCartStep,
    upgradeShopVisualTier,
    launchCampaign,
    buyMultiUpgrade,
    buyEquipment,
    repairUsedCoffee,
    hireStaff,
    staffAction,
    trainStaffSkill,
    hireManager,
    setManagerConfig,
    hireAccountant,
    orderMaterial,
    unlockMenuItem,
    adjustMenuPrice,
    upgradeMenuItem,
    createCustomDish,
    unlockCombos,
    unlockExtraActivity,
    toggleBranchAddon,
    acquireProperty,
    expandCurrentBranch,
    updateSignColor,
    buyEmpireFeature,
    handleWhatsAppAction,
    financeExtraAction,
    handleReview,
    claimAchievement,
    openDayClosing,
    closeDayAndAdvance,
    dismissAmSaber,
    canSpend,
    showToast,
  };
}

export type GameEngineApi = ReturnType<typeof useGameEngine>;
