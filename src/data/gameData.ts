import type {
  AchievementItem,
  CustomerTypeId,
  EquipmentId,
  ExtraActivityId,
  ManagerId,
  MaterialId,
  MaterialStock,
  MenuItem,
  MultiUpgradeId,
  PropertyListing,
  ReviewItem,
  SeasonId,
  StaffRole,
  SupplierId,
  WhatsAppMessage,
} from '../types/game';

export const SEASONS: Record<
  SeasonId,
  { id: SeasonId; name: string; icon: string; multiplier: number; description: string }
> = {
  summer: {
    id: 'summer',
    name: 'صيف إسكندرية',
    icon: '☀️',
    multiplier: 1.2,
    description: 'المصطافين ماليين الكورنيش والطلب نار!',
  },
  ramadan: {
    id: 'ramadan',
    name: 'شهر رمضان',
    icon: '🌙',
    multiplier: 1.35,
    description: 'سحور وفطار ولمّة عيلة — أعلى مبيعات في السنة!',
  },
  winter: {
    id: 'winter',
    name: 'شتا ونوّات إسكندرية',
    icon: '🌧️',
    multiplier: 1.05,
    description: 'الجو ساقعة والزباين بتدور على الفول السخن والقهوة.',
  },
  exams: {
    id: 'exams',
    name: 'موسم الامتحانات',
    icon: '📚',
    multiplier: 1.15,
    description: 'طلبة جامعة إسكندرية سهرانين على القهوة والسندوتشات.',
  },
};

export const SEASON_ORDER: SeasonId[] = ['summer', 'exams', 'winter', 'ramadan'];

export const PROPERTIES: PropertyListing[] = [
  {
    id: 'mansheya',
    name: 'المنشية — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'صغير (تيك أواي + دليفري)',
    floors: 1,
    monthlyRent: 9500,
    freeholdPrice: 310000,
    depositMonths: 2,
    landlordName: 'عم رمضان',
    landlordStyle: 'جدع وينزل بسرعة',
    landlordPersonality: 'friendly',
    trafficBonus: 1.0,
  },
  {
    id: 'mahatet_elraml',
    name: 'محطة الرمل — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'صغير (تيك أواي + دليفري)',
    floors: 1,
    monthlyRent: 12000,
    freeholdPrice: 380000,
    depositMonths: 2,
    landlordName: 'الحاج سيد أبو الدهب',
    landlordStyle: 'بيحب الفصال',
    landlordPersonality: 'haggler',
    trafficBonus: 1.15,
  },
  {
    id: 'miami',
    name: 'ميامي — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'دور واحد + صالة صغيرة',
    floors: 1,
    monthlyRent: 18000,
    freeholdPrice: 540000,
    depositMonths: 3,
    landlordName: 'أستاذ مجدي',
    landlordStyle: 'ينزل في التأمين',
    landlordPersonality: 'deposit_flex',
    trafficBonus: 1.25,
  },
  {
    id: 'smouha',
    name: 'سموحة — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'دور واحد + صالة صغيرة',
    floors: 1,
    monthlyRent: 22000,
    freeholdPrice: 680000,
    depositMonths: 2,
    landlordName: 'م. طارق العشري',
    landlordStyle: 'دغري وكاش',
    landlordPersonality: 'strict_cash',
    trafficBonus: 1.35,
  },
  {
    id: 'sidi_gaber',
    name: 'سيدي جابر — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'دورين + صالة كبيرة',
    floors: 2,
    monthlyRent: 36000,
    freeholdPrice: 1150000,
    depositMonths: 3,
    landlordName: 'المعلمة فوزية',
    landlordStyle: 'ناصحة وقلبها طيب',
    landlordPersonality: 'wise_kind',
    trafficBonus: 1.55,
  },
  {
    id: 'stanley',
    name: 'ستانلي — الإسكندرية',
    city: 'الإسكندرية',
    sizeType: 'دورين على الكورنيش',
    floors: 2,
    monthlyRent: 45000,
    freeholdPrice: 1450000,
    depositMonths: 3,
    landlordName: 'د. حازم الشناوي',
    landlordStyle: 'رسمي وبيدّي سماح',
    landlordPersonality: 'formal_grace',
    trafficBonus: 1.75,
  },
  {
    id: 'maadi',
    name: 'المعادي — القاهرة',
    city: 'القاهرة',
    sizeType: 'دورين — شارع 9',
    floors: 2,
    monthlyRent: 52000,
    freeholdPrice: 1650000,
    depositMonths: 3,
    landlordName: 'أ. شريف المنياوي',
    landlordStyle: 'عقود طويلة',
    landlordPersonality: 'long_contract',
    trafficBonus: 1.9,
  },
  {
    id: 'marina',
    name: 'مارينا — الساحل الشمالي',
    city: 'الساحل الشمالي',
    sizeType: 'فرع موسمي صيفي',
    floors: 2,
    monthlyRent: 40000,
    freeholdPrice: 1200000,
    depositMonths: 2,
    landlordName: 'شركة سمارت الساحل',
    landlordStyle: 'شركة — دفع موسمي رسمي',
    landlordPersonality: 'corporate',
    trafficBonus: 2.1,
    seasonalOnly: true,
  },
];

