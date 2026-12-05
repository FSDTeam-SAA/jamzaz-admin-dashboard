import { CircleHelp, CreditCard, FileText, Home, Info, Mail, Package, RefreshCw, Tags, UserCircle, Users, type LucideIcon } from "lucide-react"

export interface AdminNavItem {
  label: string
  href: string
  icon: LucideIcon
}

export interface AdminNavGroup {
  title?: string
  items: AdminNavItem[]
}

// Grouped so the admin can tell at a glance where people, products and
// settings live.
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  { items: [{ label: "Overview", href: "/dashboard", icon: Home }] },
  {
    title: "Customers",
    items: [
      { label: "Users", href: "/users", icon: Users },
      { label: "Subscriptions", href: "/subscription", icon: CreditCard },
    ],
  },
  {
    title: "Products",
    items: [
      { label: "Product Data", href: "/data-refresh", icon: RefreshCw },
      { label: "Products", href: "/products", icon: Package },
      { label: "Categories", href: "/categories", icon: Tags },
    ],
  },
  {
    title: "Website",
    items: [
      { label: "Messages", href: "/messages", icon: Mail },
      { label: "About Page", href: "/about-page", icon: Info },
      { label: "FAQ", href: "/faq", icon: CircleHelp },
      { label: "Legal Pages", href: "/legal-pages", icon: FileText },
    ],
  },
  { title: "Account", items: [{ label: "Profile", href: "/profile", icon: UserCircle }] },
]

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((group) => group.items)

/** Admin pages whose table reacts to the header's search box (?search=). */
export const ADMIN_SEARCHABLE_PATHS = ["/users", "/products", "/subscription", "/messages"]
