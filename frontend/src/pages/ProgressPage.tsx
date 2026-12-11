import { useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../app/AuthContext";
import { BLACKBOX_MODULES, getModuleBySlug, type ModuleSlug } from "../data/modules";
import { CONCEPT_MASTERY_PREVIEW, RECENT_ACTIVITY_PREVIEW } from "../data/mockStudent";
import {
  fetchConceptMastery,
  fetchProgressSummary,
  fetchRecommendations,
  type ConceptMasteryItem,
  type ProgressSummary,
  type RecommendationItem,
} from "../services/progressService";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { ModuleIcon } from "../components/ui/ModuleIcon";

function toModuleSlug(backendModule: string): ModuleSlug {
  return backendModule === "what_if" ? "what-if" : (backendModule as ModuleSlug);
}

export function ProgressPage() {
  const { isLiveSession } = useAuth();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [mastery, setMastery] = useState<ConceptMasteryItem[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);

  useEffect(() => {
    if (!isLiveSession) return;
    fetchProgressSummary().then(setSummary).catch(() => setSummary(null));
    fetchConceptMastery().then(setMastery).catch(() => setMastery([]));
    fetchRecommendations().then(setRecommendations).catch(() => setRecommendations([]));
  }, [isLiveSession]);

  return (
    <div className="space-y-8">
      <div>
        <Badge tone="violet" className="mb-2">
          Progress &amp; Concept Mastery
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Learning Progress
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Mastery is computed from measurable performance indicators across modules.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Evaluated Concepts</span>
            <Compass className="h-4 w-4 text-blackbox-blue" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {summary ? `${summary.evaluated_concepts} / ${summary.total_concepts}` : "0 / 5"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {isLiveSession ? "Live PostgreSQL mastery tracking" : "Sign in to load persisted mastery"}
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Sessions</span>
            <CheckCircle2 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {summary ? summary.completed_sessions : 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary ? `${summary.total_sessions} total started` : "First scenario launches in Phase 4"}
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average Mastery</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {summary ? `${summary.average_mastery}%` : "0%"}
          </p>
          <p className="mt-1 text-xs text-slate-400">Weighted across evaluated concepts</p>
        </Card>
      </div>

      {/* Concept Mastery Breakdown */}
      <Card className="p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Concept Mastery Matrix</h2>
            <p className="text-xs text-slate-400">
              Scores update incrementally from verified module evaluations.
            </p>
          </div>
          <Badge tone="neutral">
            {isLiveSession ? "Live API (/progress/mastery)" : "Preview Matrix"}
          </Badge>
        </div>

        <div className="mt-5 space-y-4">
          {isLiveSession && mastery.length > 0
            ? mastery.map((item) => (
                <div
                  key={item.concept_slug}
                  className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.concept_title}</p>
                      <p className="text-xs text-slate-400">
                        {item.domain} · {item.attempts_count} attempt(s)
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-300">
                      {item.mastery_score}%
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blackbox-blue to-blackbox-violet transition-all"
                      style={{ width: `${item.mastery_score}%` }}
                    />
                  </div>
                </div>
              ))
            : CONCEPT_MASTERY_PREVIEW.map((item) => (
                <div
                  key={item.concept}
                  className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.concept}</p>
                      <p className="text-xs text-slate-400">{item.domain}</p>
                    </div>
                    <span className="font-mono text-xs text-slate-300">{item.score}%</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blackbox-blue to-blackbox-violet transition-all"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.modulesLinked.map((slug) => {
                      const mod = getModuleBySlug(slug);
                      return (
                        <Link
                          key={slug}
                          to={mod.route}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition hover:brightness-125 ${mod.accentBorder} ${mod.accentBg} ${mod.accentText}`}
                        >
                          <ModuleIcon slug={slug} className="h-3 w-3" />
                          {mod.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
        </div>
      </Card>

      {/* Recommendations & Module Readiness */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-white">Module Readiness</h2>
          <div className="mt-4 space-y-3">
            {BLACKBOX_MODULES.map((mod) => (
              <Link
                key={mod.slug}
                to={mod.route}
                className="flex items-center justify-between rounded-xl border border-blackbox-border bg-blackbox-bg/60 p-3.5 transition hover:border-blackbox-blue/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${mod.accentBorder} ${mod.accentBg} ${mod.accentText}`}
                  >
                    <ModuleIcon slug={mod.slug} className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{mod.name}</p>
                    <p className="text-xs text-slate-400">{mod.learningMode}</p>
                  </div>
                </div>
                <Badge tone="neutral">{mod.targetPhase}</Badge>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-white">
            {isLiveSession && recommendations.length > 0
              ? "Recommended Next Concepts"
              : "Upcoming Activity Queue"}
          </h2>
          <div className="mt-4 space-y-3">
            {isLiveSession && recommendations.length > 0
              ? recommendations.slice(0, 4).map((rec) => {
                  const mod = getModuleBySlug(toModuleSlug(rec.recommended_module));
                  return (
                    <Link
                      key={rec.concept_slug}
                      to={mod.route}
                      className="block rounded-xl border border-blackbox-border bg-blackbox-bg/60 p-3.5 transition hover:border-blackbox-blue/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${mod.accentText}`}>
                          {mod.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {rec.current_mastery}% mastery
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-white">{rec.concept_title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{rec.reason}</p>
                    </Link>
                  );
                })
              : RECENT_ACTIVITY_PREVIEW.map((item) => {
                  const mod = getModuleBySlug(item.module);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-blackbox-border bg-blackbox-bg/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${mod.accentText}`}>
                          {mod.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="h-3 w-3" />
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{item.summary}</p>
                    </div>
                  );
                })}
          </div>
        </Card>
      </div>
    </div>
  );
}
