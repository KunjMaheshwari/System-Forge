"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, ApiError, type AuthUser } from "@/lib/api";

interface RecentEntry {
  href: string;
  title: string;
  category: string;
  visitedAt: string;
}

interface PlatformContextValue {
  user: AuthUser | null;
  authChecked: boolean;
  backendOnline: boolean;
  completedSlugs: string[];
  bookmarkedSlugs: string[];
  recentEntries: RecentEntry[];
  toggleComplete: (slug: string) => Promise<void>;
  toggleBookmark: (slug: string) => Promise<void>;
  recordVisit: (entry: Omit<RecentEntry, "visitedAt">) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const LS_COMPLETED = "systemforge_completed_v1";
const LS_BOOKMARKS = "systemforge_bookmarks_v1";
const LS_RECENT = "systemforge_recent_v1";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([]);
  const [recentEntries, setRecentEntries] = useState<RecentEntry[]>([]);

  const hydrateGuest = useCallback(() => {
    setCompletedSlugs(readJson<string[]>(LS_COMPLETED, []));
    setBookmarkedSlugs(readJson<string[]>(LS_BOOKMARKS, []));
    setRecentEntries(readJson<RecentEntry[]>(LS_RECENT, []));
  }, []);

  const hydrateAccountData = useCallback(async () => {
    try {
      const [prog, bms] = await Promise.all([api.progress.list(), api.bookmarks.list()]);
      setCompletedSlugs(
        prog.filter((p) => p.status === "COMPLETED").map((p) => p.lessonSlug)
      );
      setBookmarkedSlugs(bms.map((b) => b.lessonSlug));
    } catch {
      // keep current state on transient error
    }
  }, []);

  useEffect(() => {
    let active = true;
    hydrateGuest();
    api.auth
      .me()
      .then(async (u) => {
        if (!active) return;
        setUser(u);
        setBackendOnline(true);
        await hydrateAccountData();
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          setBackendOnline(true);
          setUser(null);
        } else {
          setBackendOnline(false);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [hydrateGuest, hydrateAccountData]);

  const toggleComplete = useCallback(
    async (slug: string) => {
      const isCurrentlyDone = completedSlugs.includes(slug);
      const next = isCurrentlyDone
        ? completedSlugs.filter((s) => s !== slug)
        : [...completedSlugs, slug];
      setCompletedSlugs(next);
      if (user) {
        try {
          await api.progress.upsert(
            slug,
            isCurrentlyDone ? "IN_PROGRESS" : "COMPLETED",
            isCurrentlyDone ? 50 : 100
          );
        } catch {
          // revert on failure
          setCompletedSlugs(completedSlugs);
        }
      } else if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_COMPLETED, JSON.stringify(next));
      }
    },
    [completedSlugs, user]
  );

  const toggleBookmark = useCallback(
    async (slug: string) => {
      const exists = bookmarkedSlugs.includes(slug);
      const next = exists
        ? bookmarkedSlugs.filter((s) => s !== slug)
        : [...bookmarkedSlugs, slug];
      setBookmarkedSlugs(next);
      if (user) {
        try {
          if (exists) await api.bookmarks.remove(slug);
          else await api.bookmarks.add(slug);
        } catch {
          setBookmarkedSlugs(bookmarkedSlugs);
        }
      } else if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_BOOKMARKS, JSON.stringify(next));
      }
    },
    [bookmarkedSlugs, user]
  );

  const recordVisit = useCallback((entry: Omit<RecentEntry, "visitedAt">) => {
    setRecentEntries((prev) => {
      const filtered = prev.filter((r) => r.href !== entry.href);
      const next = [{ ...entry, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 8);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_RECENT, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const u = await api.auth.login(email, password);
      setUser(u);
      setBackendOnline(true);
      await hydrateAccountData();
    },
    [hydrateAccountData]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const u = await api.auth.register(name, email, password);
      setUser(u);
      setBackendOnline(true);
      await hydrateAccountData();
    },
    [hydrateAccountData]
  );

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      setUser(null);
      hydrateGuest();
    }
  }, [hydrateGuest]);

  return (
    <PlatformContext.Provider
      value={{
        user,
        authChecked,
        backendOnline,
        completedSlugs,
        bookmarkedSlugs,
        recentEntries,
        toggleComplete,
        toggleBookmark,
        recordVisit,
        login,
        register,
        logout,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform must be used within PlatformProvider");
  return ctx;
}
