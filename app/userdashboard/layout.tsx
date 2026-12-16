"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { initialsOf, signOut, useCurrentUser } from "@/lib/current-user";
import {
  Search,
  Bell,
  ChevronDown,
  LayoutGrid,
  Package,
  Boxes,
  Monitor,
  Layers,
  Users,
  Wallet,
  CreditCard,
  Landmark,
  BookOpen,
  RotateCcw,
  ClipboardCheck,
  ShieldCheck,
  Activity,
  Plug,
  Cable,
  Code2,
  BarChart3,
  UserCog,
  FileClock,
  Settings,
  Menu,
  X,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  LogIn,
  LogOut,
  ArrowLeftRight,
  Eye,
  Lock,
  Loader2,
  MailOpen,
  type LucideIcon,
} from "lucide-react";
import { ACCESS_LEVEL_INFO, ROLE_NAMES, sectionForPath, type SectionId } from "@/lib/permissions";
import { setPreviewRole, useMyAccess, type MyAccess } from "./team/access-store";
import { acceptInvitation, createOwnWorkspace, refreshTeam } from "./team/team-server";
import ThemeToggle from "./ThemeToggle";
import { applyDashboardTheme, readDashboardTheme, useDashboardTheme } from "./theme";
import "./dashboard-theme.css";

/* ----------------------------- Nav Data ----------------------------- */

type NavItem = { label: string; href: string; icon: LucideIcon; section: SectionId };

/** The sidebar. Each item belongs to a section of the permission matrix (lib/permissions.ts). */
const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/userdashboard", icon: LayoutGrid, section: "overview" },
      { label: "Product Builder", href: "/userdashboard/builder", icon: Building2, section: "product-builder" },
      { label: "Module Marketplace", href: "/userdashboard/marketplace", icon: Boxes, section: "module-marketplace" },
      { label: "My Products", href: "/userdashboard/products", icon: Layers, section: "my-products" },
      { label: "White-label Studio", href: "/userdashboard/studio", icon: Monitor, section: "studio" },
      { label: "Programs", href: "/userdashboard/programs", icon: Package, section: "programs" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Customers", href: "/userdashboard/customers", icon: Users, section: "customers" },
      { label: "Accounts & Wallets", href: "/userdashboard/accounts", icon: Wallet, section: "accounts" },
      { label: "Payments", href: "/userdashboard/payments", icon: ArrowLeftRight, section: "payments" },
      { label: "Cards", href: "/userdashboard/cards", icon: CreditCard, section: "cards" },
      { label: "Treasury", href: "/userdashboard/treasury", icon: Landmark, section: "treasury" },
      { label: "Ledger", href: "/userdashboard/ledger", icon: BookOpen, section: "ledger" },
      { label: "Dispute & Chargebacks", href: "/userdashboard/disputes", icon: RotateCcw, section: "disputes" },
      { label: "Approvals & Requests", href: "/userdashboard/approvals", icon: ClipboardCheck, section: "approvals" },
    ],
  },
  {
    title: "Risk & Infrastructure",
    items: [
      { label: "Compliance", href: "/userdashboard/compliance", icon: ShieldCheck, section: "compliance" },
      { label: "Fraud Monitoring", href: "/userdashboard/fraud", icon: Activity, section: "fraud" },
      { label: "Connectors", href: "/userdashboard/connectors", icon: Cable, section: "connectors" },
      { label: "Integrations", href: "/userdashboard/integrators", icon: Plug, section: "connectors" },
      { label: "Developers", href: "/userdashboard/developers", icon: Code2, section: "developers" },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Analytics & Reports", href: "/userdashboard/analytics", icon: BarChart3, section: "analytics" },
      { label: "Team & Permissions", href: "/userdashboard/team", icon: UserCog, section: "team" },
      { label: "Audit Logs", href: "/userdashboard/audit", icon: FileClock, section: "audit" },
      { label: "Settings", href: "/userdashboard/settings", icon: Settings, section: "settings" },
    ],
  },
];

