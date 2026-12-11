"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    IconLayoutDashboard,
    IconTool,
    IconUser,
    IconSteeringWheel,
    IconCar,
    IconArrowsExchange,
    IconCreditCard,
    IconCurrencyRupee,
    IconTags,
    IconChartBar,
    IconSettings,
} from "@tabler/icons-react";

type NavigationItem = {
    label: string;
    href: string;
    icon: typeof IconLayoutDashboard;
    children?: Array<{ label: string; href: string }>;
};

const navigation: NavigationItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: IconLayoutDashboard },
    { label: "Service Areas", href: "/services", icon: IconTool },
    // Riders = Passengers (User icon)
    { label: "Riders", href: "/riders", icon: IconUser },
    // Drivers = Taxi Drivers (Steering Wheel icon)
    { label: "Drivers", href: "/drivers", icon: IconSteeringWheel },
    {
        label: "Vehicles",
        href: "/vehicles",
        icon: IconCar,
        children: [
            { label: "Dashboard", href: "/vehicles/dashboard" },
            { label: "Vehicle Master", href: "/vehicles/master" },
            { label: "Vehicle Operation", href: "/vehicles/operation" },
        ],
    },
    { label: "Rides", href: "/rides", icon: IconArrowsExchange },
    { label: "Subscriptions", href: "/subscriptions", icon: IconCreditCard },
    { label: "Payments", href: "/payments", icon: IconCurrencyRupee },
    { label: "Pricing", href: "/pricing", icon: IconTags },
    { label: "Reports", href: "/reports", icon: IconChartBar },
    { label: "Settings", href: "/settings", icon: IconSettings },
];

// Subtle grain texture
const noiseTexture =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

export default function Sidebar() {
    const pathname = usePathname();
    const [openMenu, setOpenMenu] = useState<string | null>(() =>
        pathname.startsWith("/vehicles") ? "/vehicles" : null
    );

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-[#0C1321] text-white ring-1 ring-slate-800 md:flex">
            {/* Brand */}
            <div className="relative overflow-hidden border-b border-slate-800 px-6 py-6">
                <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-12 -left-8 h-24 w-24 rounded-full bg-violet-500/10 blur-3xl" />

                <div className="relative flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-blue-500 shadow-lg shadow-blue-900/50">
                        <svg
                            className="h-5 w-5 text-white"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="5.5" cy="17.5" r="3.5" />
                            <circle cx="18.5" cy="17.5" r="3.5" />
                            <path d="M15 6a2 2 0 0 1 2-2h1.5a2 2 0 0 1 2 2v6" />
                            <path d="M5.5 17.5 9 9h6l3 8.5" />
                        </svg>
                    </div>

                    <div>
                        <h1 className="bg-linear-to-r from-white to-slate-300 bg-clip-text text-xl font-bold tracking-wide text-transparent">
                            Click
                        </h1>
                        <p className="text-xs font-medium tracking-wide text-slate-400">
                            Super Admin Portal
                        </p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="scrollbar-hide flex-1 space-y-1.5 overflow-y-auto p-4">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Main Menu
                </p>

                {navigation.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                    const Icon = item.icon;
                    const hasChildren = Boolean(item.children?.length);
                    const isOpen = openMenu === item.href;

                    return (
                        <div key={item.href}>
                            {hasChildren ? (
                                <button
                                    type="button"
                                    onClick={() => setOpenMenu((current) => current === item.href ? null : item.href)}
                                    aria-expanded={isOpen}
                                    style={{ "--noise": noiseTexture } as React.CSSProperties}
                                    className={`group relative isolate flex w-full items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-[15px] transition-colors ${isActive
                                        ? "bg-[linear-gradient(to_right,#1D4ED8,#6030BB)] font-semibold text-white shadow-md shadow-blue-900/20"
                                        : "text-slate-400 hover:text-white"
                                        }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`pointer-events-none absolute inset-0 z-0 rounded-lg mix-blend-overlay transition-opacity duration-300 ${isActive
                                            ? "opacity-100"
                                            : "opacity-0 group-hover:opacity-100"
                                            }`}
                                        style={{
                                            backgroundImage: "var(--noise)",
                                            backgroundSize: "160px 160px",
                                        }}
                                    />
                                    <span className={`relative z-10 flex h-7 w-7 items-center justify-center ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`}>
                                        <Icon className="h-5 w-5" stroke={isActive ? 2.5 : 2} />
                                    </span>
                                    <span className="relative z-10 flex-1 text-left">{item.label}</span>
                                    <svg
                                        className={`relative z-10 h-4 w-4 text-white/80 transition-transform ${isOpen ? "rotate-90" : ""}`}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </button>
                            ) : (
                                <Link
                                    href={item.href}
                                    aria-current={isActive ? "page" : undefined}
                                    style={{ "--noise": noiseTexture } as React.CSSProperties}
                                    className={`group relative isolate flex items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-[15px] transition-colors ${isActive
                                        ? "bg-[linear-gradient(to_right,#1D4ED8,#6030BB)] font-semibold text-white shadow-md shadow-blue-900/20"
                                        : "text-slate-400 hover:text-white"
                                        }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`pointer-events-none absolute inset-0 z-0 rounded-lg mix-blend-overlay transition-opacity duration-300 ${isActive
                                            ? "opacity-100"
                                            : "opacity-0 group-hover:opacity-100"
                                            }`}
                                        style={{
                                            backgroundImage: "var(--noise)",
                                            backgroundSize: "160px 160px",
                                        }}
                                    />
                                    <span className={`relative z-10 flex h-7 w-7 items-center justify-center ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`}>
                                        <Icon className="h-5 w-5" stroke={isActive ? 2.5 : 2} />
                                    </span>
                                    <span className="relative z-10 flex-1">{item.label}</span>
                                    {isActive && (
                                        <svg
                                            className="relative z-10 h-4 w-4 text-white/80"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    )}
                                </Link>
                            )}

                            {hasChildren && isOpen && (
                                <div className="mt-1 ml-5 border-l border-slate-700 pl-3">
                                    {item.children?.map((child) => {
                                        const childActive = pathname === child.href;
                                        return (
                                            <Link
                                                key={child.href}
                                                href={child.href}
                                                aria-current={childActive ? "page" : undefined}
                                                className={`block rounded-lg px-3 py-2 text-sm transition-colors ${childActive
                                                    ? "bg-blue-600/20 font-semibold text-blue-300"
                                                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                                                    }`}
                                            >
                                                {child.label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
}