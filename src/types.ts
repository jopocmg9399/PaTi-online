export type Role = 'admin_mipyme' | 'vendedor' | 'repartidor' | 'cliente' | 'superadmin' | 'affiliate' | 'shareholder';

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: Role;
  createdAt: number;
  avatar?: string;
  associatedStoreId?: string;
}

export interface SaasLaunchSchedule {
  enabled?: boolean;
  campaignName?: string;
  /** Fecha inicial del lanzamiento / comienzo de la prueba gratis (YYYY-MM-DD) */
  startDate?: string;
  /** Duración de la prueba gratis inicial (por defecto 14 días) */
  trialDays?: number;
  /** Duración de la ventana para darse de alta en Plan Fundador después de la prueba (por defecto 30 días / 1 mes) */
  founderWindowDays?: number;
  /** Duración del primer periodo a tarifa Fundador (por defecto 1 mes) */
  founderFirstPeriodMonths?: number;
  /** Meses adicionales pagando tarifa Estándar conservando Pro + IA (por defecto 3 meses) */
  founderBonusMonths?: number;
  updatedAt?: number;
}

export interface SaasLaunchCampaign {
  id: string;
  name: string;
  startDate: string;
  trialDays: number;
  founderWindowDays: number;
  founderFirstPeriodMonths: number;
  founderBonusMonths: number;
  fundadorMonthlyPriceCUP?: number;
  fundadorAnnualPriceCUP?: number;
  estandarMonthlyPriceCUP?: number;
  proMonthlyPriceCUP?: number;
  diasporaMonthlyPriceUSD?: number;
  status: 'scheduled' | 'active' | 'archived';
  createdAt: number;
  updatedAt?: number;
}

export interface SaasPlanPricingOverrides {
  fundador?: {
    monthlyPriceCUP?: number;
    annualPriceCUP?: number;
    offerEnabled?: boolean;
    offerEndsAt?: number | null;
    bonusMonths?: number;
  };
  estandar?: {
    monthlyPriceCUP?: number;
    annualPriceCUP?: number;
  };
  pro?: {
    monthlyPriceCUP?: number;
    annualPriceCUP?: number;
  };
  diaspora?: {
    enabled?: boolean;
    monthlyPriceUSD?: number;
    annualPriceUSD?: number;
  };
  launchSchedule?: SaasLaunchSchedule;
  launchCampaigns?: SaasLaunchCampaign[];
}

export type CountryCode = 'CU' | 'DO' | 'UY' | 'MX' | 'CO' | 'ES' | 'PA' | 'GY' | 'US' | 'CUSTOM';

export interface CountryPaymentLabels {
  transferLabel: string;
  transferSubtitle: string;
  transferInstructions: string;
  digitalLabel: string;
  digitalSubtitle: string;
  digitalInstructions: string;
  cashLabel: string;
  cashSubtitle: string;
  cashInstructions: string;
}

export interface CountryConfigOverride {
  code?: CountryCode;
  name?: string;
  flag?: string;
  defaultCurrency?: Currency;
  secondaryCurrencies?: Currency[];
  currencySymbol?: string;
  phoneCountryCode?: string;
  phoneLocalLength?: number;
  phonePlaceholder?: string;
  regionLabel?: string;
  cityLabel?: string;
  localityPlaceholder?: string;
  defaultRegion?: string;
  defaultCity?: string;
  mapCenterLat?: number;
  mapCenterLng?: number;
  mapZoom?: number;
  useCubaPaymentRails?: boolean;
  hideMlcCurrency?: boolean;
  locale?: string;
  paymentLabels?: Partial<CountryPaymentLabels>;
  customRegions?: Record<string, string[]>;
  showFlagOnLogo?: boolean;
  flagUrl?: string;
}

export interface PlatformExchangeRates {
  baseCurrency: Currency;
  usdRate: number; // 1 USD = X baseCurrency
  eurRate: number; // 1 EUR = X baseCurrency
  updatedAt?: number;
  notes?: string;
  source?: 'auto' | 'manual' | 'default';
  provider?: string;
  updatedByEmail?: string;
  updatedByRole?: 'admin' | 'shareholder';
  autoSyncEnabled?: boolean;
}

