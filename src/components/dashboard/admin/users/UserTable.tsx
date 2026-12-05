"use client";

import { Ban, CircleSlash } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatTimeAgo } from "@/lib/format";
import type { AdminUserRow, UsageLevel } from "@/types/admin.types";

const HEADERS = ["User", "Email", "Status", "Subscription", "Last Login", "Usage", "Action"];

const USAGE: Record<UsageLevel, { label: string; dot: string }> = {
  high: { label: "High", dot: "bg-[#22C55E]" },
  medium: { label: "Medium", dot: "bg-[#F97316]" },
  low: { label: "Low", dot: "bg-[#EF4444]" },
};

function UserStatusBadge({ status }: { status: AdminUserRow["status"] }) {
  const active = status === "active";
  return (
    <span
      className={cn(
        "inline-flex rounded-md border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide",
        active
          ? "border-[#00EAFF]/70 bg-[#00EAFF]/10 text-[#00EAFF] shadow-[0_0_10px_rgba(0,234,255,0.45)]"
          : "border-[#FD0053]/70 bg-[#FD0053]/10 text-[#FD0053] shadow-[0_0_10px_rgba(253,0,83,0.45)]",
      )}
    >
      {active ? "Active" : "Suspended"}
    </span>
  );
}

function Usage({ level }: { level: UsageLevel }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-gray-300">
      <span className={cn("size-1.5 rounded-full", USAGE[level].dot)} aria-hidden />
      {USAGE[level].label}
    </span>
  );
}

function BanToggle({ user, onToggle }: { user: AdminUserRow; onToggle: (user: AdminUserRow) => void }) {
  const banned = user.status === "suspended";
  return (
    <button
      type="button"
      onClick={() => onToggle(user)}
      aria-label={`${banned ? "Unban" : "Ban"} ${user.name}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm font-medium transition hover:bg-white/5",
        banned ? "text-[#7CFC00]" : "text-[#FD0053]",
      )}
    >
      {banned ? <CircleSlash className="size-4" /> : <Ban className="size-4" />}
      {banned ? "Unban" : "Ban"}
    </button>
  );
}

interface UserTableProps {
  users: AdminUserRow[];
  isLoading: boolean;
  onToggleBan: (user: AdminUserRow) => void;
}

export function UserTable({ users, isLoading, onToggleBan }: UserTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5" aria-hidden>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-10 animate-pulse rounded-lg bg-white/5" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return <p className="px-6 py-14 text-center text-sm text-gray-400">No users found.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] text-left">
          <thead className="border-b border-[#00EAFF]/60 bg-[#0F2426]/70">
            <tr>
              {HEADERS.map((header) => (
                <th key={header} scope="col" className="whitespace-nowrap px-5 py-4 text-sm font-semibold tracking-[0.12em] text-[#00EAFF]">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                <td className="whitespace-nowrap px-5 py-5 text-sm font-bold tracking-wide text-white">{user.name}</td>
                <td className="whitespace-nowrap px-5 py-5 text-xs tracking-wide text-gray-200">{user.email}</td>
                <td className="px-5 py-5">
                  <UserStatusBadge status={user.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-5 text-xs tracking-wide text-gray-400">
                  {user.planLabel ?? "No plan"}
                </td>
                <td className="whitespace-nowrap px-5 py-5 text-xs tracking-wide text-gray-400">
                  {formatTimeAgo(user.lastLoginAt)}
                </td>
                <td className="px-5 py-5">
                  <Usage level={user.usage} />
                </td>
                <td className="px-5 py-5">
                  <BanToggle user={user} onToggle={onToggleBan} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className="divide-y divide-white/5 md:hidden">
        {users.map((user) => (
          <li key={user.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-bold text-white">{user.name}</p>
                <p className="truncate text-xs text-gray-300">{user.email}</p>
              </div>
              <UserStatusBadge status={user.status} />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <dt className="text-gray-500">Plan</dt>
                <dd className="text-gray-300">{user.planLabel ?? "No plan"}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Last login</dt>
                <dd className="text-gray-300">{formatTimeAgo(user.lastLoginAt)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Usage</dt>
                <dd>
                  <Usage level={user.usage} />
                </dd>
              </div>
            </dl>
            <BanToggle user={user} onToggle={onToggleBan} />
          </li>
        ))}
      </ul>
    </>
  );
}
