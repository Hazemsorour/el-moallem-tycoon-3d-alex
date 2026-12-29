export type PlayMode = 'ful_cart' | 'negotiate' | 'ready_shop';

export type ModalTab =
  | null
  | 'upgrades'
  | 'branches'
  | 'staff'
  | 'inventory'
  | 'whatsapp'
  | 'finance';

export type GameSpeed = 0 | 0.5 | 1 | 2;

export type ShiftType = 'morning' | 'night';

export type SeasonId = 'summer' | 'ramadan' | 'winter' | 'exams';

export type StaffRole =
  | 'chef'
  | 'barista'
  | 'cashier_food'
  | 'cashier_barista'
  | 'waiter'
  | 'cleaner'
  | 'delivery';

export type StaffRank = 'مساعد' | 'صنايعي' | 'أسطى';

export type ManagerId = 'wael' | 'hany' | 'shokry';
export type ManagementStyle = 'kind' | 'fair' | 'strict';

export type MaterialId = 'ful' | 'meat' | 'coffee' | 'dairy' | 'bread';
export type SupplierId = 'abu_saree' | 'golden_nile' | 'hag_barakat';

export type EquipmentId =
  | 'turbo_grill'
  | 'double_espresso'
  | 'pos_2'
  | 'deluxe_fridge'
  | 'italian_oven'
  | 'cameras'
  | 'match_tv'
  | 'generator'
  | 'ac_unit'
  | 'used_coffee_machine';

export type MultiUpgradeId =
  | 'customer_capacity'
  | 'kitchen_speed'
  | 'barista_speed'
  | 'staff_movement'
  | 'kitchen_profit'
  | 'barista_profit'
  | 'instant_hire';

export type ExtraActivityId = 'mango_juice' | 'italian_gelato' | 'feteer_bakery';

export type CustomerTypeId =
  | 'hurried_employee'
  | 'uni_student'
  | 'alex_family'
  | 'annoying_customer'
  | 'food_blogger'
  | 'am_ashraf';

export type StreetEventId =
  | 'municipality_raid'
  | 'torn_100'
  | 'chef_barista_fight'
  | 'door_sayes';

export type AmSaberAlertType =
  | 'welcome'
  | 'low_gas'
  | 'low_stock'
  | 'street_event'
  | 'match_vip'
  | 'level_upgrade';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  rank: StaffRank;
  dailyWage: number;
  energy: number; // 0-100
  mood: number; // 0-100
  shift: ShiftType;
  onLeave: boolean;
  skills: {
    prep: number; // 1-10
    speed: number; // 1-10
    mastery: number; // 1-10
  };
}

export interface MaterialStock {
  id: MaterialId;
  name: string;
  icon: string;
  quantity: number;
  maxCapacity: number;
  unitCost: number;
  expiryDays: number; // days remaining before spoilage
  maxExpiryDays: number;
}

export interface MenuItem {
  id: string;
  name: string;
  icon: string;
  category: 'kitchen' | 'barista' | 'custom' | 'combo' | 'extra';
  unlocked: boolean;
  unlockCost: number;
  basePrice: number;
  price: number;
  unitCost: number;
  level: number;
  materialId: MaterialId;
  soldCount: number;
  isTrending?: boolean;
  ingredients?: string[];
}

export interface BranchState {
  id: string;
  propertyId: string;
  name: string;
  city: string;
  typeLabel: string;
  stage: 0 | 1 | 2 | 3; // 0=عربية فول, 1=محل إسكندراني, 2=كافيه مودرن, 3=إمبراطورية المعلم
  floors: 1 | 2;
  hasSecondFloor: boolean;
  expandedNeighbor: boolean;
  ownedFreehold: boolean;
  monthlyRent: number;
  freeholdPrice: number;
  signColor: string;
  decorTheme: 'classic' | 'modern' | 'royal';
  outdoorChairsHidden: boolean;
  outdoorChairsHiddenUntil: number; // game timestamp
  // Stage 0 Ful Cart journey items
  hasBelya: boolean;
  hasFriesCart: boolean;
  hasFalafelCart: boolean;
  hasTeaStand: boolean;
  hasExpandedDining: boolean;
  // Staff & equipment per branch
  staff: StaffMember[];
  equipment: Record<EquipmentId, boolean>;
  usedCoffeeBroken: boolean;
  extraActivities: Record<ExtraActivityId, boolean>;
  deliveryAppsSubscribed: boolean;
  hasInsuranceAndFire: boolean;
  // Manager & Accountant
  managerId: ManagerId | null;
  managementStyle: ManagementStyle;
  dailyOrderBudget: number;
  hasAccountant: boolean;
  // Gas & Fridge
  gasLevel: number; // 0-100
  fridgeCapacityBonus: number;
  // Multi-level upgrades
  multiUpgrades: Record<MultiUpgradeId, number>;
  // Interactive 3D cash/supply boxes
  mysteryBoxes: { id: string; cashReward: number; x: number; z: number }[];
}

export interface ActiveCustomer3D {
  id: string;
  type: CustomerTypeId;
  name: string;
  bubbleText: string;
  orderItemId: string;
  orderValue: number;
  serviceProgress?: number; // 0-100 so customer visibly waits until order finishes
  patience: number; // 0-100
  maxPatience: number;
  state: 'entering' | 'waiting' | 'seated' | 'leaving';
  seatIndex: number;
  paymentMethod: 'cash' | 'visa' | 'instapay' | 'shukuk';
  tipMultiplier: number;
}