export interface AdminUsdCommissionAccount {
  enabled: boolean;
  label?: string; // In Cuba defaults to "Tarjeta CLÁSICA (USD)"
  accountNumber?: string;
  holderName?: string;
  bankOrProvider?: string;
  instructions?: string;
  appliesToCurrencies?: Currency[]; // Default: ['USD', 'ZELLE']
  allowedCountries?: CountryCode[]; // Empty/undefined = all countries
}

export interface ActiveReceivingAccount {
  label: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  accountType?: string;
  routingOrSwift?: string;
  accountCurrency: Currency;
  instructions?: string;
  shareholderName?: string;
  shareholderId?: string;
}

export type SocialNetworkId =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'whatsapp_channel'
  | 'telegram'
  | 'youtube'
  | 'podcast'
  | 'x'
  | 'linkedin'
  | 'threads'
  | 'website'
  | 'other';

export interface SocialProfileEntry {
  id: string;
  network: SocialNetworkId;
  label?: string;
  handleOrUrl: string;
  notes?: string;
}

export interface ShareholderProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  countryCode: CountryCode;
  active: boolean;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  accountType?: string;
  routingOrSwift?: string;
  accountCurrency: Currency;
  paymentInstructions?: string;
  subscriptionSharePercent: number; // % of subscriptions kept by shareholder (0-100)
  commissionSharePercent: number; // % of commissions kept by shareholder (0-100)
  adminCollectionMethod?: string; // External method for paying the admin (e.g., Zelle, Remesa, Transferencia internacional)
  agreementReference?: string;
  notes?: string;
  socialProfiles?: SocialProfileEntry[];
  createdAt: number;
  updatedAt?: number;
}

export interface ShareholderPayout {
  id: string;
  shareholderId: string;
  shareholderName: string;
  shareholderEmail?: string;
  periodLabel: string; // e.g., "Diciembre 2026"
  direction: 'shareholder_to_admin' | 'admin_to_shareholder';
  amountBase: number;
  baseCurrency: Currency;
  amountUSD: number;
  amountEUR: number;
  exchangeRateUSD: number;
  exchangeRateEUR: number;
  paymentCurrency: Currency;
  paymentMethod: string;
  reference: string;
  documentUrl?: string;
  documentName?: string;
  documentType?: string;
  notes?: string;
  paidAt: number;
  recordedBy: string;
  createdAt: number;
}

export interface PlatformSettings {
  commissionRate: number; // percentage (e.g., 5)
  defaultCommissionMaxDays?: number; // max days allowed since last settlement (default 10)
  defaultCommissionAlertThresholdCUP?: number; // pending base-currency threshold to trigger collection alert
  platformLogo: string;
  assistantTone: 'formal' | 'colloquial';
  allowedProvinces: string[];
  maintenanceMode: boolean;
  platformTransferCard?: string;
  platformTransferPhone?: string;
  platformEnzonaAccount?: string;
  platformZelleAccount?: string;
  platformBillingWhatsapp?: string;
  saasPlanPricing?: SaasPlanPricingOverrides;
  // Multi-country & white-label clone configuration (optional; strictly defaults to Cuba CU)
  countryCode?: CountryCode;
  countryConfig?: CountryConfigOverride;
  platformBrandName?: string;
  platformTagline?: string;
  platformLegalText?: string;
  supportPhone?: string;
  supportWhatsapp?: string;
  supportEmail?: string;
  supportAddress?: string;
  // Multi-currency base + USD/EUR rates
  platformExchangeRates?: PlatformExchangeRates;
  // Admin direct USD/Zelle commission account ("Tarjeta CLÁSICA" in Cuba)
  adminUsdCommissionAccount?: AdminUsdCommissionAccount;
  // Shareholder receiving bank account (non-sensitive store-facing projection)
  shareholderModeEnabled?: boolean;
  activeReceivingAccount?: ActiveReceivingAccount | null;
  // Admin / Platform selectable social profiles (used in launch scripts & daily product promoter)
  socialProfiles?: SocialProfileEntry[];
}

