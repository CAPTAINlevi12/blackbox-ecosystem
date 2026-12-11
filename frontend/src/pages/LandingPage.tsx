import { ArrowRight, Layers, Sparkles, Workflow } from "lucide-react";
import { Link } from "react-router-dom";
import { BLACKBOX_MODULES } from "../data/modules";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ModuleCard } from "../components/ui/ModuleCard";
import { SystemHealthPill } from "../components/ui/SystemHealthPill";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-blackbox-bg text-slate-100 bg-grid-pattern bg-grid-sm">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-blackbox-border bg-blackbox-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blackbox-blue to-blackbox-violet shadow-glow-blue">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-wider text-white">BLACKBOX</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <SystemHealthPill compact />
            </div>
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="sm">
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-blackbox-blue/20 via-blackbox-violet/20 to-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <Badge tone="blue" className="mb-5">
            <Layers className="h-3.5 w-3.5" />
            AI-Powered Experiential Learning Ecosystem
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Learn by doing, experimenting, and{" "}
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
              solving real systems
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            BLACKBOX unifies five interactive STEM &amp; engineering modules—from diagnosing
            production failures to running physics experiments, scanning physical objects,
            testing circuits, and constructing working systems.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link to="/dashboard">
              <Button size="lg">
                Launch Student Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" size="lg">
                Create Student Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Five Modules Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blackbox-blue">
              Five Learning Modes
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Explore the BLACKBOX Ecosystem
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            Select any module to preview its workspace and roadmap phase.
          </p>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BLACKBOX_MODULES.map((mod) => (
            <ModuleCard key={mod.slug} module={mod} />
          ))}
        </div>
      </section>

      {/* Interconnected Journey Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <div className="rounded-3xl border border-blackbox-border bg-gradient-to-br from-blackbox-surface via-blackbox-surface to-indigo-950/30 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
            <Workflow className="h-4 w-4" />
            Connected Experience
          </div>
          <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            One continuous journey — example: The Electric Motor
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
            Rather than five isolated tools, concepts flow across modules with shared
            mastery tracking.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-5">
            {[
              { step: "01", mod: "Explore", text: "Inspect a real motor" },
              { step: "02", mod: "Lab", text: "Test its DC circuit" },
              { step: "03", mod: "Construct", text: "Assemble a working unit" },
              { step: "04", mod: "What If?", text: "Stress-test voltage" },
              { step: "05", mod: "Investigate", text: "Diagnose a failure" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3.5"
              >
                <span className="font-mono text-[11px] text-blackbox-blue">{item.step}</span>
                <p className="mt-1 text-sm font-semibold text-white">{item.mod}</p>
                <p className="mt-0.5 text-xs text-slate-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
