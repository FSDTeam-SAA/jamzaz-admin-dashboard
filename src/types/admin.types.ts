/**
 * Admin dashboard types (mirror the API responses).
 */

import type { UserStatus } from "@/types/auth.types";

export type PlanId = "basic" | "basic_addon";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "trialing" | "active" | "cancelled" | "expired";
export type UsageLevel = "high" | "medium" | "low";
export type Marketplace = "amazon" | "ebay" | "walmart";
export type RevenueRange = "daily" | "weekly" | "monthly" | "yearly";

export interface StatCardData {
  total: number;
  changePct: number;
  changeLabel: string;
  sparkline: number[];
}

export interface AdminStats {
  revenue: StatCardData & { currency: string };
  products: StatCardData;
  clicks: StatCardData;
}

export interface RevenueTrend {
  range: RevenueRange;
  currency: string;
  total: number;
  points: { label: string; date: string; value: number }[];
}

export interface UsersChart {
  months: number;
  rangeLabel: string;
  total: number;
  points: { label: string; date: string; count: number; changePct: number }[];
}

export interface RecentActivityItem {
  id: string;
  action: string;
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  plan: PlanId | null;
  planLabel: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  lastLoginAt: string | null;
  usage: UsageLevel;
  activityCount: number;
}

export interface AdminProductRow {
  id: string;
  name: string;
  category: string | null;
  marketplace: Marketplace;
  platform: string;
  image: string | null;
  isEdited: boolean;
  price: number | null;
  currency: string | null;
  rating: number | null;
  reviewCount: number | null;
  trendScore: number;
  lastSeenAt: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  /** Inactive categories are skipped by the 48-hour refresh and hidden from users. */
  active: boolean;
  productCount?: number;
}

// --- Data refresh (every 48 hours) ------------------------------------------------

export type RefreshStatus = "running" | "success" | "partial" | "failed";

export interface RefreshRun {
  id: string;
  status: RefreshStatus;
  trigger: "schedule" | "manual" | "script";
  provider: string | null;
  startedAt: string;
  finishedAt: string | null;
  durationSeconds: number | null;
  stats: { marketplace: Marketplace; lists: number; products: number; failedLists: number }[];
  errors: { marketplace?: string; category?: string; message: string }[];
  errorCount: number;
}

export interface RefreshOverview {
  provider: string;
  isDemoData: boolean;
  schedulerOn: boolean;
  running: RefreshRun | null;
  lastSuccess: RefreshRun | null;
  nextRefreshAt: string | null;
  recent: RefreshRun[];
}

export interface AdminSubscriptionRow {
  id: string;
  userId: string | null;
  name: string;
  email: string | null;
  plan: PlanId;
  planLabel: string;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string | null;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
}

/** Terms & Conditions and Privacy Policy, edited on the Website Pages screen. */
export type LegalPageKey = "terms" | "privacy";

export interface LegalPage {
  key: LegalPageKey;
  title: string;
  summary: string;
  /** Cleaned HTML from the rich-text editor. */
  content: string;
  /** null = the built-in text, nobody has saved this page yet. */
  updatedAt: string | null;
  updatedBy: { name: string; email: string } | null;
}

export interface SaveLegalPageInput {
  title: string;
  summary: string;
  content: string;
}

export type ProductSort = "trend" | "newest" | "price_high" | "price_low" | "name";

export interface ProductListParams extends ListParams {
  marketplace?: "amazon" | "ebay" | "walmart";
  category?: string;
  edited?: "yes" | "no";
  sort?: ProductSort;
}

export type ContactStatus = "new" | "read" | "replied";

export interface ContactMessage {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  message: string;
  status: ContactStatus;
  createdAt: string;
}
