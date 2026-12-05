/**
 * Admin Service — every call requires an admin session.
 */

import api from "@/lib/api";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type {
  AdminProductRow,
  AdminStats,
  AdminSubscriptionRow,
  AdminUserRow,
  Category,
  ContactMessage,
  ContactStatus,
  LegalPage,
  LegalPageKey,
  ProductListParams,
  SaveLegalPageInput,
  ListParams,
  PlanId,
  RecentActivityItem,
  RefreshOverview,
  RevenueRange,
  RevenueTrend,
  SubscriptionStatus,
  UsersChart,
} from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";
import type { ContentKey, SiteContentMap, SiteContentResponse } from "@/types/content.types";

/** Drops empty values so the URL stays clean (and "all" never reaches the API). */
function cleanParams(params: object) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "" && value !== "all"),
  );
}

export const adminService = {
  getStats: async () => (await api.get<ApiResponse<AdminStats>>("/admin/stats")).data.data,

  getRevenueTrend: async (range: RevenueRange) =>
    (await api.get<ApiResponse<RevenueTrend>>("/admin/revenue-trend", { params: { range } })).data.data,

  getUsersChart: async (months: number) =>
    (await api.get<ApiResponse<UsersChart>>("/admin/users-chart", { params: { months } })).data.data,

  getRecentActivity: async (days: number, limit = 6) =>
    (await api.get<ApiResponse<RecentActivityItem[]>>("/admin/recent-activity", { params: { days, limit } })).data
      .data,

  getUsers: async (params: ListParams & { status?: UserStatus }) =>
    (await api.get<PaginatedResponse<AdminUserRow>>("/admin/users", { params: cleanParams(params) })).data,

  banUser: async (id: string) => (await api.patch<ApiResponse<{ id: string; status: UserStatus }>>(`/admin/users/${id}/ban`)).data,

  unbanUser: async (id: string) =>
    (await api.patch<ApiResponse<{ id: string; status: UserStatus }>>(`/admin/users/${id}/unban`)).data,

  getProducts: async (params: ProductListParams) =>
    (await api.get<PaginatedResponse<AdminProductRow>>("/admin/products", { params: cleanParams(params) })).data,

  updateProduct: async (id: string, body: { name: string; category: string }) =>
    (await api.patch<ApiResponse<AdminProductRow>>(`/admin/products/${id}`, body)).data,

  getCategories: async () => (await api.get<ApiResponse<Category[]>>("/admin/categories")).data.data,

  createCategory: async (name: string) => (await api.post<ApiResponse<Category>>("/admin/categories", { name })).data,

  updateCategory: async (id: string, body: { name?: string; active?: boolean }) =>
    (await api.patch<ApiResponse<Category>>(`/admin/categories/${id}`, body)).data,

  getRefreshStatus: async () => (await api.get<ApiResponse<RefreshOverview>>("/admin/refresh")).data.data,

  startRefresh: async () => (await api.post<ApiResponse<{ started: boolean }>>("/admin/refresh")).data,

  getSubscriptions: async (params: ListParams & { plan?: PlanId; status?: SubscriptionStatus }) =>
    (await api.get<PaginatedResponse<AdminSubscriptionRow>>("/admin/subscriptions", { params: cleanParams(params) }))
      .data,

  getLegalPage: async (key: LegalPageKey) => (await api.get<ApiResponse<LegalPage>>(`/admin/pages/${key}`)).data.data,

  saveLegalPage: async (key: LegalPageKey, body: SaveLegalPageInput) =>
    (await api.put<ApiResponse<LegalPage>>(`/admin/pages/${key}`, body)).data,

  getMessages: async (params: ListParams & { status?: ContactStatus }) =>
    (await api.get<PaginatedResponse<ContactMessage> & { pagination: { unread: number } }>("/admin/messages", { params: cleanParams(params) })).data,

  setMessageStatus: async (id: string, status: ContactStatus) =>
    (await api.patch<ApiResponse<ContactMessage>>(`/admin/messages/${id}`, { status })).data,

  deleteMessage: async (id: string) => (await api.delete<ApiResponse<null>>(`/admin/messages/${id}`)).data,

  getSiteContent: async <K extends ContentKey>(key: K) =>
    (await api.get<ApiResponse<SiteContentResponse<K>>>(`/admin/content/${key}`)).data.data,

  saveSiteContent: async <K extends ContentKey>(key: K, data: SiteContentMap[K]) =>
    (await api.put<ApiResponse<SiteContentResponse<K>>>(`/admin/content/${key}`, { data })).data,

  resetSiteContent: async <K extends ContentKey>(key: K) =>
    (await api.delete<ApiResponse<SiteContentResponse<K>>>(`/admin/content/${key}`)).data,
};
