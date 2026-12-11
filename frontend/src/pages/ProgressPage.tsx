import { Award, CheckCircle2, Clock, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { BLACKBOX_MODULES, getModuleBySlug } from "../data/modules";
import { CONCEPT_MASTERY_PREVIEW, RECENT_ACTIVITY_PREVIEW } from "../data/mockStudent";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { ModuleIcon } from "../components/ui/ModuleIcon";

export function ProgressPage() {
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
          Mastery is computed from measurable performance indicators across modules (connected
          to PostgreSQL in Phase 3 &amp; Phase 9).
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Evaluated Concepts</span>
            <Compass className="h-4 w-4 text-blackbox-blue" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">0 / 4</p>
          <p className="mt-1 text-xs text-slate-400">
            Awaiting interactive module runs in Phases 4–8
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Investigations</span>
            <CheckCircle2 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">0</p>
          <p className="mt-1 text-xs text-slate-400">First scenario launches in Phase 4</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Achievements</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">Phase 9</p>
          <p className="mt-1 text-xs text-slate-400">Cross-module milestones unlock together</p>
        </Card>
      </div>

      {/* Concept Mastery Breakdown */}
      <Card className="p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Concept Mastery Matrix</h2>
            <p className="text-xs text-slate-400">
              Scores stay at 0% until verified runs and evaluations are recorded.
            </p>
          </div>
          <Badge tone="neutral">Live tracking in Phase 3 / 9</Badge>
        </div>

        <div className="mt-5 space-y-4">
          {CONCEPT_MASTERY_PREVIEW.map((item) => (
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

      {/* Module Roadmap Status + Recent Activity */}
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
          <h2 className="text-lg font-semibold text-white">Upcoming Activity Queue</h2>
          <div className="mt-4 space-y-3">
            {RECENT_ACTIVITY_PREVIEW.map((item) => {
              const mod = getModuleBySlug(item.module);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-blackbox-border bg-blackbox-bg/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${mod.accentText}`}>{mod.name}</span>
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