export type StoreSubscriptionPlan = 'trial' | 'fundador' | 'estandar' | 'pro' | 'diaspora';
export type StoreSubscriptionStatus = 'trial' | 'pending_verification' | 'active' | 'past_due' | 'expired';
export type StoreSubscriptionCycle = 'monthly' | 'annual';
export type StoreSubscriptionPaymentMethod = 'transfermovil' | 'enzona' | 'zelle' | 'cash' | 'bank_transfer' | 'usd_card';

export interface StoreSubscriptionPendingPayment {
  planId: Exclude<StoreSubscriptionPlan, 'trial'>;
  cycle: StoreSubscriptionCycle;
  method: StoreSubscriptionPaymentMethod;
  reference: string;
  amountCUP: number;
  amountUSD: number;
  currency: 'CUP' | 'USD';
  notes?: string;
  reportedAt: number;
  reportedBy?: string;
}

export interface StoreSubscriptionHistoryEntry {
  id: string;
  action: 'approved' | 'rejected' | 'assigned' | 'concession';
  planId: StoreSubscriptionPlan;
  cycle: StoreSubscriptionCycle;
  method?: string;
  reference?: string;
  amountCUP?: number;
  amountUSD?: number;
  durationDays?: number;
  notes?: string;
  verifiedBy?: string;
  verifiedAt: number;
}

export interface StoreCommissionPendingPayment {
  amountCUP: number;
  method: StoreSubscriptionPaymentMethod;
  reference: string;
  notes?: string;
  reportedAt: number;
  reportedBy?: string;
}

export interface StoreCommissionHistoryEntry {
  id: string;
  action: 'approved' | 'rejected' | 'settled' | 'waived' | 'concession';
  amountCUP?: number;
  method?: string;
  reference?: string;
  notes?: string;
  graceUntil?: number | null;
  recordedBy?: string;
  recordedAt: number;
}

