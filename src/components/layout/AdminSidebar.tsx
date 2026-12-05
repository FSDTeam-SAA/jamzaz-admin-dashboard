"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, X } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { ADMIN_NAV_GROUPS, type AdminNavGroup, type AdminNavItem } from "./AdminNavItem";

interface AdminSidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

interface NavListProps {
  groups: AdminNavGroup[];
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

// Declared outside AdminSidebar so it's a stable component reference across
// renders (defining it inline would remount the whole list on every render).
function NavList({ groups, pathname, mobile = false, onNavigate }: NavListProps) {
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="space-y-6">
      {groups.map((group, i) => (
        <div key={group.title ?? i}>
          {group.title && (
            <p className="mb-2 px-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">{group.title}</p>
          )}
          <ul className="space-y-1">
            {group.items.map((item: AdminNavItem) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => mobile && onNavigate?.()}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 border-2 ${
                      active
                        ? "border-[#00EAFF] text-[#00EAFF] bg-[#00EAFF]/5 shadow-[0_0_18px_rgba(0,234,255,0.25)]"
                        : "border-transparent text-gray-200 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon size={20} className={active ? "drop-shadow-[0_0_8px_rgba(0,234,255,0.8)]" : ""} />
                    <span className="font-medium whitespace-nowrap">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function AdminSidebar({ isMobileOpen, setIsMobileOpen }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();


  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <>
      {/* Desktop Sidebar (Fixed) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#1C292A] text-white p-6 h-screen sticky top-0 border-r border-white/5">
        <div className="mb-8">
          <Link href="/dashboard">
            <Image src={"/assets/svg_logo.svg"} width={168} height={68} alt="TrendBurst Logo" priority />
          </Link>
        </div>

        <nav className="admin-scroll -mr-3 flex-1 overflow-y-auto pr-3">
          <NavList groups={ADMIN_NAV_GROUPS} pathname={pathname} />
        </nav>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 mt-auto rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all border-2 border-transparent"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </aside>

      {/* Mobile Sidebar (Overlay & Drawer) */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-[#1C292A] text-white p-6 flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between mb-10 border-b border-white/5 pb-6">
                <Image src={"/assets/svg_logo.svg"} width={140} height={50} alt="Logo" />
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-lg text-gray-400"
                >
                  <X size={24} />
                </button>
              </div>

              <nav className="admin-scroll -mr-3 flex-1 overflow-y-auto pr-3">
                <NavList
                  groups={ADMIN_NAV_GROUPS}
                  pathname={pathname}
                  mobile
                  onNavigate={() => setIsMobileOpen(false)}
                />
              </nav>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 mt-auto rounded-xl text-red-400 bg-red-500/10"
              >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}