export const STAFF_ROLES: Record<
  StaffRole,
  { role: StaffRole; title: string; icon: string; dailyWage: number; desc: string }
> = {
  chef: {
    role: 'chef',
    title: 'شيف مطعم',
    icon: '👨‍🍳',
    dailyWage: 280,
    desc: 'يجهز الفول والكبدة والسجق والمعجنات بسرعة.',
  },
  barista: {
    role: 'barista',
    title: 'باريستا كافيه',
    icon: '☕',
    dailyWage: 260,
    desc: 'يحضّر القهوة والإسبريسو والآيس لاتيه باحترافية.',
  },
  cashier_food: {
    role: 'cashier_food',
    title: 'كاشير مطعم',
    icon: '🧾',
    dailyWage: 220,
    desc: 'يحاسب زباين الأكل بسرعة ويسلم الأوردرات.',
  },
  cashier_barista: {
    role: 'cashier_barista',
    title: 'كاشير باريستا',
    icon: '💳',
    dailyWage: 220,
    desc: 'يدير كاشير المشروبات والفيزا وإنستاباي.',
  },
  waiter: {
    role: 'waiter',
    title: 'ويتر صالة',
    icon: '🍽️',
    dailyWage: 200,
    desc: 'ينزّل الطلبات للطرابيزات ويزوّد البقشيش.',
  },
  cleaner: {
    role: 'cleaner',
    title: 'عامل نضافة',
    icon: '🧹',
    dailyWage: 170,
    desc: 'يحافظ على نظافة الصالة ويرفع سمعة المحل.',
  },
  delivery: {
    role: 'delivery',
    title: 'طيار دليفري',
    icon: '🛵',
    dailyWage: 210,
    desc: 'يوصل طلبات الدليفري للمنطقة ويجيب إيراد إضافي.',
  },
};

export const EGYPTIAN_STAFF_NAMES = [
  'أحمد بليغ',
  'كريم السكندري',
  'محمود كشري',
  'إسلام الشبراوي',
  'عمرو البحيري',
  'مصطفى الدمنهوري',
  'يوسف العجمي',
  'سيد الجزار',
  'حسام الكاشف',
  'طارق المنشاوي',
  'نور الشريف',
  'آية الحناوي',
  'سلمى الرملاوي',
  'ميدو الأسطى',
];

export const MANAGERS: Record<
  ManagerId,
  {
    id: ManagerId;
    name: string;
    icon: string;
    dailyWage: number;
    efficiency: number;
    desc: string;
    stealsWithoutCameras?: boolean;
  }
