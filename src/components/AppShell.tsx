"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bookmark,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  Code2,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Network,
  PenTool,
  Search,
  Settings,
  Terminal,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  ALL_LESSONS,
  COMPANY_GUIDES,
  CURRICULUM_COUNTS,
  INTERVIEW_QUESTION_BANK,
} from "@/data/lessons";
import { usePlatform } from "@/context/PlatformContext";

interface NavDef {
  label: string;
  href: string;
  count?: number;
  group: "CORE" | "CURRICULUM" | "WORKBENCH" | "INTERVIEW" | "SYSTEM";
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_DEFS: NavDef[] = [
  { label: "Overview", href: "/", group: "CORE", icon: LayoutDashboard },
  { label: "Learning Roadmap", href: "/roadmap", count: 8, group: "CORE", icon: GitBranch },
  { label: "Fundamentals", href: "/fundamentals", count: CURRICULUM_COUNTS.fundamentals, group: "CURRICULUM", icon: BookOpen },
  { label: "High-Level Design", href: "/hld", count: CURRICULUM_COUNTS.hld, group: "CURRICULUM", icon: Network },
  { label: "LLD (Java 21)", href: "/lld", count: CURRICULUM_COUNTS.lld, group: "CURRICULUM", icon: Terminal },
  { label: "Design Patterns", href: "/patterns", count: CURRICULUM_COUNTS.patterns, group: "CURRICULUM", icon: LayoutGrid },
  { label: "Arch Playground", href: "/playground", group: "WORKBENCH", icon: PenTool },
  { label: "Simulations", href: "/simulations", count: 2, group: "WORKBENCH", icon: Activity },
  { label: "Java Code Lab", href: "/code-lab", group: "WORKBENCH", icon: Code2 },
  { label: "Interview Questions", href: "/questions", count: CURRICULUM_COUNTS.questions, group: "INTERVIEW", icon: HelpCircle },
  { label: "Company Packs", href: "/companies", count: CURRICULUM_COUNTS.companies, group: "INTERVIEW", icon: Building2 },
  { label: "Study Progress", href: "/analytics", group: "SYSTEM", icon: BarChart3 },
  { label: "Settings", href: "/settings", group: "SYSTEM", icon: Settings },
];

const GROUPS: { key: NavDef["group"]; label: string }[] = [
  { key: "CORE", label: "Platform" },
  { key: "CURRICULUM", label: "Curriculum" },
  { key: "WORKBENCH", label: "Workbench" },
  { key: "INTERVIEW", label: "Interview Prep" },
  { key: "SYSTEM", label: "System" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, backendOnline, bookmarkedSlugs, toggleBookmark, login, register, logout } =
    usePlatform();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    CORE: true,
    CURRICULUM: true,
    WORKBENCH: true,
    INTERVIEW: true,
    SYSTEM: true,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setBookmarksOpen(false);
        setAuthModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchIndex = useMemo(() => {
    const lessonItems = ALL_LESSONS.map((l) => ({
      title: l.title,
      subtitle: l.module,
      href: `/${l.category}/${l.slug}`,
      tag: l.category.toUpperCase(),
    }));
    const questionItems = INTERVIEW_QUESTION_BANK.map((q) => ({
      title: q.title,
      subtitle: `${q.category} · ${q.difficulty}`,
      href: `/questions/${q.slug}`,
      tag: "QUESTION",
    }));
    const companyItems = COMPANY_GUIDES.map((c) => ({
      title: `${c.name} Interview Guide`,
      subtitle: c.targetLevels,
      href: `/companies/${c.slug}`,
      tag: "COMPANY",
    }));
    return [
      { title: "Architecture Playground", subtitle: "Interactive diagram editor & simulation", href: "/playground", tag: "LAB" },
      { title: "Java Code Lab", subtitle: "Java 21 coding & execution workbench", href: "/code-lab", tag: "IDE" },
      ...lessonItems,
      ...questionItems,
      ...companyItems,
    ];
  }, []);

  const filteredSearch = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return searchIndex.slice(0, 12);
    return searchIndex
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.tag.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [cmdQuery, searchIndex]);