export interface ActiveMatchEvent {
  title: string;
  remainingSec: number;
  totalSec: number;
  revenueMultiplier: number;
}

export interface ActiveVipEvent {
  title: string;
  icon: string;
  served: number;
  target: number;
  remainingSec: number;
  totalSec: number;
  rewardCash: number;
  rewardXp: number;
}

export interface ActiveCampaign {
  id: string;
  name: string;
  remainingSec: number;
  totalSec: number;
  trafficBoost: number;
}

export interface StreetEventActive {
  id: StreetEventId;
  title: string;
  icon: string;
  description: string;
  options: {
    id: string;
    label: string;
    sublabel: string;
    cost?: number;
  }[];
}

export interface QuickQuest {
  id: string;
  title: string;
  type: 'serve' | 'unlock_item' | 'upgrade_item';
  progress: number;
  target: number;
  rewardCash: number;
  rewardXp: number;
  completed: boolean;
}

export interface WhatsAppMessage {
  id: string;
  sender: string;
  role: 'broker' | 'manager' | 'supplier' | 'staff' | 'wasta' | 'competitor';
  avatar: string;
  text: string;
  time: string;
  unread: boolean;
  resolved: boolean;
  actions?: {
    id: string;
    label: string;
    style: 'primary' | 'danger' | 'neutral';
  }[];
  replyText?: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
  handled: boolean;
  reply?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  claimed: boolean;
  unlocked: boolean;
}

export interface DailyLedger {
  cashSales: number;
  visaSales: number;
  instapaySales: number;
  tips: number;
  stockExpenses: number;
  staffWages: number;
  managerWage: number;
  fines: number;
  drawerShortage: number; // actual theft/shortage
  shortageDetected: boolean;
  ordersServed: number;
}

export interface DayHistoryEntry {
  day: number;
  month: number;
  revenue: number;
  netProfit: number;
  orders: number;
}

export interface AmSaberBanner {
  type: AmSaberAlertType;
  text: string;
  actionLabel?: string;
  actionType?: 'change_gas' | 'open_inventory' | 'open_event' | 'boost' | 'open_upgrades';
  timestamp: number;
}

export interface PropertyListing {
  id: string;
  name: string;
  city: string;
  sizeType: string;
  floors: 1 | 2;
  monthlyRent: number;
  freeholdPrice: number;
  depositMonths: number;
  landlordName: string;
  landlordStyle: string;
  landlordPersonality: 'friendly' | 'haggler' | 'deposit_flex' | 'strict_cash' | 'wise_kind' | 'formal_grace' | 'long_contract' | 'corporate';
  trafficBonus: number;
  seasonalOnly?: boolean;
}

export interface GameState {
  started: boolean;
  playMode: PlayMode;
  brandName: string;
  cash: number;
  reputation: number; // 1.0 - 5.0
  level: number;
  xp: number;
  xpToNext: number;
  day: number; // 1-30
  month: number;
  year: number;
  hour: number; // 9.0 to 23.0
  speed: GameSpeed;
  season: SeasonId;
  activeBranchId: string;
  branches: BranchState[];
  viewingFloor: 1 | 2;

  // Audio toggles
  audioVoice: boolean;
  audioSfx: boolean;
  audioAmbience: boolean;

  // Budget Guard
  budgetGuardLimit: 0 | 5000 | 15000 | 30000;

  // Boost "شد حيلك"
  boostActiveSec: number;
  boostCooldownSec: number;

  // Live Events
  activeMatch: ActiveMatchEvent | null;
  activeVip: ActiveVipEvent | null;
  activeCampaign: ActiveCampaign | null;
  activeStreetEvent: StreetEventActive | null;

  // Inventory & Menu
  stock: Record<MaterialId, MaterialStock>;
  creditDebtBarakat: number;
  pendingDeliveries: { materialId: MaterialId; qty: number; arriveAtHour: number }[];
  menu: MenuItem[];
  combosUnlocked: boolean;

  // Empire & Franchise
  hasCentralKitchen: boolean;
  hasAreaManager: boolean;
  franchisesSold: number;

  // Finance extras
  gam3eyaJoined: boolean;
  gam3eyaWeek: number; // 1..8
  gam3eyaPayoutWeek: number;
  gam3eyaWeeklyInstallment: number;
  gam3eyaTotalPot: number;
  homeWeeklyExpense: number;
  bankLoanRemaining: number;
  bankLoanDailyInstallment: number;
  partnerSharePercent: number; // 0, 15, 25
  shukukTab: number; // Am Ashraf tab
  ramadanDonationsCount: number;
  inflationRate: number;

  // Daily tracking & History
  todayLedger: DailyLedger;
  dayHistory: DayHistoryEntry[];
  totalOrdersServed: number;
  showDayClosingModal: boolean;

  // Quests, WhatsApp, Reviews, Achievements
  quests: QuickQuest[];
  whatsapp: WhatsAppMessage[];
  reviews: ReviewItem[];
  achievements: AchievementItem[];

  // Active 3D customers
  customers: ActiveCustomer3D[];

  // Am Saber assistant banner
  amSaberBanner: AmSaberBanner | null;
  toastMessage: string | null;
}