> = {
  wael: {
    id: 'wael',
    name: 'أستاذ وائل',
    icon: '👔',
    dailyWage: 650,
    efficiency: 1.25,
    desc: 'شاطر وغالي — كفاءة 125%، يظبّط الاستاف ويمنع العجز.',
  },
  hany: {
    id: 'hany',
    name: 'كابتن هاني',
    icon: '🧢',
    dailyWage: 300,
    efficiency: 0.85,
    desc: 'رخيص ومكبّر دماغه — كفاءة 85% بس يوفر في المصاريف.',
  },
  shokry: {
    id: 'shokry',
    name: 'أستاذ شكري',
    icon: '🕶️',
    dailyWage: 380,
    efficiency: 1.15,
    desc: 'شاطر بس إيده طويلة! بيسرق من الدرج لو مفيش كاميرات مراقبة.',
    stealsWithoutCameras: true,
  },
};

export const EQUIPMENT_CATALOG: {
  id: EquipmentId;
  name: string;
  icon: string;
  cost: number;
  minLevel: number;
  desc: string;
  effect: string;
}[] = [
  {
    id: 'used_coffee_machine',
    name: 'مكنة قهوة مستعملة رخيصة',
    icon: '🫖',
    cost: 3200,
    minLevel: 1,
    desc: 'تبدأ بيها مشروبات سريعة بتكلفة قليلة — لكن قد تتعطل في الزحمة!',
    effect: '+15% سرعة قهوة (خطر عطل)',
  },
  {
    id: 'match_tv',
    name: 'شاشة الماتشات 3D',
    icon: '📺',
    cost: 7500,
    minLevel: 1,
    desc: 'تظهر شاشة 3D مضيئة على الحائط وتضاعف إيراد ليالي الماتشات.',
    effect: '+40% دخل ليالي الماتشات',
  },
  {
    id: 'turbo_grill',
    name: 'جريل جرانيت توربو',
    icon: '🔥',
    cost: 8500,
    minLevel: 1,
    desc: 'تسوية أسرع للكبدة والسجق بطشة إسكندراني أصلية.',
    effect: '+30% سرعة المطبخ',
  },
  {
    id: 'cameras',
    name: 'كاميرات مراقبة فوق الدرج',
    icon: '📹',
    cost: 6500,
    minLevel: 2,
    desc: 'تكشف أي سرقة أو عجز في الدرج فوراً وتضبط أستاذ شكري!',
    effect: 'كشف 100% للسرقة والعجز',
  },
  {
    id: 'ac_unit',
    name: 'تكييف الصالة',
    icon: '❄️',
    cost: 8000,
    minLevel: 2,
    desc: 'يزوّد صبر الزباين في حر الصيف ويرفع البقشيش.',
    effect: '+25% صبر الزباين +0.2 سمعة',
  },
  {
    id: 'deluxe_fridge',
    name: 'تلاجة عرض ديلوكس',
    icon: '🧊',
    cost: 9500,
    minLevel: 2,
    desc: 'تضاعف سعة المخزن وتطوّل صلاحية الخامات يومين إضافيين.',
    effect: '+80 سعة مخزن وصلاحية أطول',
  },
  {
    id: 'double_espresso',
    name: 'مكنة إسبريسو دبل',
    icon: '☕',
    cost: 11500,
    minLevel: 2,
    desc: 'مكنة احترافية إيطالي للآيس لاتيه والإسبريسو بدون أعطال.',
    effect: '+40% سرعة وربح الباريستا',
  },
  {
    id: 'generator',
    name: 'مولّد كهربا',
    icon: '⚡',
    cost: 11000,
    minLevel: 3,
    desc: 'يحمي المحل من انقطاع الكهرباء وتلف بضاعة الثلاجة.',
    effect: 'حماية كاملة ضد قطع النور',
  },
  {
    id: 'pos_2',
    name: 'جهاز كاشير تاني POS #2',
    icon: '🖥️',
    cost: 12000,
    minLevel: 3,
    desc: 'يضيف جزيرة كاشير ثانية في الـ 3D ويقضي على طابور الدفع!',
    effect: 'كاشير إضافي 3D +50% سرعة دفع',
  },
  {
    id: 'italian_oven',
    name: 'فرن حراري إيطالي',
    icon: '🍕',
    cost: 15000,
    minLevel: 4,
    desc: 'لمعجنات وفطائر وحلويات بسعر بيع أعلى وجودة فاخرة.',
    effect: '+35% ربح المعجنات والحلويات',
  },
];

