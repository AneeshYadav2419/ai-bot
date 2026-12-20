"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

interface NavbarProps {
  email?: string;
}

export default function Navbar({ email }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  const firstLetter = email?.trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogin = () => {
    if (loginLoading) return;
    setLoginLoading(true);
    window.location.href = "/api/auth/login";
  };

  const handleLogout = async () => {
    if (logoutLoading) return;
    setLogoutLoading(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      window.location.href = "/";
    } catch {
      // Fall back to full navigation logout endpoint.
      window.location.href = "/api/auth/logout";
    }
  };

  const isDashboard = pathname?.startsWith("/dashboard");
  const isEmbed = pathname?.startsWith("/embed");

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-zinc-900 font-semibold tracking-tight text-base shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center shadow-xs">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <span>
              Support<span className="text-zinc-400">AI</span>
            </span>
          </Link>

          {email && (
            <nav
              aria-label="Primary navigation"
              className="hidden sm:flex items-center gap-1"
            >
              <Link
                href="/dashboard"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isDashboard
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/70"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/embed"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isEmbed
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/70"
                }`}
              >
                Embed Widget
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {email ? (
            <div className="relative" ref={popupRef}>
              <button
                type="button"
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
              >
                <span className="w-7 h-7 rounded-full bg-zinc-950 text-white text-xs font-semibold flex items-center justify-center">
                  {firstLetter}
                </span>
                <span className="hidden md:inline text-xs font-medium text-zinc-700 max-w-[160px] truncate">
                  {email}
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-zinc-100">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Signed in as
                      </p>
                      <p className="text-xs font-medium text-zinc-800 truncate mt-0.5">
                        {email}
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        role="menuitem"
                        href="/dashboard"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-zinc-400">
                          <rect x="3" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="14" width="7" height="7" rx="1" />
                          <rect x="3" y="14" width="7" height="7" rx="1" />
                        </svg>
                        Dashboard
                      </Link>
                      <Link
                        role="menuitem"
                        href="/embed"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-zinc-400">
                          <polyline points="16 18 22 12 16 6" />
                          <polyline points="8 6 2 12 8 18" />
                        </svg>
                        Embed Widget
                      </Link>
                    </div>
                    <div className="border-t border-zinc-100 py-1">
                      <button
                        role="menuitem"
                        type="button"
                        disabled={logoutLoading}
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        {logoutLoading ? "Signing out..." : "Sign out"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={loginLoading}
              className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
            >
              {loginLoading ? "Redirecting..." : "Sign in"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
