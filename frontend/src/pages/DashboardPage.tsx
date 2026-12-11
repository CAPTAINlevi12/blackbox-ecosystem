import { useEffect, useState } from "react";
import { ArrowRight, Clock, Flame, Layers, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../app/AuthContext";
import { BLACKBOX_MODULES, getModuleBySlug, type ModuleSlug } from "../data/modules";
import { RECENT_ACTIVITY_PREVIEW } from "../data/mockStudent";
import {
  fetchProgressHistory,
  fetchProgressSummary,
  type ActivityHistoryItem,
  type ProgressSummary,
} from "../services/progressService";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { ModuleCard } from "../components/ui/ModuleCard";
import { ModuleIcon } from "../components/ui/ModuleIcon";

function toModuleSlug(backendModule: string): ModuleSlug {
  if (backendModule === "what_if") return "what-if";
  if (
    backendModule === "investigate" ||
    backendModule === "explore" ||
    backendModule === "lab" ||
    backendModule === "construct"
  ) {
    return backendModule;
  }
  return "investigate";
}

export function DashboardPage() {
  const { student, isLiveSession } = useAuth();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [history, setHistory] = useState<ActivityHistoryItem[]>([]);

  useEffect(() => {
    if (!isLiveSession) return;
    fetchProgressSummary().then(setSummary).catch(() => setSummary(null));
    fetchProgressHistory(5)
      .then((res) => setHistory(res.items))
      .catch(() => setHistory([]));
  }, [isLiveSession]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="blue" className="mb-2">
            {isLiveSession ? "Live Session · PostgreSQL Connected" : "UI Workspace · Preview Mode"}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, {student.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Choose one of the five BLACKBOX experiential modules or review your progress.
          </p>
        </div>

        <Link
          to="/progress"
          className="inline-flex items-center gap-2 rounded-xl border border-blackbox-border bg-blackbox-surface px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-blackbox-blue/60 hover:text-white"
        >
          View Learning Progress
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              {isLiveSession ? "Recorded Sessions" : "Modules Ready in Roadmap"}
            </span>
            <Layers className="h-4 w-4 text-blackbox-blue" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {isLiveSession && summary ? `${summary.total_sessions} Sessions` : "5 Modules"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {isLiveSession && summary
              ? `${summary.completed_sessions} completed · ${summary.evaluated_concepts}/${summary.total_concepts} concepts`
              : "Shell & routes active · simulations built in Phases 4–8"}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Level</span>
            <Target className="h-4 w-4 text-blackbox-violet" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{student.learningLevel}</p>
          <p className="mt-1 text-xs text-slate-400">
            {isLiveSession && summary
              ? `Average concept mastery: ${summary.average_mastery}%`
              : "Adaptive coaching connects in Phase 9"}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Flagship Journey</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">Electric Motor</p>
          <p className="mt-1 text-xs text-slate-400">
            Explore → Lab → Construct → What If? → Investigate
          </p>
        </Card>
      </div>

      {/* Five Module Cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Experiential Modules</h2>
          <span className="text-xs text-slate-400">5 distinct learning approaches</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {BLACKBOX_MODULES.map((mod) => (
            <ModuleCard key={mod.slug} module={mod} />
          ))}
        </div>
      </section>

      {/* Recent Activity Section */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
          <span className="text-xs text-slate-500">
            {isLiveSession ? "Synced from /api/v1/progress/history" : "Sign in to load live session history"}
          </span>
        </div>

        <Card className="divide-y divide-blackbox-border overflow-hidden">
          {isLiveSession ? (
            history.length > 0 ? (
              history.map((item) => {
                const mod = getModuleBySlug(toModuleSlug(item.module));
                return (
                  <Link
                    key={item.id}
                    to={mod.route}
                    className="flex flex-col gap-3 p-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${mod.accentBorder} ${mod.accentBg} ${mod.accentText}`}
                      >
                        <ModuleIcon slug={mod.slug} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.scenario_key}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {mod.name} · Status: {item.status}
                          {item.score !== null ? ` · Score: ${item.score}%` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{new Date(item.started_at).toLocaleDateString()}</span>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                No sessions recorded yet. Interactive module sessions start in Phase 4.
              </div>
            )
          ) : (
            RECENT_ACTIVITY_PREVIEW.map((item) => {
              const mod = getModuleBySlug(item.module);
              return (
                <Link
                  key={item.id}
                  to={mod.route}
                  className="flex flex-col gap-3 p-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${mod.accentBorder} ${mod.accentBg} ${mod.accentText}`}
                    >
                      <ModuleIcon slug={mod.slug} className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <span className={`text-xs font-medium ${mod.accentText}`}>{mod.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{item.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 sm:shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{item.timestamp}</span>
                  </div>
                </Link>
              );
            })
          )}
        </Card>
      </section>
    </div>
  );
}