export interface StoreSettings {
  name?: string;
  description: string;
  logo?: string;
  banner?: string | null;
  storeImage?: string | null;
  phone?: string;
  whatsappNumber?: string;
  telegramUsername?: string;
  address?: string;
  email?: string;
  openingHours?: string;
  minOrderAmount?: number;
  deliveryFee?: number;
  deliveryFeePerKm?: number;
  freeDeliveryThreshold?: number;
  activePaymentMethods?: ('cash' | 'transfer' | 'zelle' | string)[];
  mainCurrency?: Currency;
  enabledCurrencies?: Currency[];
  exchangeRates?: Record<string, number>;
  cupPaymentInstructions?: string;
  mlcPaymentInstructions?: string;
  zelleInstructions?: string;
  zelleAccount?: string;
  transferInstructions?: string;
  cashInstructions?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
  };
  policies?: {
    shippingPolicy?: string;
    returnPolicy?: string;
    privacyPolicy?: string;
  };
  lowStockThreshold?: number;
  loyaltyConfig?: {
    enabled: boolean;
    pointsPer100CUP: number;
    cupValuePerPoint: number;
    maxRedeemPercent?: number;
  };
  suggestedBundles?: {
    id: string;
    title: string;
    description?: string;
    productIds: string[];
    triggerProductIds?: string[];
    suggestedProductIds?: string[];
    active?: boolean;
  }[];
  affiliateSystemEnabled?: boolean;
  affiliateMode?: 'recommendation' | 'direct_sale';
  defaultCommissionType?: 'percentage' | 'fixed';
  defaultCommissionRate?: number;
  commissionRate?: number;
  homeDeliveryEnabled?: boolean;
  homeDeliveryPlaces?: string;
  homeDeliveryPrice?: number;
  homeDeliveryPriceType?: string;
  homeDeliveryZones?: any[];
  homeDeliveryBasePrice?: number;
  homeDeliveryPricePerKm?: number;
  homeDeliveryMinDistance?: number;
  homeDeliveryMaxDistance?: number;
  protectedMarginEnabled?: boolean;
  defaultProfitMargin?: number; // Target protected profit margin percentage across the store (e.g. 30%, max 50%)
  minProfitMargin?: number; // Minimum security profit margin floor (e.g. 15%, max 50%)
  defaultCeilingMarginPercent?: number; // Target margin percentage for calculating suggested ceiling price (e.g. 40%)
  marginCalculationMode?: 'margin' | 'markup'; // 'margin' = (Price - Cost) / Price, 'markup' = (Price - Cost) / Cost
  autoApplyProtectedPrice?: boolean;
  thermalPaperWidth?: '58mm' | '80mm';
  thermalFooterMessage?: string;
  thermalTaxId?: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string; // unique identifier for URL
  description: string;
  logo?: string;
  banner?: string;
  storeImage?: string | null;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  location: {
    province: string;
    municipality: string;
    locality: string;
    address?: string;
    coordinates?: { lat: number; lng: number };
  };
  commissionRate?: number; // override default if present
  active: boolean;
  launchedAt?: number | null;
  status?: 'active' | 'suspended' | 'disabled';
  suspensionReason?: string;
  statusUpdatedAt?: number;
  featured: boolean;
  isVerified?: boolean;
  isTrial?: boolean;
  trialEndsAt?: number;
  subscriptionPlan?: StoreSubscriptionPlan;
  subscriptionStatus?: StoreSubscriptionStatus;
  subscriptionCycle?: StoreSubscriptionCycle;
  subscriptionPriceCUP?: number;
  subscriptionPriceUSD?: number;
  subscriptionStartedAt?: number;
  subscriptionExpiresAt?: number;
  subscriptionPaymentPending?: StoreSubscriptionPendingPayment | null;
  subscriptionHistory?: StoreSubscriptionHistoryEntry[];
  planGraceUntil?: number | null;
  planGraceReason?: string;
  planDiscountPercent?: number;
  planConcessionNote?: string;
  founderLegacy?: boolean;
  founderEnrolledAt?: number;
  founderProBonusEndsAt?: number;
  lastExpiryAlertAt?: number;
  lastExpiryAlertChannel?: 'whatsapp' | 'sms';
  settledCommissionCUP?: number;
  settledCommissionMLC?: number;
  commissionWaivedCUP?: number;
  commissionGraceUntil?: number | null;
  commissionAgreementNote?: string;
  commissionMaxDays?: number | null; // per-store override for max days since last commission settlement
  commissionAlertThresholdCUP?: number | null; // per-store override for pending CUP threshold
  commissionPaymentPending?: StoreCommissionPendingPayment | null;
  commissionHistory?: StoreCommissionHistoryEntry[];
  lastCommissionAlertAt?: number;
  lastCommissionAlertChannel?: 'whatsapp' | 'sms';
  lastSettlementDate?: number;
  lastSettlementNotes?: string;
  promotedAt?: number;
  createdAt: number;
  updatedAt?: number;
  settings: StoreSettings;
  rating?: number;
  reviewCount?: number;
}

export interface StoreCoupon {
  id: string;
  storeId: string;
  code: string;
  discountType: 'percentage' | 'fixed_cup' | 'fixed_mlc';
  discountValue: number;
  description?: string;
  minPurchaseCUP?: number;
  minPurchaseMLC?: number;
  active: boolean;
  maxUses?: number;
  usedCount?: number;
  expiresAt?: number | null;
  createdAt: number;
}

export type Currency = 'CUP' | 'MLC' | 'USD' | 'EUR' | 'ZELLE' | 'DOP' | 'UYU' | 'MXN' | 'COP' | 'ARS' | 'GYD';

export interface WholesaleTier {
  id: string;
  minPackages: number; // minimum number of packages (e.g., 1, 10, 30)
  pricePerUnit: number; // unit price for this volume level
}

export interface CartItem {
  productId: string;
  storeId: string;
  name: string;
  price: number;
  currency: Currency;
  quantity: number;
  optionId?: string;
  packagingName?: string;
  packagingQuantity?: number;
  image?: string;
  originalPrice?: number;
  promoPrice?: number;
  promoBadge?: string;
  promoType?: string;
  isTwoForOne?: boolean;
  isThreeForTwo?: boolean;
  wholesaleTiers?: WholesaleTier[];
  baseWholesaleTiers?: WholesaleTier[];
  allPackagingOptions?: PackagingOption[];
  appliedTierSource?: 'pack' | 'base' | 'none';
  selectedTierIndex?: number;
  effectiveUnitPrice?: number;
  wholesaleSavings?: number;
  activePackagingUnits?: number;
  bulkTierDiscountPercent?: number;
  affiliateCode?: string;
  totalProductUnitsInCart?: number;
  discountStepAmount?: number;
}

