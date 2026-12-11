import { useState } from "react";
import {
  BarChart3,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { BLACKBOX_MODULES } from "../data/modules";
import { ModuleIcon } from "../components/ui/ModuleIcon";
import { SystemHealthPill } from "../components/ui/SystemHealthPill";

const CORE_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/progress", label: "Learning Progress", icon: BarChart3 },
  { to: "/profile", label: "Student Profile", icon: User },
];

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { student, isLiveSession, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blackbox-blue to-blackbox-violet shadow-glow-blue">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wider text-white">BLACKBOX</p>
            <p className="text-[11px] text-slate-400">Experiential Ecosystem</p>
          </div>
        </Link>

        <div className="mt-6">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          <nav className="mt-2 space-y-1">
            {CORE_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? "border border-blackbox-blue/40 bg-blackbox-blue/15 text-white shadow-glow-blue"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-6">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Learning Modules
          </p>
          <nav className="mt-2 space-y-1">
            {BLACKBOX_MODULES.map((mod) => (
              <NavLink
                key={mod.slug}
                to={mod.route}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-all ${
                    isActive
                      ? `border ${mod.accentBorder} ${mod.accentBg} text-white`
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <ModuleIcon slug={mod.slug} className={`h-4 w-4 ${mod.accentText}`} />
                  <span className="font-medium">{mod.name}</span>
                </span>
                <span className="font-mono text-[10px] text-slate-500">{mod.code}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="space-y-3 border-t border-blackbox-border pt-4">
        <div className="px-1">
          <SystemHealthPill />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-blackbox-border bg-blackbox-bg/70 px-3 py-2.5">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 items-center gap-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blackbox-blue to-blackbox-violet text-xs font-bold text-white">
              {student.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{student.fullName}</p>
              <p className="truncate text-[11px] text-slate-400">{student.learningLevel}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-blackbox-bg text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-blackbox-border bg-blackbox-surface/80 backdrop-blur-md">
        <div className="sticky top-0 h-screen overflow-y-auto w-[272px]">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-blackbox-border bg-blackbox-surface">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-blackbox-border bg-blackbox-bg/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-blackbox-border bg-blackbox-surface p-2 text-slate-300 hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Overview</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center rounded-full border border-blackbox-border bg-blackbox-surface px-2.5 py-1 text-[11px] font-medium text-slate-300">
              {isLiveSession ? "JWT Authenticated" : "Preview Session"}
            </span>
            <div className="hidden sm:block">
              <SystemHealthPill compact />
            </div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-full border border-blackbox-border bg-blackbox-surface px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blackbox-blue/50"
            >
              <span className="h-2 w-2 rounded-full bg-blackbox-violet" />
              <span>@{student.username}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 bg-grid-pattern bg-grid-sm px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