export const MULTI_UPGRADES: {
  id: MultiUpgradeId;
  name: string;
  icon: string;
  minLevel: number;
  baseCost: number;
  maxRank: number;
  desc: string;
}[] = [
  {
    id: 'customer_capacity',
    name: 'استيعاب الزباين',
    icon: '🪑',
    minLevel: 1,
    baseCost: 1800,
    maxRank: 6,
    desc: 'يزوّد عدد الزباين اللي يقدروا يدخلوا المحل في نفس الوقت.',
  },
  {
    id: 'kitchen_speed',
    name: 'سرعة المطبخ',
    icon: '🍳',
    minLevel: 1,
    baseCost: 2000,
    maxRank: 6,
    desc: 'يقلل وقت تحضير السندوتشات والأكل السخن.',
  },
  {
    id: 'barista_speed',
    name: 'سرعة الباريستا',
    icon: '☕',
    minLevel: 2,
    baseCost: 2600,
    maxRank: 6,
    desc: 'يسرّع تحضير الشاي والقهوة والآيس لاتيه.',
  },
  {
    id: 'staff_movement',
    name: 'حركة الاستاف',
    icon: '🏃',
    minLevel: 2,
    baseCost: 2400,
    maxRank: 6,
    desc: 'العمال يتحركوا أسرع في الصالة والمطبخ.',
  },
  {
    id: 'kitchen_profit',
    name: 'مضاعفة أرباح المطبخ',
    icon: '💰',
    minLevel: 4,
    baseCost: 5500,
    maxRank: 5,
    desc: 'يرفع هامش ربح كل أصناف المطبخ +15% لكل مستوى.',
  },
  {
    id: 'barista_profit',
    name: 'مضاعفة أرباح الباريستا',
    icon: '🧋',
    minLevel: 4,
    baseCost: 5500,
    maxRank: 5,
    desc: 'يرفع هامش ربح كل المشروبات والكافيه +15% لكل مستوى.',
  },
  {
    id: 'instant_hire',
    name: 'توظيف فوري وتدريب سريع',
    icon: '⚡',
    minLevel: 1,
    baseCost: 2200,
    maxRank: 5,
    desc: 'يخفض تكلفة التدريب ويرفع كفاءة العمال الجداد.',
  },
];

export const MARKETING_CAMPAIGNS = [
  {
    id: 'corniche_flyers',
    name: 'فلايرات الكورنيش',
    icon: '📄',
    cost: 1200,
    minLevel: 1,
    trafficBoost: 0.35,
    durationSec: 60,
    repBonus: 0.05,
    desc: '+35% زباين لمدة دقيقة على الكورنيش.',
  },
  {
    id: 'tiktok_fb_ads',
    name: 'إعلان تيك توك وفيسبوك',
    icon: '📱',
    cost: 3200,
    minLevel: 3,
    trafficBoost: 0.65,
    durationSec: 75,
    repBonus: 0.15,
    desc: '+65% زباين وريلز إسكندراني تريند!',
  },
  {
    id: 'mizmar_opening',
    name: 'افتتاح بالمزمار البلدي',
    icon: '🎺',
    cost: 5500,
    minLevel: 5,
    trafficBoost: 1.0,
    durationSec: 90,
    repBonus: 0.3,
    desc: '+100% زحمة و +0.3 سمعة فورية في الشارع كله!',
  },
];

