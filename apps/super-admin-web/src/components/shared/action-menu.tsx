"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

interface ActionMenuProps {
    viewHref: string;
    editHref: string;
}

export default function ActionMenu({ viewHref, editHref }: ActionMenuProps) {
    const [open, setOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const toggleMenu = () => {
        if (!open && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();

            // Check if there is enough space below the button (120px accounts for menu height)
            const spaceBelow = window.innerHeight - rect.bottom;
            const openUpwards = spaceBelow < 120;

            setCoords({
                top: openUpwards
                    ? rect.top - 100 // Open upwards
                    : rect.bottom + 8, // Open downwards
                left: rect.right - 144, // Align right edge (width 36 * 4 = 144px)
            });
        }
        setOpen((prev) => !prev);
    };

    // Close menu on scroll to prevent floating weirdness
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
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <circle cx="5" cy="12" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="19" cy="12" r="1.8" />
                </svg>
            </button>

            {open &&
                createPortal(
                    <>
                        {/* Invisible backdrop to close menu on click outside */}
                        <div
                            className="fixed inset-0 z-[9998]"
                            onClick={() => setOpen(false)}
                        />

                        {/* The Dropdown Menu */}
                        <div
                            style={{
                                top: coords.top,
                                left: coords.left,
                                position: "fixed",
                            }}
                            className="z-[9999] w-36 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
                        >
                            <Link
                                href={viewHref}
                                onClick={() => setOpen(false)}
                                className="block rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            >
                                View
                            </Link>

                            <Link
                                href={editHref}
                                onClick={() => setOpen(false)}
                                className="block rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            >
                                Edit
                            </Link>
                        </div>
                    </>,
                    document.body
                )}
        </>
    );
}