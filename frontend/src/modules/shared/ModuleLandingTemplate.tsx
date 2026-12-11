import { ArrowLeft, ArrowUpRight, Construction, Link2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { getModuleBySlug, type ModuleConfig } from "../../data/modules";
import { Card } from "../../components/ui/Card";
import { ModuleIcon } from "../../components/ui/ModuleIcon";

export interface BlueprintSlot {
  label: string;
  detail: string;
}

interface ModuleLandingTemplateProps {
  module: ModuleConfig;
  blueprintTitle: string;
  blueprintSlots: BlueprintSlot[];
}

export function ModuleLandingTemplate({
  module,
  blueprintTitle,
  blueprintSlots,
}: ModuleLandingTemplateProps) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      {/* Distinct Module Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-blackbox-border bg-blackbox-surface/95 p-6 sm:p-8">
        <div
          className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${module.gradientBar}`}
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${module.accentBorder} ${module.accentBg} ${module.accentText}`}
              >
                <ModuleIcon slug={module.slug} className="h-6 w-6" />
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${module.accentBorder} ${module.accentBg} ${module.accentText}`}
              >
                Module {module.code} · {module.learningMode}
              </span>
              <span className="rounded-full border border-blackbox-border bg-blackbox-bg px-3 py-1 font-mono text-xs text-slate-300">
                Scheduled: {module.targetPhase}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              BLACKBOX {module.name}
            </h1>
            <p className="mt-2 text-base font-medium text-slate-200">{module.tagline}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {module.description}
            </p>
          </div>

          <div className="rounded-2xl border border-blackbox-border bg-blackbox-bg/80 p-4 lg:w-72 shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Sparkles className={`h-3.5 w-3.5 ${module.accentText}`} />
              Flagship Motor Thread
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {module.flagshipExample}
            </p>
          </div>
        </div>
      </section>

      {/* Clear Phase 2 Development Placeholder Banner */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
        <Construction className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="text-sm font-semibold text-amber-200">
            Development Placeholder ({module.targetPhase})
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-100/80">
            Interactive simulation controls for <strong>{module.name}</strong> will be
            implemented in <strong>{module.targetPhase}</strong>. No mock/fake calculations
            are displayed here so the architecture stays clean and deterministic.
          </p>
        </div>
      </div>

      {/* Planned Capabilities & Workspace Blueprint */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-semibold text-white">Planned Capabilities</h2>
          <ul className="mt-4 space-y-3">
            {module.plannedCapabilities.map((cap, idx) => (
              <li key={cap} className="flex items-start gap-3 text-sm text-slate-300">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] ${module.accentBorder} ${module.accentBg} ${module.accentText}`}
                >
                  {idx + 1}
                </span>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-white">{blueprintTitle}</h2>
          <div className="mt-4 space-y-3">
            {blueprintSlots.map((slot) => (
              <div
                key={slot.label}
                className="rounded-xl border border-dashed border-blackbox-border bg-blackbox-bg/60 p-3.5"
              >
                <p className={`text-xs font-semibold ${module.accentText}`}>{slot.label}</p>
                <p className="mt-1 text-xs text-slate-400">{slot.detail}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Connected Modules */}
      <Card className="p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Link2 className="h-4 w-4 text-blackbox-blue" />
          <span>Connected Ecosystem Modules</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {module.connectedModules.map((rel) => {
            const target = getModuleBySlug(rel.slug);
            return (
              <Link
                key={rel.slug}
                to={target.route}
                className="flex items-center justify-between rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-4 transition hover:border-blackbox-blue/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${target.accentBorder} ${target.accentBg} ${target.accentText}`}
                  >
                    <ModuleIcon slug={target.slug} className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{target.name}</p>
                    <p className="text-xs text-slate-400">{rel.reason}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500" />
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