export const SHOP_VISUAL_TIERS = [
  {
    stage: 0 as const,
    name: 'عربية فول شعبية',
    cost: 0,
    minLevel: 1,
    profitBonus: 0,
    desc: 'بداية الكفاح بقدرة النحاس والتاندة الشعبية.',
  },
  {
    stage: 1 as const,
    name: 'محل إسكندراني أصيل',
    cost: 8000,
    minLevel: 1,
    profitBonus: 15,
    desc: 'واجهة زجاجية + قعدة رصيف + صالة وبوثات خضراء.',
  },
  {
    stage: 2 as const,
    name: 'كافيه ومطعم مودرن',
    cost: 22000,
    minLevel: 3,
    profitBonus: 35,
    desc: 'ديكور مودرن وإضاءة شيك وركن إسبريسو متكامل.',
  },
  {
    stage: 3 as const,
    name: 'إمبراطورية المعلم الفخمة',
    cost: 55000,
    minLevel: 6,
    profitBonus: 65,
    desc: 'أعمدة ذهبية وسجادة VIP فاخرة وربح +65%!',
  },
];

export const SUPPLIERS: Record<
  SupplierId,
  {
    id: SupplierId;
    name: string;
    icon: string;
    priceMultiplier: number;
    delayChance: number;
    expiryBonus: number;
    isCredit: boolean;
    desc: string;
  }
> = {
  abu_saree: {
    id: 'abu_saree',
    name: 'أبو سريع',
    icon: '🚚',
    priceMultiplier: 0.85,
    delayChance: 0.4,
    expiryBonus: 0,
    isCredit: false,
    desc: 'رخيص 15% بس بيتأخر بنسبة 40% عن الميعاد.',
  },
  golden_nile: {
    id: 'golden_nile',
    name: 'شركة النيل الذهبي',
    icon: '🏢',
    priceMultiplier: 1.15,
    delayChance: 0,
    expiryBonus: 2,
    isCredit: false,
    desc: 'غالي 15% بس مضمون 100% وصلاحية الخامات أطول.',
  },
  hag_barakat: {
    id: 'hag_barakat',
    name: 'الحاج بركات',
    icon: '🤝',
    priceMultiplier: 1.0,
    delayChance: 0.1,
    expiryBonus: 0,
    isCredit: true,
    desc: 'توريد بالآجل وتدفع الحساب آخر الأسبوع!',
  },
};

export const INITIAL_STOCK: Record<MaterialId, MaterialStock> = {
  ful: {
    id: 'ful',
    name: 'فول وطعمية',
    icon: '🫘',
    quantity: 45,
    maxCapacity: 100,
    unitCost: 8,
    expiryDays: 4,
    maxExpiryDays: 4,
  },
  meat: {
    id: 'meat',
    name: 'كبدة وسجق ولحوم',
    icon: '🥩',
    quantity: 20,
    maxCapacity: 80,
    unitCost: 22,
    expiryDays: 3,
    maxExpiryDays: 3,
  },
  coffee: {
    id: 'coffee',
    name: 'بن وشاي',
    icon: '☕',
    quantity: 30,
    maxCapacity: 100,
    unitCost: 10,
    expiryDays: 10,
    maxExpiryDays: 10,
  },
  dairy: {
    id: 'dairy',
    name: 'لبن وعصاير',
    icon: '🥛',
    quantity: 20,
    maxCapacity: 80,
    unitCost: 12,
    expiryDays: 3,
    maxExpiryDays: 3,
  },
  bread: {
    id: 'bread',
    name: 'عيش ومخبوزات',
    icon: '🥖',
    quantity: 50,
    maxCapacity: 120,
    unitCost: 4,
    expiryDays: 2,
    maxExpiryDays: 2,
  },
};

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'ful_taameya',
    name: 'فول وطعمية',
    icon: '🥙',
    category: 'kitchen',
    unlocked: true,
    unlockCost: 0,
    basePrice: 25,
    price: 25,
    unitCost: 10,
    level: 1,
    materialId: 'ful',
    soldCount: 0,
  },
  {
    id: 'kebda_sogoq',
    name: 'كبدة وسجق إسكندراني',
    icon: '🥖',
    category: 'kitchen',
    unlocked: false,
    unlockCost: 2800,
    basePrice: 55,
    price: 55,
    unitCost: 24,
    level: 1,
    materialId: 'meat',
    soldCount: 0,
  },
  {
    id: 'coffee_espresso',
    name: 'قهوة وإسبريسو',
    icon: '☕',
    category: 'barista',
    unlocked: false,
    unlockCost: 2200,
    basePrice: 40,
    price: 40,
    unitCost: 12,
    level: 1,
    materialId: 'coffee',
    soldCount: 0,
  },
  {
    id: 'iced_latte',
    name: 'آيس لاتيه',
    icon: '🧋',
    category: 'barista',
    unlocked: false,
    unlockCost: 3600,
    basePrice: 65,
    price: 65,
    unitCost: 18,
    level: 1,
    materialId: 'dairy',
    soldCount: 0,
  },
  {
    id: 'bakery_oven',
    name: 'فرن معجنات',
    icon: '🥐',
    category: 'kitchen',
    unlocked: false,
    unlockCost: 4500,
    basePrice: 50,
    price: 50,
    unitCost: 16,
    level: 1,
    materialId: 'bread',
    soldCount: 0,
  },
  {
    id: 'sweets_case',
    name: 'فاترينة حلويات',
    icon: '🍰',
    category: 'kitchen',
    unlocked: false,
    unlockCost: 5500,
    basePrice: 75,
    price: 75,
    unitCost: 24,
    level: 1,
    materialId: 'dairy',
    soldCount: 0,
  },
];