export interface PackagingOption {
  id: string;
  name: string; // e.g., "Caja"
  quantity: number; // units per package (e.g., 24) or units per parent package
  active: boolean;
  parentPackId?: string; // Optional: ID of another packaging this one is based on
  targetProfitMargin?: number; // percentage of the gap to keep as profit (e.g., 70)
  wholesaleTiers: WholesaleTier[];
}

export interface MasterCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  suggestedKeywords: string[];
  sortOrder: number;
  isActive: boolean;
  itemCount?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface Category {
  id: string;
  storeId: string;
  name: string;
  description: string;
  createdAt: number;
  icon?: string;
  color?: string;
  isPlatformStandard?: boolean;
  platformCategoryId?: string;
  masterCategoryId?: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  description: string;
  price: number; // base market/retail price per unit
  cost: number;  // unit cost
  currency: Currency;
  category: string;
  masterCategoryId?: string;
  stock: number; // total units in stock
  image?: string;
  imageUrl?: string;
  images?: string[];
  active: boolean;
  expiryDate?: string; // YYYY-MM-DD
  brand?: string;
  weightContent?: string;
  ingredients?: string;
  nutritionInfo?: string;
  sku?: string;
  createdAt: number;
  wholesaleTiers?: WholesaleTier[];
  packagingOptions?: PackagingOption[];
  rating?: number; // Average rating (e.g., 4.5)
  reviewCount?: number; // Total number of reviews
  affiliateCommissionType?: 'percentage' | 'fixed'; // custom override per product
  affiliateCommissionRate?: number; // percentage value or fixed CUP amount
  updatedAt?: number;
  stockType?: 'own' | 'consignment';
  supplierId?: string;
  supplierName?: string;
  consignmentAgreedCost?: number;
  consignmentPaidUnits?: number;
  consignmentSoldUnits?: number;
  lotNumber?: string;
  baseCost?: number;
  proratedFreight?: number;
  isSlowMover?: boolean;
  ceilingPrice?: number; // Propuesta de precio tope superior
  protectedMargin?: number; // Margen protegido de seguridad (hasta un 50%)
  targetProfitMargin?: number; // Custom profit margin % for this individual product
  minProfitMargin?: number; // Minimum floor margin % for this product
  customMarginEnabled?: boolean; // whether individual product override is active
  minDiscountStepPercent?: number; // Compatibilidad previa
  discountStepAmount?: number; // Salto personalizado de descuento entre escalas (rango de 1.00 a 5.00 en moneda)
  specialOffer?: {
    isActive: boolean;
    type: 'none' | 'slow_moving' | 'near_expiry' | 'clearance';
    targetMarginLevel?: 'conservative' | 'moderate' | 'near_floor' | 'exact_floor';
    offerPrice: number;
    offerMarginPercent: number;
    discountPercent: number;
    badgeLabel: string;
    badgeColor: 'amber' | 'rose' | 'purple' | 'emerald';
    expiryDate?: string;
    notes?: string;
  };
}

export interface InventoryLotItem {
  productId: string;
  productName: string;
  units: number;
  baseCostPerUnit: number;
  proratedFreightPerUnit: number;
  finalCostPerUnit: number;
  retailPrice: number;
  subtotalCost: number;
}

export interface InventoryLot {
  id: string;
  storeId: string;
  lotNumber: string;
  date: string;
  supplierId?: string;
  supplierName: string;
  stockType: 'own' | 'consignment';
  totalFreightCUP: number;
  notes?: string;
  items: InventoryLotItem[];
  totalUnits: number;
  totalPurchaseCostCUP: number;
  totalCostWithFreightCUP: number;
  paymentStatus: 'pending' | 'partially_paid' | 'paid';
  paidAmountCUP?: number;
  createdAt: number;
}

export interface ConsignmentSettlement {
  id: string;
  storeId: string;
  supplierId: string;
  supplierName: string;
  productId: string;
  productName: string;
  unitsSold: number;
  unitCostAgreed: number;
  totalToPayCUP: number;
  settlementDate: string;
  status: 'pending' | 'paid';
  paidAt?: number;
}