/* ------------------------------ Sidebar ------------------------------ */

function Sidebar({ collapsed = false, onClose, access }: { collapsed?: boolean; onClose?: () => void; access: MyAccess }) {
  const pathname = usePathname(); // Get the current URL path
  // Only the sections the role can open; a heading with none of them goes too (spec §8).
  const sections = navSections
    .map((section) => ({ ...section, items: section.items.filter((item) => access.level(item.section) !== "none") }))
    .filter((section) => section.items.length > 0);

  return (
    <aside
      className="flex flex-col h-full bg-white border-r border-slate-200 transition-all duration-300 overflow-hidden"
      style={{ width: collapsed ? "72px" : "260px" }}
    >
      {/* Header */}
      <div className={`h-16 flex items-center border-b border-slate-100 shrink-0 ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
        <Link href="/userdashboard" className="flex items-center gap-0">
          {!collapsed && (
            <svg
              width="100"
              height="50"
              viewBox="100 0 150 201"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(0.0129111 -0.999917 -0.999917 -0.0129111 353.906 103.367)" fill="#0A63F8" />
              <path d="M49.302 120.528C45.9887 120.528 42.8654 119.937 39.9321 118.755C36.9987 117.552 34.4874 115.928 32.3982 113.88C30.3089 111.833 28.6629 109.385 27.46 106.537C26.2571 103.666 25.6556 100.606 25.6556 97.3565C25.6556 94.1066 26.2571 91.0572 27.46 88.2082C28.6629 85.3382 30.3089 82.8796 32.3982 80.8326C34.4874 78.7856 36.9987 77.1712 39.9321 75.9894C42.8654 74.8076 45.9887 74.2167 49.302 74.2167C53.4593 74.2167 57.2579 75.1136 60.6978 76.9074C64.1587 78.68 66.9549 81.1386 69.0864 84.283L60.3812 89.6644C59.1572 87.8706 57.5745 86.4566 55.633 85.4226C53.6915 84.3885 51.5811 83.8715 49.302 83.8715C45.5034 83.8715 42.3273 85.1588 39.7738 87.7334C37.2203 90.2869 35.9435 93.4946 35.9435 97.3565C35.9435 101.218 37.2203 104.437 39.7738 107.011C42.3273 109.565 45.5034 110.842 49.302 110.842C51.6022 110.842 53.7126 110.335 55.633 109.322C57.5745 108.288 59.1572 106.874 60.3812 105.08L69.0864 110.462C66.9549 113.606 64.1587 116.075 60.6978 117.869C57.2579 119.642 53.4593 120.528 49.302 120.528ZM89.3773 120.528C84.2914 120.528 80.039 118.871 76.6203 115.558C73.2226 112.245 71.5238 108.13 71.5238 103.213C71.5238 98.2956 73.2226 94.1805 76.6203 90.8672C80.039 87.554 84.2914 85.8974 89.3773 85.8974C92.7327 85.8974 95.7716 86.6571 98.4939 88.1766C101.216 89.6749 103.348 91.7536 104.888 94.4126C106.429 97.0505 107.199 99.9839 107.199 103.213C107.199 106.442 106.429 109.385 104.888 112.044C103.348 114.682 101.216 116.761 98.4939 118.281C95.7716 119.779 92.7327 120.528 89.3773 120.528ZM83.5844 109.037C85.1249 110.599 87.0559 111.38 89.3773 111.38C91.6987 111.38 93.6296 110.599 95.1702 109.037C96.7107 107.476 97.481 105.534 97.481 103.213C97.481 100.891 96.7107 98.9498 95.1702 97.3882C93.6296 95.8265 91.6987 95.0457 89.3773 95.0457C87.0559 95.0457 85.1249 95.8265 83.5844 97.3882C82.0439 98.9498 81.2736 100.891 81.2736 103.213C81.2736 105.534 82.0439 107.476 83.5844 109.037ZM132.302 85.8974C136.1 85.8974 139.16 87.0475 141.482 89.3478C143.803 91.627 144.964 94.6659 144.964 98.4645V119.737H135.499V101.662C135.499 99.6568 134.908 98.0529 133.726 96.8501C132.565 95.6472 131.014 95.0457 129.073 95.0457C127.047 95.0457 125.401 95.6683 124.135 96.9134C122.889 98.1374 122.267 99.7623 122.267 101.788V119.737H112.802V86.6888H122.267V89.9809C124.926 87.2586 128.271 85.8974 132.302 85.8974ZM171.364 85.8974C175.162 85.8974 178.222 87.0475 180.544 89.3478C182.865 91.627 184.026 94.6659 184.026 98.4645V119.737H174.561V101.662C174.561 99.6568 173.97 98.0529 172.788 96.8501C171.628 95.6472 170.077 95.0457 168.135 95.0457C166.109 95.0457 164.463 95.6683 163.197 96.9134C161.952 98.1374 161.329 99.7623 161.329 101.788V119.737H151.864V86.6888H161.329V89.9809C163.988 87.2586 167.333 85.8974 171.364 85.8974ZM223.975 103.339C223.975 104.479 223.911 105.471 223.785 106.315H199.157C199.748 108.172 200.793 109.628 202.291 110.683C203.789 111.738 205.572 112.266 207.641 112.266C209.413 112.266 211.028 111.918 212.484 111.221C213.94 110.525 215.09 109.649 215.934 108.594L222.297 114.102C220.503 116.128 218.319 117.711 215.744 118.85C213.17 119.969 210.384 120.528 207.387 120.528C202.133 120.528 197.743 118.861 194.219 115.527C190.716 112.171 188.964 108.003 188.964 103.023C188.964 99.8362 189.724 96.9345 191.243 94.3176C192.784 91.7008 194.905 89.6433 197.606 88.1449C200.307 86.6466 203.304 85.8974 206.596 85.8974C211.555 85.8974 215.692 87.554 219.005 90.8672C222.318 94.1805 223.975 98.3378 223.975 103.339ZM206.469 94.0644C204.697 94.0644 203.146 94.6025 201.816 95.6788C200.487 96.734 199.579 98.1796 199.094 100.016H213.94C213.412 98.1585 212.484 96.7023 211.154 95.6472C209.825 94.592 208.263 94.0644 206.469 94.0644ZM245.31 120.528C240.224 120.528 235.972 118.871 232.553 115.558C229.155 112.245 227.457 108.13 227.457 103.213C227.457 98.2956 229.155 94.1805 232.553 90.8672C235.972 87.554 240.224 85.8974 245.31 85.8974C248.602 85.8974 251.588 86.636 254.268 88.1133C256.949 89.5694 259.059 91.5742 260.6 94.1277L252.369 99.1292C251.673 97.8841 250.702 96.8923 249.457 96.1536C248.212 95.415 246.83 95.0457 245.31 95.0457C242.989 95.0457 241.058 95.8265 239.517 97.3882C237.977 98.9498 237.206 100.891 237.206 103.213C237.206 105.534 237.977 107.476 239.517 109.037C241.058 110.599 242.989 111.38 245.31 111.38C246.83 111.38 248.212 111.01 249.457 110.272C250.702 109.533 251.673 108.541 252.369 107.296L260.6 112.266C259.059 114.841 256.949 116.867 254.268 118.344C251.588 119.8 248.602 120.528 245.31 120.528ZM285.987 95.299H277.503V107.423C277.503 110.061 278.886 111.38 281.65 111.38C283.022 111.38 284.467 110.989 285.987 110.208V119.104C284.109 120.053 281.998 120.528 279.656 120.528C275.773 120.528 272.861 119.494 270.919 117.426C268.999 115.337 268.038 112.519 268.038 108.974V95.299H263.037V86.6888H268.038V78.4901H277.503V86.6888H285.987V95.299Z" fill="black" />
              <path d="M3.88977 62.0001V16.6194H30.4375V21.1574H8.42784V35.4199H27.3257V39.958H8.42784V62.0001H3.88977ZM33.1391 29.5853H37.6771V62.0001H33.1391V29.5853ZM35.4405 23.9127C34.7058 23.9127 34.0791 23.675 33.5604 23.1996C33.0634 22.7025 32.8149 22.0867 32.8149 21.3519C32.8149 20.6172 33.0634 20.0121 33.5604 19.5367C34.0791 19.0397 34.7058 18.7912 35.4405 18.7912C36.1536 18.7912 36.7587 19.0397 37.2557 19.5367C37.7744 20.0121 38.0337 20.6172 38.0337 21.3519C38.0337 22.0867 37.7852 22.7025 37.2881 23.1996C36.7911 23.675 36.1752 23.9127 35.4405 23.9127ZM73.6236 41.9353V62.0001H69.0855V42.8429C69.0855 41.0709 68.6533 39.461 67.7889 38.0131C66.9245 36.5653 65.7684 35.4091 64.3206 34.5447C62.8727 33.6803 61.2628 33.2481 59.4908 33.2481C57.7404 33.2481 56.1304 33.6803 54.6609 34.5447C53.2131 35.4091 52.057 36.5653 51.1926 38.0131C50.3282 39.461 49.896 41.0709 49.896 42.8429V62.0001H45.3579V29.5853H49.896V34.0585C51.0413 32.4162 52.5324 31.1088 54.3692 30.1363C56.2061 29.1639 58.205 28.6777 60.366 28.6777C62.8079 28.6777 65.0337 29.2719 67.0434 30.4605C69.0531 31.649 70.6522 33.2481 71.8408 35.2579C73.0293 37.2676 73.6236 39.4934 73.6236 41.9353ZM96.6791 34.1233H88.932L88.8996 62.0001H84.3615L84.3939 34.1233H78.5268V29.5853H84.3939L84.3615 19.407H88.8996L88.932 29.5853H96.6791V34.1233ZM115.84 62.8428C112.858 62.8428 110.135 62.0757 107.671 60.5414C105.229 59.0071 103.274 56.9542 101.804 54.3826C100.356 51.7894 99.6324 48.9261 99.6324 45.7927C99.6324 43.4156 100.054 41.2006 100.897 39.1476C101.739 37.0731 102.895 35.2579 104.365 33.702C105.856 32.1244 107.585 30.8927 109.551 30.0067C111.518 29.1207 113.614 28.6777 115.84 28.6777C118.238 28.6777 120.443 29.1531 122.452 30.1039C124.484 31.0547 126.223 32.3838 127.671 34.0909C129.141 35.7981 130.243 37.797 130.978 40.0877C131.734 42.3783 132.047 44.8526 131.918 47.5107H104.43C104.689 49.5636 105.337 51.4004 106.375 53.0212C107.434 54.6419 108.773 55.9277 110.394 56.8785C112.036 57.8077 113.852 58.2832 115.84 58.3048C118.001 58.3048 119.946 57.7429 121.674 56.6192C123.425 55.4955 124.83 53.9504 125.888 51.9839L130.491 53.0536C129.195 55.9277 127.239 58.2832 124.624 60.12C122.009 61.9352 119.081 62.8428 115.84 62.8428ZM104.3 43.8478H127.347C127.196 41.8381 126.58 40.0012 125.499 38.3373C124.441 36.6517 123.068 35.3119 121.383 34.3178C119.697 33.3022 117.85 32.7943 115.84 32.7943C113.83 32.7943 111.993 33.2914 110.329 34.2854C108.665 35.2579 107.304 36.5869 106.245 38.2724C105.186 39.9364 104.538 41.7948 104.3 43.8478ZM160.302 53.8639L164.354 56.0682C162.884 58.1211 161.015 59.7634 158.746 60.9952C156.498 62.227 154.056 62.8428 151.42 62.8428C148.438 62.8428 145.715 62.0757 143.252 60.5414C140.81 59.0071 138.854 56.9542 137.384 54.3826C135.937 51.7894 135.213 48.9261 135.213 45.7927C135.213 43.4156 135.634 41.2006 136.477 39.1476C137.32 37.0731 138.476 35.2579 139.945 33.702C141.436 32.1244 143.165 30.8927 145.132 30.0067C147.098 29.1207 149.194 28.6777 151.42 28.6777C154.056 28.6777 156.498 29.2935 158.746 30.5253C161.015 31.7571 162.884 33.4102 164.354 35.4848L160.302 37.6566C159.178 36.2303 157.827 35.139 156.25 34.3827C154.672 33.6047 153.062 33.2157 151.42 33.2157C149.237 33.2157 147.26 33.7992 145.488 34.9661C143.716 36.1115 142.312 37.6349 141.274 39.5366C140.259 41.4383 139.751 43.5236 139.751 45.7927C139.751 48.0617 140.269 50.1471 141.307 52.0487C142.366 53.9504 143.781 55.4739 145.553 56.6192C147.325 57.7429 149.281 58.3048 151.42 58.3048C153.192 58.3048 154.856 57.8942 156.412 57.073C157.968 56.2518 159.264 55.1822 160.302 53.8639Z" fill="black" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(-0.999793 -0.0203619 -0.0203619 0.999793 253.736 21.9693)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(-0.849868 -0.526995 -0.526995 0.849868 302.125 28.4821)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(-0.480664 -0.876905 -0.876905 0.480664 337.863 59.1159)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(0.503146 -0.864202 -0.864202 -0.503146 346.105 149.786)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(0.721529 -0.692385 -0.692385 -0.721529 324.629 178.293)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(0.900044 -0.435799 -0.435799 -0.900044 288.037 194.412)" fill="#0A63F8" />
              <rect width="7.24888" height="52.7191" rx="3.62444" transform="matrix(0.999533 -0.0305672 -0.0305672 -0.999533 248.223 200.014)" fill="#0A63F8" />
            </svg>
          )}
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle compact={collapsed} />
          {!collapsed && onClose && (
            <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Workspace selector */}
      <div className={`pt-4 pb-2 shrink-0 ${collapsed ? "px-2" : "px-3"}`}>
        <button className={`w-full flex items-center rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors ${collapsed ? "justify-center p-2" : "justify-between gap-2 px-3 py-2"}`}>
          <div className={`flex items-center ${collapsed ? "" : "gap-2 min-w-0"}`}>
            <div className="w-5 h-5 rounded bg-slate-200 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-3 h-3 text-slate-600" />
            </div>
            {!collapsed && <span className="text-[11px] font-semibold text-slate-700 truncate">Apex Global Finance Team</span>}
          </div>
          {!collapsed && <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
        </button>
      </div>

      {/* Nav sections */}
      <nav className={`flex-1 overflow-y-auto pb-4 space-y-4 scrollbar-thin-blue [scrollbar-width:thin] [scrollbar-color:#0040DF_transparent] [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#0040DF] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#002db3] ${collapsed ? "px-2 pt-3" : "px-3 pt-3"}`}>
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed ? (
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1.5">{section.title}</p>
            ) : (
              <div className="mx-2 my-2 border-t border-slate-100" />
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const level = access.level(item.section);
                const limited = level === "view" || level === "restricted";
                
                // Robust active check:
                // 1. Exact match for the base route (/userdashboard)
                // 2. Starts-with match for sub-routes (/userdashboard/products, /userdashboard/products/123)
                const isActive = pathname === item.href || (item.href !== "/userdashboard" && pathname.startsWith(`${item.href}/`));
                
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      title={collapsed ? `${item.label}${limited ? ` (${ACCESS_LEVEL_INFO[level].label})` : ""}` : undefined}
                      className={`flex items-center rounded-md text-[12px] font-medium transition-colors ${collapsed ? "justify-center p-2" : "gap-2.5 px-3 py-1.5"} ${isActive ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                      {!collapsed && <span className="truncate flex-1">{item.label}</span>}
                      {!collapsed && limited && (
                        <span title={ACCESS_LEVEL_INFO[level].label} aria-label={ACCESS_LEVEL_INFO[level].label} className="shrink-0 text-slate-300">
                          {level === "view" ? <Eye className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

/* ------------------------------ Topbar ------------------------------- */

function Topbar({ collapsed, onOpenSidebar, onToggleCollapse }: { collapsed: boolean; onOpenSidebar: () => void; onToggleCollapse: () => void }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 md:px-6 gap-3 shrink-0 sticky top-0 z-10">
      <button onClick={onToggleCollapse} className="hidden lg:flex w-8 h-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
        {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
      </button>
      <button onClick={onOpenSidebar} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      {/* Search — flex-1 fills the middle; input capped + centered inside */}
      <div className="flex-1 flex justify-center">
        <div className="relative w-full max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search accounts, transactions, rails..." className="w-full h-9 pl-9 pr-16 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-slate-400" />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 border border-slate-200 bg-white rounded text-[10px] text-slate-400 font-medium">⌘ K</kbd>
        </div>
      </div>

      {/* Right cluster — ml-auto pins it to the top-right */}
      <div className="flex items-center gap-3 ml-auto">
        <button className="relative w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <UserMenu />
      </div>
    </header>
  );
}

/* ------------------------------ User menu ------------------------------ */

const avatarClass =
  "w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[11px] font-bold shadow-sm shrink-0";

/** The signed-in user's name and initials, with a menu to sign out. */
function UserMenu() {
  const current = useCurrentUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const wrapper = "flex items-center gap-2 pl-3 border-l border-slate-200";

  if (current.status === "loading") {
    return (
      <div className={wrapper} aria-busy="true" aria-label="Loading your account">
        <div className="hidden sm:flex flex-col items-end gap-1.5">
          <span className="h-2.5 w-24 rounded bg-slate-200 animate-pulse" />
          <span className="h-2 w-16 rounded bg-slate-100 animate-pulse" />
        </div>
        <span className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (current.status === "signed-out") {
    return (
      <div className={wrapper}>
        <Link
          href="/signin"
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        >
          <LogIn className="w-3.5 h-3.5" /> Sign in
        </Link>
      </div>
    );
  }

  // No auth server (the static preview): a neutral guest, nothing to sign out of.
  if (current.status === "unavailable") {
    return (
      <div className={wrapper}>
        <div className="text-right hidden sm:block">
          <p className="text-[12px] font-semibold text-slate-800 leading-tight">Guest</p>
          <p className="text-[10px] text-slate-400 leading-tight">Preview</p>
        </div>
        <div className={avatarClass} aria-hidden>G</div>
      </div>
    );
  }

  const { user } = current;
  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setOpen(false);
      setSigningOut(false);
      router.push("/signin");
    }
  };

  return (
    <div ref={menuRef} className={`${wrapper} relative`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg -my-1 py-1 pl-1 pr-1 hover:bg-slate-50 transition-colors"
      >
        <span className="text-right hidden sm:block min-w-0">
          <span className="block max-w-[180px] truncate text-[12px] font-semibold text-slate-800 leading-tight">{user.fullName}</span>
          <span className="block max-w-[180px] truncate text-[10px] text-slate-400 leading-tight">{user.email}</span>
        </span>
        <span className={avatarClass} aria-hidden>{initialsOf(user.fullName)}</span>
        <span className="sr-only">Account menu for {user.fullName}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-40"
        >
          <div className="flex items-center gap-3 px-3.5 py-2.5 border-b border-slate-100">
            <span className={avatarClass} aria-hidden>{initialsOf(user.fullName)}</span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-slate-800">{user.fullName}</p>
              <p className="truncate text-[11px] text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-1 flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[12px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-400" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------- Access screens ---------------------------- */

/** Shown while a Moderator previews the dashboard as another role. */
function PreviewBanner({ role, compact = false }: { role: keyof typeof ROLE_NAMES; compact?: boolean }) {
  return (
    <div
      role="status"
      className={`flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 shadow-sm ${compact ? "px-3 py-2 text-[12px]" : "px-4 py-3 text-[13px]"}`}
    >
      <Eye className="w-4 h-4 shrink-0" />
      <p className="min-w-0 flex-1">
        Previewing as <span className="font-semibold">{ROLE_NAMES[role]}</span>
        {!compact && <span className="hidden sm:inline">. The sidebar and pages show only what this role can access.</span>}
      </p>
      <button
        type="button"
        onClick={() => setPreviewRole(null)}
        className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[12px] font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
      >
        Exit preview
      </button>
    </div>
  );
}

/** A section the role can't open (reached by its address): never its content. */
function NoAccess({ access, pathname }: { access: MyAccess; pathname: string }) {
  const section = sectionForPath(pathname);
  const name = section?.label ?? "this page";
  const role = access.role ? ROLE_NAMES[access.role] : null;
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
        <Lock className="h-5 w-5" />
      </span>
      <h1 className="mt-4 text-[20px] font-bold text-slate-900">You don&apos;t have access to {name}</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
        {role
          ? `The ${role} role doesn't include ${name}. If you need it for your work, ask a Moderator or Project Admin to change your role.`
          : "Your account isn't an active member of this workspace. Ask a Moderator or Project Admin for access."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {access.previewing && (
          <button
            type="button"
            onClick={() => setPreviewRole(null)}
            className="h-9 rounded-lg bg-[#0040DF] px-4 text-[13px] font-semibold text-white hover:bg-[#0035b8]"
          >
            Exit preview
          </button>
        )}
        {access.level("overview") !== "none" && pathname.replace(/\/+$/, "") !== "/userdashboard" && (
          <Link
            href="/userdashboard"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go to Overview
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Until a signed-in user's workspace is ready: loading, their pending invitations to accept,
 * suspended access, or a load error. Null once the workspace is ready (or in the static preview).
 */
function WorkspaceGate({ access }: { access: MyAccess }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const team = access.team;
  if (access.mode !== "server" || team.status === "ready") return null;

  const run = async (id: string, action: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setBusy(id);
    setError(null);
    const result = await action();
    if (!result.ok) setError(result.error);
    setBusy(null);
  };
  const shell = "mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center";
  const button = "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-[13px] font-semibold disabled:opacity-60";

  if (team.status === "idle" || team.status === "loading") {
    return (
      <div className={shell} role="status">
        <Loader2 className="h-6 w-6 animate-spin text-[#0040DF]" />
        <p className="mt-3 text-[13px] text-slate-600">Loading your workspace…</p>
      </div>
    );
  }

  if (team.status === "invited") {
    return (
      <div className={shell}>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF0FF] text-[#0040DF]">
          <MailOpen className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-[20px] font-bold text-slate-900">You&apos;ve been invited</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-600">Accept an invitation to open its workspace with the role you were given.</p>
        <ul className="mt-6 w-full space-y-3 text-left">
          {team.invitations.map((invitation) => (
            <li key={invitation.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] leading-relaxed text-slate-700">
                <span className="font-semibold text-slate-900">{invitation.inviterName}</span> invited you to{" "}
                <span className="font-semibold text-slate-900">{invitation.workspaceName}</span> as{" "}
                <span className="font-semibold text-slate-900">{invitation.roleName}</span>.
              </p>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => run(invitation.id, () => acceptInvitation(invitation.id))}
                className={`${button} shrink-0 justify-center bg-[#0040DF] text-white hover:bg-[#0035b8]`}
              >
                {busy === invitation.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Accept
              </button>
            </li>
          ))}
        </ul>
        {error && <p role="alert" className="mt-4 text-[13px] text-rose-600">{error}</p>}
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => run("own", createOwnWorkspace)}
          className="mt-6 text-[12.5px] font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline disabled:opacity-60"
        >
          {busy === "own" ? "Setting up…" : "Set up my own workspace instead"}
        </button>
      </div>
    );
  }

  return (
    <div className={shell}>
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
        <Lock className="h-5 w-5" />
      </span>
      <h1 className="mt-4 text-[20px] font-bold text-slate-900">
        {team.status === "suspended" ? "Your access is suspended" : "We couldn't load your workspace"}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
        {team.status === "suspended"
          ? "A Moderator or Project Admin has suspended your access to this workspace. Ask them to restore it."
          : team.message}
      </p>
      {team.status === "error" && (
        <button type="button" onClick={() => void refreshTeam()} className={`${button} mt-6 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
          Try again
        </button>
      )}
    </div>
  );
}

/* ------------------------------- Layout -------------------------------- */

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const theme = useDashboardTheme();
  // The Studio and its Preview tab are full-screen, without the dashboard's sidebar and topbar.
  const studioPath = pathname.replace(/\/+$/, "");
  const isStudio = studioPath === "/userdashboard/studio" || studioPath === "/userdashboard/studio/preview";
  const access = useMyAccess();
  // A section the role can't open shows "no access" instead, also when reached by its address (spec §8).
  const denied = !access.loading && access.levelForPath(pathname) === "none";
  // A signed-in user's workspace that isn't ready yet (loading, invitations, suspended, error).
  const gate = access.mode === "server" && access.team.status !== "ready" ? <WorkspaceGate access={access} /> : null;

  // Dark mode lives on <html> only while a dashboard page is open (the studio gets its own palette).
  useLayoutEffect(() => {
    // The saved theme, not `theme`: while the page hydrates, `theme` is the server's "light",
    // and applying it would undo the boot script's dark mode for a frame (a light flash on reload).
    applyDashboardTheme(readDashboardTheme(), isStudio ? "studio" : null);
    return () => applyDashboardTheme(null);
  }, [isStudio, theme]);

  if (isStudio) {
    if (gate || denied) {
      return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
          {gate ?? <NoAccess access={access} pathname={pathname} />}
        </div>
      );
    }
    return (
      <>
        {children}
        {access.previewing && access.role && (
          <div className="fixed bottom-4 left-1/2 z-[200] -translate-x-1/2">
            <PreviewBanner role={access.role} compact />
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 font-sans flex">
      {/* Desktop Sidebar */}
      <div 
        className="hidden lg:block shrink-0 transition-all duration-300 h-screen sticky top-0 z-20"
        style={{ width: collapsed ? "72px" : "260px" }}
      >
        <Sidebar collapsed={collapsed} access={access} />
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <>
          <div className="lg:hidden fixed inset-0 bg-slate-900/40 z-30" onClick={() => setSidebarOpen(false)} />
          <div className="lg:hidden fixed inset-y-0 left-0 z-40">
            <Sidebar collapsed={false} onClose={() => setSidebarOpen(false)} access={access} />
          </div>
        </>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          collapsed={collapsed}
          onOpenSidebar={() => setSidebarOpen(true)}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
        
        {/* The main tag wraps the page content */}
        <main className="flex-1 p-4 md:p-8">
          {access.previewing && access.role && (
            <div className="mb-5">
              <PreviewBanner role={access.role} />
            </div>
          )}
          {gate ?? (denied ? <NoAccess access={access} pathname={pathname} /> : children)}
        </main>
      </div>
    </div>
  );
}