export const EXTRA_ACTIVITIES: {
  id: ExtraActivityId;
  name: string;
  icon: string;
  cost: number;
  menuItem: MenuItem;
  desc: string;
}[] = [
  {
    id: 'mango_juice',
    name: 'عصارة مانجا وقصب',
    icon: '🥭',
    cost: 12000,
    desc: 'ركن عصير فريش صيفي بأرباح عالية جداً.',
    menuItem: {
      id: 'extra_mango',
      name: 'عصير مانجا وقصب فريش',
      icon: '🥭',
      category: 'extra',
      unlocked: true,
      unlockCost: 0,
      basePrice: 55,
      price: 55,
      unitCost: 14,
      level: 1,
      materialId: 'dairy',
      soldCount: 0,
    },
  },
  {
    id: 'italian_gelato',
    name: 'آيس كريم إيطالي',
    icon: '🍨',
    cost: 16000,
    desc: 'تلاجة جيلاتو إيطالي على الكورنيش بتسحب العائلات.',
    menuItem: {
      id: 'extra_gelato',
      name: 'آيس كريم إيطالي',
      icon: '🍨',
      category: 'extra',
      unlocked: true,
      unlockCost: 0,
      basePrice: 70,
      price: 70,
      unitCost: 20,
      level: 1,
      materialId: 'dairy',
      soldCount: 0,
    },
  },
  {
    id: 'feteer_bakery',
    name: 'مخبز فطير وكرواسون',
    icon: '🥧',
    cost: 22000,
    desc: 'فطير مشلتت بالسمن البلدي وكرواسون سخن طازة.',
    menuItem: {
      id: 'extra_feteer',
      name: 'فطير مشلتت وكرواسون',
      icon: '🥧',
      category: 'extra',
      unlocked: true,
      unlockCost: 0,
      basePrice: 95,
      price: 95,
      unitCost: 28,
      level: 1,
      materialId: 'bread',
      soldCount: 0,
    },
  },
];

export const CUSTOMER_TYPES: Record<
  CustomerTypeId,
  {
    id: CustomerTypeId;
    label: string;
    icon: string;
    patience: number;
    tipMultiplier: number;
    repImpact: number;
    phrases: string[];
  }
