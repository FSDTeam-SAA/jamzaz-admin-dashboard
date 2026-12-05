/**
 * React Query hooks for the admin dashboard.
 */

"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api";
import { adminService } from "@/services/admin.service";
import type { ContentKey, SiteContentMap } from "@/types/content.types";
import type { ContactStatus, LegalPageKey, ListParams, PlanId, ProductListParams, RevenueRange, SaveLegalPageInput, SubscriptionStatus } from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  revenueTrend: (range: RevenueRange) => [...adminKeys.all, "revenue-trend", range] as const,
  usersChart: (months: number) => [...adminKeys.all, "users-chart", months] as const,
  recentActivity: (days: number) => [...adminKeys.all, "recent-activity", days] as const,
  users: (params: object) => [...adminKeys.all, "users", params] as const,
  products: (params: object) => [...adminKeys.all, "products", params] as const,
  categories: () => [...adminKeys.all, "categories"] as const,
  subscriptions: (params: object) => [...adminKeys.all, "subscriptions", params] as const,
  refresh: () => [...adminKeys.all, "refresh"] as const,
  legalPage: (key: LegalPageKey) => [...adminKeys.all, "legal-page", key] as const,
  messages: (params: object) => [...adminKeys.all, "messages", params] as const,
  content: (key: ContentKey) => [...adminKeys.all, "content", key] as const,
};

// Admin data should be fresh when navigating between pages.
const FRESH = { staleTime: 30 * 1000 };

export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats(), queryFn: adminService.getStats, ...FRESH });
}

export function useRevenueTrend(range: RevenueRange) {
  return useQuery({
    queryKey: adminKeys.revenueTrend(range),
    queryFn: () => adminService.getRevenueTrend(range),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useUsersChart(months: number) {
  return useQuery({
    queryKey: adminKeys.usersChart(months),
    queryFn: () => adminService.getUsersChart(months),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useRecentActivity(days: number) {
  return useQuery({
    queryKey: adminKeys.recentActivity(days),
    queryFn: () => adminService.getRecentActivity(days),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useAdminUsers(params: ListParams & { status?: UserStatus }) {
  return useQuery({
    queryKey: adminKeys.users(params),
    queryFn: () => adminService.getUsers(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useAdminProducts(params: ProductListParams) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: () => adminService.getProducts(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useCategories() {
  return useQuery({ queryKey: adminKeys.categories(), queryFn: adminService.getCategories, staleTime: 5 * 60 * 1000 });
}

export function useAdminSubscriptions(params: ListParams & { plan?: PlanId; status?: SubscriptionStatus }) {
  return useQuery({
    queryKey: adminKeys.subscriptions(params),
    queryFn: () => adminService.getSubscriptions(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useSetUserBanned() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, banned }: { id: string; banned: boolean }) =>
      banned ? adminService.banUser(id) : adminService.unbanUser(id),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, category }: { id: string; name: string; category: string }) =>
      adminService.updateProduct(id, { name, category }),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => adminService.createCategory(name),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message || "Category added");
      queryClient.invalidateQueries({ queryKey: adminKeys.categories() });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; name?: string; active?: boolean }) => adminService.updateCategory(id, body),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message || "Category saved");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

/** Refresh status; polls every 3 s while a refresh is running. */
export function useRefreshStatus() {
  return useQuery({
    queryKey: adminKeys.refresh(),
    queryFn: adminService.getRefreshStatus,
    staleTime: 10 * 1000,
    refetchInterval: (query) => (query.state.data?.running ? 3000 : false),
  });
}

export function useStartRefresh() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminService.startRefresh,
    retry: false,
    onSuccess: () => {
      toast.success("Refresh started", { description: "This page updates by itself when it is done." });
      queryClient.invalidateQueries({ queryKey: adminKeys.refresh() });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useLegalPage(key: LegalPageKey) {
  return useQuery({ queryKey: adminKeys.legalPage(key), queryFn: () => adminService.getLegalPage(key), staleTime: 60 * 1000 });
}

export function useSaveLegalPage(key: LegalPageKey) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SaveLegalPageInput) => adminService.saveLegalPage(key, body),
    retry: false,
    onSuccess: (response) => {
      toast.success("Saved. The website shows the new text within a minute.");
      queryClient.setQueryData(adminKeys.legalPage(key), response.data);
    },
  });
}

/** Contact page messages. New ones arrive live (see RealtimeProvider). */
export function useContactMessages(params: ListParams & { status?: ContactStatus }) {
  return useQuery({
    queryKey: adminKeys.messages(params),
    queryFn: () => adminService.getMessages(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useSetMessageStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactStatus }) => adminService.setMessageStatus(id, status),
    retry: false,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "messages"] }),
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteMessage(id),
    retry: false,
    onSuccess: () => {
      toast.success("Message deleted");
      queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "messages"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

/** About page / FAQ text. */
export function useSiteContent<K extends ContentKey>(key: K) {
  return useQuery({ queryKey: adminKeys.content(key), queryFn: () => adminService.getSiteContent(key), staleTime: 60 * 1000 });
}

export function useSaveSiteContent<K extends ContentKey>(key: K) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SiteContentMap[K]) => adminService.saveSiteContent(key, data),
    retry: false,
    onSuccess: (response) => {
      toast.success("Saved. The website shows the new text within a minute.");
      queryClient.setQueryData(adminKeys.content(key), response.data);
    },
  });
}

export function useResetSiteContent<K extends ContentKey>(key: K) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminService.resetSiteContent(key),
    retry: false,
    onSuccess: (response) => {
      toast.success("Back to the starter text");
      queryClient.setQueryData(adminKeys.content(key), response.data);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
