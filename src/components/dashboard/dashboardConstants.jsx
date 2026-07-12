import React from "react";
import {
  Wifi, Phone, Tv, Zap, GraduationCap, RefreshCw, History, Gift, BarChart3, Sparkles, CreditCard,
} from "lucide-react";

export const SERVICES = [
  { name: "Buy Data",    icon: <Wifi size={20} />,          color: "bg-blue-50 text-blue-600",    nav: "/data" },
  { name: "Airtime",     icon: <Phone size={20} />,         color: "bg-green-50 text-green-600",  nav: "/airtime" },
  { name: "Cable TV",    icon: <Tv size={20} />,            color: "bg-purple-50 text-purple-600",nav: "/cable" },
  { name: "Electricity", icon: <Zap size={20} />,           color: "bg-yellow-50 text-yellow-600",nav: "/electricity" },
  { name: "Exam Pin",    icon: <GraduationCap size={20} />, color: "bg-red-50 text-red-600",      nav: "/exam" },
  { name: "Auto Buy",    icon: <RefreshCw size={20} />,     color: "bg-orange-50 text-orange-600",nav: "/auto-schedule" },
  { name: "History",     icon: <History size={20} />,       color: "bg-slate-50 text-slate-600",  nav: "/history" },
  { name: "Analytics",   icon: <BarChart3 size={20} />,     color: "bg-indigo-50 text-indigo-600",nav: "/analytics" },
  { name: "Referral",    icon: <Gift size={20} />,          color: "bg-pink-50 text-pink-600",    nav: "/refferal" },
  { name: "Giveaway",   icon: <Sparkles size={20} />,      color: "bg-orange-50 text-orange-600", nav: "/giveaway" },
  { name: "Virtual Card", icon: <CreditCard size={20} />, color: "bg-teal-50 text-teal-600", nav: "/cards" },
];

export const BOTTOM_TABS = [
  {
    id: "home", label: "Home", nav: "/app",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    id: "history", label: "History", nav: "/history",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  {
    id: "support", label: "Support", nav: "/support",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    ),
  },
  {
    id: "profile", label: "Profile", nav: "/profile",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

export const formatBalance = (val) =>
  `₦${Number(val).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export const txIcon = (type) => {
  const map = { data: <Wifi size={16}/>, airtime: <Phone size={16}/>, cable: <Tv size={16}/> };
  return map[type] ?? <Zap size={16}/>;
};
export const txBadge  = (s) => (s === "success" ? "success" : s === "failed" ? "error" : "pending");
export const txIconBg = (s) =>
  s === "success" ? "bg-green-50 text-green-600" : s === "failed" ? "bg-red-50 text-red-600" : "bg-yellow-50 text-yellow-600";