> = {
  hurried_employee: {
    id: 'hurried_employee',
    label: 'موظف مستعجل',
    icon: '💼',
    patience: 55,
    tipMultiplier: 0.1,
    repImpact: 0.02,
    phrases: ['بسرعة يا معلم ورايا شغل!', 'سندوتشين عالسريع الله يكرمك', 'الميكروباص هيفوتني!'],
  },
  uni_student: {
    id: 'uni_student',
    label: 'طالب جامعة',
    icon: '🎓',
    patience: 85,
    tipMultiplier: 0.08,
    repImpact: 0.02,
    phrases: ['أحلى فطار قبل المحاضرة!', 'عندك واي فاي يا ريس؟', 'ظبّط السندوتش للغلبان'],
  },
  alex_family: {
    id: 'alex_family',
    label: 'عيلة إسكندرانية',
    icon: '👨‍👩‍👧‍👦',
    patience: 95,
    tipMultiplier: 0.35,
    repImpact: 0.04,
    phrases: ['الأكل ريحته تجنن ما شاء الله!', 'هات طرابيزة للعيال يا معلم', 'تسلم إيديكم أحلى بقشيش'],
  },
  annoying_customer: {
    id: 'annoying_customer',
    label: 'زبون رخم',
    icon: '😤',
    patience: 48,
    tipMultiplier: 0,
    repImpact: 0.05,
    phrases: ['التأخير ده ليه؟!', 'العيش مش سخن كفاية!', 'أنا مش دافع بقشيش!'],
  },
  food_blogger: {
    id: 'food_blogger',
    label: 'بلوجر أكل متخفي',
    icon: '📸',
    patience: 75,
    tipMultiplier: 0.25,
    repImpact: 0.18,
    phrases: ['هصوّر ريلز للطبخة دي!', 'الطعم ده لازم يطلع تريند!', 'يا جماعة المحل ده حكاية!'],
  },
  am_ashraf: {
    id: 'am_ashraf',
    label: 'عم أشرف (زبون دائم)',
    icon: '👴',
    patience: 100,
    tipMultiplier: 0.15,
    repImpact: 0.03,
    phrases: ['اكتبها على الدفتر يا معلم!', 'صباح الفل يا حبيب أخوك', 'الشاي تقيل زي كل يوم!'],
  },
};

export const MATCH_NIGHTS = [
  '⚽ الأهلي × الزمالك (قمة الكرة المصرية)',
  '⚽ منتخب مصر — تصفيات أفريقيا',
  '⚽ الاتحاد السكندري — زعيم الثغر',
];

export const VIP_CHALLENGES = [
  { title: '🚌 أتوبيس سياحي نزل قدام المحل!', icon: '🚌', target: 8, rewardCash: 4500, rewardXp: 90 },
  { title: '🎉 فرح في الشارع وطلبوا وليمة!', icon: '🎉', target: 10, rewardCash: 6000, rewardXp: 90 },
  { title: '🌟 نجم إسكندراني شرف المحل مع أصحابه!', icon: '🌟', target: 7, rewardCash: 5200, rewardXp: 90 },
];