export interface SupplierPayable {
  id: string;
  storeId: string;
  supplierId: string;
  supplierName: string;
  lotId?: string;
  lotNumber?: string;
  stockType: 'own' | 'consignment';
  concept: string;
  totalDueCUP: number;
  paidAmountCUP: number;
  balanceDueCUP: number;
  dueDate?: string;
  status: 'pending' | 'partially_paid' | 'paid';
  createdAt: number;
}

export interface Review {
  id: string;
  productId: string;
  storeId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: number | any;
  verifiedPurchase?: boolean;
  storeResponse?: {
    comment: string;
    createdAt: number | any;
  };
}

export interface StoreReview {
  id: string;
  storeId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: number | any;
  verifiedPurchase?: boolean;
  tags?: string[];
  likes?: number;
  storeResponse?: {
    comment: string;
    createdAt: number | any;
  };
}

export interface Supplier {
  id: string;
  storeId: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  address?: string;
  imageUrl?: string;
  categories?: string[]; // IDs of categories they supply
  notes?: string;
  active: boolean;
  createdAt: number;
  totalOrders?: number;
  totalSpentCUP?: number;
  totalSpentMLC?: number;
  lastPurchaseAt?: any;
  tier?: 'Bronce' | 'Plata' | 'Oro' | 'VIP';
}

export interface OrderItem {
  productId: string;
  storeId: string;
  name: string;
  price: number; // price per package unit
  currency: Currency;
  quantity: number; // quantity of packages
  packagingName?: string; // e.g., "Paquete x6"
  packagingQuantity?: number; // units per package (e.g. 6)
  category?: string;
  image?: string;
}

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'shipped' 
  | 'delivered' 
  | 'cancelled'
  | 'pendiente'
  | 'preparando'
  | 'en_camino'
  | 'entregado'
  | 'cancelado';

export interface InventoryEntry {
  id: string;
  storeId: string;
  productId: string;
  productName: string;
  quantity: number; // quantity in format
  formatName: string; // e.g. "Caja"
  multiplier: number; // units per format
  totalUnits: number; // quantity * multiplier
  type: 'in' | 'out' | 'adjustment';
  notes?: string;
  createdAt: number;
  cost?: number;
  currency?: Currency;
  adjustmentDirection?: 'up' | 'down';
}

export interface PriceHistory {
  id: string;
  storeId: string;
  productId: string;
  oldPrice: number;
  newPrice: number;
  oldCost: number;
  newCost: number;
  currency: Currency;
  reason?: string;
  createdAt: any; // serverTimestamp
}

export interface Order {
  id: string;
  orderNumber?: string;
  storeId: string;
  storeName?: string;
  storeSlug?: string;
  userId?: string | null;
  userEmail?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  subtotalCUP?: number;
  subtotalMLC?: number;
  discountCUP?: number;
  discountMLC?: number;
  couponCode?: string | null;
  totalCUP: number;
  totalMLC: number;
  total?: number;
  paymentCurrency?: Currency;
  convertedTotal?: number;
  appliedExchangeRate?: number;
  loyaltyPointsUsed?: number;
  loyaltyDiscountCUP?: number;
  loyaltyPointsEarned?: number;
  status: OrderStatus;
  trackingHistory?: { status: OrderStatus; timestamp: number; note?: string }[];
  createdAt: any;
  paymentMethod: string;
  notes?: string;
  commissionPaid?: boolean;
  commissionAmount?: number;
  deliveryMethod?: string;
  deliveryCost?: any;
  deliveryZoneName?: string | null;
  deliveryZoneId?: string | null;
  deliveryCostCurrency?: string;
  deliveryPricingMode?: string | null;
  deliveryDistanceKm?: number | null;
  deliveryBasePrice?: number | null;
  deliveryPricePerKm?: number | null;
  deliveryBreakdownText?: string | null;
  customerCoordinates?: { lat: number; lng: number } | null;
  managerName?: string;
  managerPhone?: string;
  referralCode?: string | null;
  affiliateMode?: string;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  address: string;
  municipality?: string;
  province?: string;
  email?: string;
  updatedAt: number;
}

