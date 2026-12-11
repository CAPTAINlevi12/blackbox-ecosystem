import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ModuleConfig } from "../../data/modules";
import { ModuleIcon } from "./ModuleIcon";

export function ModuleCard({ module }: { module: ModuleConfig }) {
  return (
    <Link
      to={module.route}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blackbox-border bg-blackbox-surface/90 p-5 transition-all duration-200 hover:-translate-y-1 hover:bg-blackbox-elevated/90 ${module.accentRing}`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${module.gradientBar} opacity-75 transition-opacity group-hover:opacity-100`}
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${module.accentBorder} ${module.accentBg} ${module.accentText} transition-transform duration-200 group-hover:scale-105`}
          >
            <ModuleIcon slug={module.slug} className="h-5 w-5" />
          </div>
          <span className="rounded-full border border-blackbox-border bg-blackbox-bg/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
            {module.code} · {module.targetPhase}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-white">{module.name}</h3>
            <span className={`text-xs font-medium ${module.accentText}`}>
              {module.learningMode}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            {module.tagline}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-blackbox-border/80 pt-3.5 text-xs">
        <span className="text-slate-400 group-hover:text-slate-200 transition-colors">
          Open module workspace
        </span>
        <ArrowUpRight className="h-4 w-4 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
      </div>
    </Link>
  );
}