export const INITIAL_WHATSAPP: WhatsAppMessage[] = [
  {
    id: 'wa_broker_1',
    sender: 'السمسار أبو يوسف',
    role: 'broker',
    avatar: '🏘️',
    text: 'يا معلم عندي لقطة محل في محطة الرمل وسموحة، لو ناوي تكبّر افتح شاشة العقارات وفاصل مع أصحابهم!',
    time: '09:15 ص',
    unread: true,
    resolved: false,
    actions: [
      { id: 'broker_ok', label: 'تمام يا أبو يوسف هبص عليهم 👍', style: 'primary' },
      { id: 'broker_later', label: 'لما السيولة تزيد هكلمك', style: 'neutral' },
    ],
  },
  {
    id: 'wa_wasta_1',
    sender: 'خالك الحاج محمود (واسطة)',
    role: 'wasta',
    avatar: '👴',
    text: 'يا ابني ابن عمتك «حمادة» قاعد فاضي وعايز يشتغل عندك في المحل بيومية 150 ج بس، تشغّله وتجبر بخاطره؟',
    time: '10:30 ص',
    unread: true,
    resolved: false,
    actions: [
      { id: 'wasta_accept', label: 'عيوني يا خالي ينور (توظيف حمادة)', style: 'primary' },
      { id: 'wasta_reject', label: 'معلش الشغل مزنوق دلوقتي', style: 'danger' },
    ],
  },
  {
    id: 'wa_supplier_1',
    sender: 'الحاج بركات (مورد الجملة)',
    role: 'supplier',
    avatar: '📦',
    text: 'صباح الرزق يا معلم، بضاعة الفول والزيت والبن جاهزة ولو عايز بالآجل لآخر الأسبوع إحنا في الخدمة.',
    time: '11:00 ص',
    unread: false,
    resolved: false,
    actions: [
      { id: 'sup_order', label: 'ابعت نقلة فول وعيش بالآجل (+30)', style: 'primary' },
      { id: 'sup_thanks', label: 'تسلم يا حاج لما أحتاج هبلغك', style: 'neutral' },
    ],
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev_1',
    customerName: 'كريم طارق',
    rating: 5,
    comment: 'أحلى عربية فول وقهوة في إسكندرية كلها، الطعم أصلي!',
    date: 'اليوم',
    handled: false,
  },
  {
    id: 'rev_2',
    customerName: 'منى السكندرية',
    rating: 2,
    comment: 'الأكل حلو بس استنيت 10 دقايق زيادة في الزحمة!',
    date: 'اليوم',
    handled: false,
  },
  {
    id: 'rev_3',
    customerName: 'أحمد فوزي',
    rating: 4,
    comment: 'المكان نضيف والمعاملة جدعة جداً، يستاهل كل خير.',
    date: 'أمس',
    handled: false,
  },
];

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach_first_50',
    title: 'فتحة خير إسكندراني',
    description: 'اخدم 25 زبون بنجاح في فروعك.',
    rewardCash: 2500,
    claimed: false,
    unlocked: false,
  },
  {
    id: 'ach_shop_owner',
    title: 'من العربية للمحل',
    description: 'افتح أول محل إسكندراني أو طوّر فرعك للمرحلة الأولى.',
    rewardCash: 5000,
    claimed: false,
    unlocked: false,
  },
  {
    id: 'ach_custom_dish',
    title: 'شيف التريند',
    description: 'ابتكر «أكلة باسمك» في المنيو.',
    rewardCash: 4000,
    claimed: false,
    unlocked: false,
  },
  {
    id: 'ach_rep_48',
    title: 'سمعة تهز الكورنيش',
    description: 'ارفع سمعة المحل إلى 4.8 نجوم أو أكثر.',
    rewardCash: 8000,
    claimed: false,
    unlocked: false,
  },
  {
    id: 'ach_empire',
    title: 'إمبراطورية المعلّم',
    description: 'امتلك فرعين أو بع أول فرنشايز لبراندك.',
    rewardCash: 15000,
    claimed: false,
    unlocked: false,
  },
];

export const AM_SABER_SCRIPTS: Record<
  'welcome' | 'low_gas' | 'low_stock' | 'street_event' | 'match_vip' | 'level_upgrade',
  string
> = {
  welcome: 'صباح الفل والرزق الواسع يا معلم! المحل منوّر والزباين جاية على الريحة، شد حيلك!',
  low_gas: 'الحق يا معلم! أنبوبة الغاز بتشطب والنار هتطفي على القدرة، غيّرها فوراً!',
  low_stock: 'يا معلم المخزن بيصفر والخامات قربت تخلص! افتح المخزن واطلب بضاعة قبل الزحمة.',
  street_event: 'إلحق يا معلم! في موقف مهم بره في الشارع ومحتاج قرارك دلوقتي حالاً!',
  match_vip: 'يا بركة! الزحمة ولعت — ليلة ماتش أو ضيوف VIP دخلوا المحل، دوس شد حيلك!',
  level_upgrade: 'مبروك يا معلم! مستواك علي وسيولتك حلوة، افتح التطويرات وكبّر شغلك!',
};