export interface Affiliate {
  id: string;
  storeId: string;
  name: string;
  code: string;
  phone: string;
  email?: string;
  type: 'recommendation' | 'direct_sale' | 'street_vendor';
  active: boolean;
  commissionType?: 'percentage' | 'fixed' | 'per_product';
  commissionRate?: number;
  totalSales: number;
  totalOrdersCount?: number;
  commissionEarned: number;
  commissionPaid?: number;
  balancePending?: number;
  paymentDetails?: string;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface AffiliatePayout {
  id: string;
  storeId: string;
  affiliateId: string;
  affiliateName: string;
  affiliateCode: string;
  amountCUP: number;
  amountMLC?: number;
  paymentMethod: 'transfermovil' | 'enzona' | 'cash' | 'store_credit';
  transactionReference?: string;
  notes?: string;
  createdAt: any;
  createdBy?: string;
}

export interface DailyClose {
  id: string;
  storeId: string;
  closedAt: any;
  closedBy: string;
  totalSalesCUP: number;
  totalSalesMLC: number;
  ordersCount: number;
  notes: string;
  cashCUP?: number;
  transferCUP?: number;
  salesUSD?: number;
  salesEUR?: number;
  salesZelle?: number;
  totalCostCUP?: number;
  grossMarginCUP?: number;
  commissionCUP?: number;
  netProfitCUP?: number;
  pendingPayablesCUP?: number;
  pendingOrdersCount?: number;
  completedOrdersCount?: number;
  cancelledOrdersCount?: number;
  shippedOrdersCount?: number;
  confirmedOrdersCount?: number;
  orderIdsClosed?: string[];
}

export interface CommissionPayment {
  id: string;
  storeId: string;
  amountCUP: number;
  amountMLC: number;
  recordedAt: any;
  recordedBy: string;
  notes: string;
}

export interface MediaAsset {
  id: string;
  storeId?: string;
  url: string;
  filename: string;
  category?: string; // e.g. "Productos", "Banners & Logos", "Ofertas", "General"
  tags?: string[];
  sizeBytes?: number;
  usageCount?: number;
  createdAt?: any;
  createdBy?: string;
  usedInProductsCount?: number;
}

export type PromotionType = 'percentage' | 'fixed_discount' | '2x1' | '3x2' | 'flash_sale';

export interface Promotion {
  id: string;
  storeId: string;
  name: string;
  type: PromotionType;
  value?: number; // e.g. 15 for 15% discount, or 50 for 50 CUP off
  description?: string;
  targetProductIds: string[]; // ['all'] or specific product IDs
  startDate: string; // YYYY-MM-DD or ISO
  endDate: string; // YYYY-MM-DD or ISO
  active: boolean;
  bannerText?: string;
  badgeColor?: 'amber' | 'emerald' | 'rose' | 'indigo' | 'cyan';
  minQuantity?: number;
  createdAt: any;
  updatedAt?: any;
}

export type MasterInstanceStatus = 'live' | 'preview' | 'planned';

export interface MasterInstance {
  id: string;
  name: string;
  countryCode: CountryCode;
  baseUrl?: string;
  firebaseProjectId?: string;
  status: MasterInstanceStatus;
  shareholderName?: string;
  notes?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface MasterInstanceSummary {
  brandName: string;
  countryCode: CountryCode;
  countryName: string;
  baseCurrency: Currency;
  usdRate: number;
  eurRate: number;
  usingOriginalCubaDb: boolean;
  firebaseProjectId: string;
  shareholderModeEnabled: boolean;
  masterSyncConfigured: boolean;
  storesCount: number;
  activeStoresCount: number;
  ordersCount: number;
  totalSalesBase: number;
  totalSalesUSD: number;
  totalSalesEUR: number;
  settledCommissionsBase: number;
  waivedCommissionsBase: number;
  pendingCommissionsBase: number;
  estimatedMrrBase: number;
  estimatedMrrUSD: number;
  estimatedMrrEUR: number;
  pendingDueAdminUSD?: number;
  pendingDueAdminEUR?: number;
  timestamp: number;
}

export interface MasterProbeResult {
  ok: boolean;
  healthOk: boolean;
  summaryOk: boolean;
  latencyMs: number;
  checkedAt: number;
  summary?: MasterInstanceSummary;
  error?: string;
  summaryHint?: string;
}
