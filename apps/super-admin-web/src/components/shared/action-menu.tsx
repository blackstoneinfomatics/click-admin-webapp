"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { CSSProperties } from "react";

export interface ActionMenuItem {
    label: string;
    href?: string;              // if set, renders as <Link>
    onClick?: () => void;       // if set, renders as <button>
    danger?: boolean;           // red text
    disabled?: boolean;         // dimmed + non-interactive
    style?: CSSProperties;
}

interface ActionMenuProps {
    items?: ActionMenuItem[];
    // Backward-compatible props (used by /services page):
    viewHref?: string;
    editHref?: string;
    align?: "left" | "right";
}

export default function ActionMenu({
    items,
    viewHref,
    editHref,
    align = "right",
}: ActionMenuProps) {
    const [open, setOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Build the final list: prefer `items`, fall back to viewHref/editHref
    const menuItems: ActionMenuItem[] =
        items && items.length > 0
            ? items
            : [
                ...(viewHref ? [{ label: "View", href: viewHref }] : []),
                ...(editHref ? [{ label: "Edit", href: editHref }] : []),
            ];

    const toggleMenu = () => {
        if (!open && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            const MENU_HEIGHT = menuItems.length * 36 + 12; // approx
            const spaceBelow = window.innerHeight - rect.bottom;
            const openUpwards = spaceBelow < MENU_HEIGHT;
            const MENU_WIDTH = 144;

            setCoords({
                top: openUpwards ? rect.top - MENU_HEIGHT : rect.bottom + 8,
                left: align === "right" ? rect.right - MENU_WIDTH : rect.left,
            });
        }
        setOpen((prev) => !prev);
    };

    useEffect(() => {
        if (!open) return;
        const handleScroll = () => setOpen(false);
        window.addEventListener("scroll", handleScroll, true);
        return () => window.removeEventListener("scroll", handleScroll, true);
    }, [open]);

    if (!isMounted) return null;

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                onClick={toggleMenu}
                aria-expanded={open}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <circle cx="12" cy="5" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="12" cy="19" r="1.8" />
                </svg>
            </button>

            {open &&
                createPortal(
                    <>
                        <div
                            className="fixed inset-0 z-[9998]"
                            onClick={() => setOpen(false)}
                        />

                        <div
                            style={{ top: coords.top, left: coords.left, position: "fixed" }}
                            className="z-[9999] w-36 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
                        >
                            {menuItems.map((item, i) => {
                                const baseCls = `block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition ${item.danger
                                    ? "text-rose-300 hover:bg-rose-500/10"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                    } ${item.disabled ? "opacity-50 pointer-events-none" : ""}`;

                                if (item.href) {
                                    return (
                                        <Link
                                            key={`${item.label}-${i}`}
                                            href={item.href}
                                            onClick={() => setOpen(false)}
                                            className={baseCls}
                                            style={item.style}
                                        >
                                            {item.label}
                                        </Link>
                                    );
                                }

                                return (
                                    <button
                                        key={`${item.label}-${i}`}
                                        type="button"
                                        onClick={() => {
                                            setOpen(false);
                                            item.onClick?.();
                                        }}
                                        disabled={item.disabled}
                                        className={baseCls}
                                        style={item.style}
                                    >
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </>,
                    document.body
                )}
        </>
    );
}