  const bookmarkedLessons = useMemo(
    () =>
      bookmarkedSlugs
        .map((slug) => ALL_LESSONS.find((l) => l.slug === slug))
        .filter((l): l is NonNullable<typeof l> => Boolean(l)),
    [bookmarkedSlugs]
  );

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (authMode === "register") {
        await register(authName.trim(), authEmail.trim(), authPassword);
      } else {
        await login(authEmail.trim(), authPassword);
      }
      setAuthModalOpen(false);
      setAuthName("");
      setAuthEmail("");
      setAuthPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#0A0A0A]">
      <div className="flex flex-col overflow-y-auto">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#292929] px-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F97316] font-mono text-[12px] font-semibold text-[#0A0A0A]">
              SF
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#F5F3EE]">
              SystemForge
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-[4px] text-[#A3A3A3] hover:bg-[#141414] hover:text-[#F5F3EE] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-4 p-4" aria-label="Primary Navigation">
          {GROUPS.map((group) => {
            const items = NAV_DEFS.filter((item) => item.group === group.key);
            const isExpanded = openGroups[group.key];
            return (
              <div key={group.key} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setOpenGroups((p) => ({ ...p, [group.key]: !p[group.key] }))}
                  className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1 text-left text-[12px] font-medium text-[#737373] transition-colors hover:text-[#A3A3A3]"
                >
                  <span>{group.label}</span>
                  {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>

                {isExpanded && (
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = isNavActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`group flex min-h-[36px] items-center justify-between rounded-[4px] px-2.5 py-1.5 text-[14px] transition-colors ${
                            active
                              ? "bg-[#141414] font-medium text-[#F5F3EE]"
                              : "text-[#A3A3A3] hover:bg-[#141414]/60 hover:text-[#F5F3EE]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? "text-[#F97316]" : "text-[#737373] group-hover:text-[#A3A3A3]"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.count !== undefined && (
                            <span
                              className={`ml-2 shrink-0 font-mono text-[12px] tabular-nums ${
                                active ? "text-[#F97316]" : "text-[#737373]"
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#292929] px-5 py-3.5">
        <p className="text-[12px] text-[#A3A3A3]">
          {user ? `Signed in: ${user.name}` : "Guest learning mode"}
        </p>
        <p className="text-[12px] text-[#737373]">
          {backendOnline ? "API connected" : "Local browser storage"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F3EE]">
      <aside className="fixed left-0 top-0 z-40 hidden h-full w-64 border-r border-[#292929] bg-[#0A0A0A] lg:block">
        {renderSidebarContent()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-[#292929] bg-[#0A0A0A]">{renderSidebarContent()}</div>
          <button
            type="button"
            className="flex-1 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-label="Dismiss sidebar"
          />
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#292929] bg-[#0A0A0A] px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#292929] bg-[#141414] text-[#A3A3A3] hover:text-[#F5F3EE] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="flex h-10 w-48 items-center justify-between rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-left text-[14px] text-[#A3A3A3] transition-colors hover:border-[#737373] hover:text-[#F5F3EE] sm:w-80"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0 text-[#737373]" />
                <span className="truncate">Search lessons and topics...</span>
              </span>
              <kbd className="rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[11px] text-[#737373]">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBookmarksOpen((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-2 rounded-[4px] border px-3 text-[14px] transition-colors ${
                bookmarksOpen
                  ? "border-[#F97316] bg-[#141414] text-[#F97316]"
                  : "border-[#292929] bg-[#141414] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
              }`}
              aria-label="Bookmarks"
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">
                Bookmarks{bookmarkedLessons.length > 0 ? ` (${bookmarkedLessons.length})` : ""}
              </span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-[14px] text-[#A3A3A3] hover:border-[#737373] hover:text-[#F5F3EE]"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthModalOpen(true);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-[14px] text-[#F5F3EE] hover:border-[#737373]"
              >
                <User className="h-4 w-4 text-[#F97316]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </div>

      {/* Real Bookmarks Drawer */}
      {bookmarksOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            className="flex-1 bg-black/60"
            onClick={() => setBookmarksOpen(false)}
            aria-label="Close bookmarks"
          />
          <div className="flex h-full w-80 flex-col border-l border-[#292929] bg-[#141414] sm:w-96">
            <div className="flex h-16 items-center justify-between border-b border-[#292929] px-5">
              <span className="text-[15px] font-medium text-[#F5F3EE]">Saved Bookmarks</span>
              <button
                type="button"
                onClick={() => setBookmarksOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-[4px] text-[#737373] hover:bg-[#1C1C1C] hover:text-[#F5F3EE]"
                aria-label="Close bookmarks drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-[#292929] overflow-y-auto">
              {bookmarkedLessons.length === 0 ? (
                <div className="p-6 text-[14px] leading-[22px] text-[#A3A3A3]">
                  No bookmarks saved yet. Open any lesson and click{" "}
                  <strong className="text-[#F5F3EE]">Bookmark</strong> to pin it here.
                </div>
              ) : (
                bookmarkedLessons.map((lesson) => (
                  <div key={lesson.slug} className="flex items-start justify-between gap-3 px-5 py-4">
                    <Link
                      href={`/${lesson.category}/${lesson.slug}`}
                      onClick={() => setBookmarksOpen(false)}
                      className="min-w-0 flex-1"
                    >
                      <p className="text-[15px] font-medium text-[#F5F3EE] hover:text-[#F97316]">
                        {lesson.title}
                      </p>
                      <p className="mt-1 text-[13px] text-[#A3A3A3]">{lesson.module}</p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(lesson.slug)}
                      className="mt-1 text-[#737373] hover:text-[#F97316]"
                      aria-label={`Remove ${lesson.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Command Palette (⌘K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-24">
          <div className="w-full max-w-xl overflow-hidden rounded-[6px] border border-[#292929] bg-[#141414]">
            <div className="flex items-center border-b border-[#292929] bg-[#0A0A0A] px-4">
              <Search className="h-4 w-4 text-[#737373]" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to lesson, HLD, LLD, pattern, or company..."
                className="h-12 w-full bg-transparent px-3 text-[15px] text-[#F5F3EE] placeholder-[#737373] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded-[4px] border border-[#292929] px-2 py-0.5 font-mono text-[12px] text-[#737373] hover:text-[#F5F3EE]"
              >
                Esc
              </button>
            </div>
            <div className="max-h-80 divide-y divide-[#292929] overflow-y-auto">
              {filteredSearch.map((entry) => (
                <button
                  key={`${entry.href}-${entry.title}`}
                  type="button"
                  onClick={() => {
                    router.push(entry.href);
                    setCmdOpen(false);
                    setCmdQuery("");
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#1C1C1C]"
                >
                  <div className="min-w-0 pr-4">
                    <p className="truncate text-[15px] font-medium text-[#F5F3EE]">{entry.title}</p>
                    <p className="truncate text-[13px] text-[#A3A3A3]">{entry.subtitle}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#737373]">{entry.tag}</span>
                </button>
              ))}
              {filteredSearch.length === 0 && (
                <div className="p-6 text-center text-[14px] text-[#737373]">
                  No matching lessons or topics found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
          <div className="w-full max-w-md rounded-[6px] border border-[#292929] bg-[#141414] p-6">
            <div className="mb-5 flex items-center justify-between border-b border-[#292929] pb-4">
              <h2 className="text-[20px] font-medium text-[#F5F3EE]">
                {authMode === "login" ? "Sign in to SystemForge" : "Create SystemForge account"}
              </h2>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="text-[#737373] hover:text-[#F5F3EE]"
                aria-label="Close sign in dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!backendOnline && (
              <p className="mb-4 rounded-[4px] border border-[#292929] bg-[#0A0A0A] p-3 text-[13px] text-[#A3A3A3]">
                The Spring Boot backend API is currently unreachable. Public learning works without an account; start the backend on port 8080 to sign in and sync progress.
              </p>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "register" && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="block text-[13px] font-medium text-[#F5F3EE]">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="h-10 w-full rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 text-[14px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="block text-[13px] font-medium text-[#F5F3EE]">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="h-10 w-full rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 text-[14px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="block text-[13px] font-medium text-[#F5F3EE]">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="h-10 w-full rounded-[4px] border border-[#292929] bg-[#0A0A0A] px-3 text-[14px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
                />
              </div>

              {authError && <p className="text-[13px] text-[#F97316]">{authError}</p>}

              <button
                type="submit"
                disabled={authSubmitting}
                className="h-10 w-full rounded-[4px] bg-[#F97316] text-[14px] font-medium text-[#0A0A0A] hover:bg-[#FB923C] disabled:opacity-50"
              >
                {authSubmitting
                  ? "Submitting..."
                  : authMode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>

            <div className="mt-4 border-t border-[#292929] pt-4 text-center text-[13px] text-[#A3A3A3]">
              {authMode === "login" ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError(null);
                  }}
                  className="hover:text-[#F5F3EE]"
                >
                  Need an account? <span className="text-[#F97316]">Register</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError(null);
                  }}
                  className="hover:text-[#F5F3EE]"
                >
                  Already have an account? <span className="text-[#F97316]">Sign in</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
