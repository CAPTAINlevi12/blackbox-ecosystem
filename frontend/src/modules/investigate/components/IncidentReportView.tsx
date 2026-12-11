import { Award, CheckCircle2, RotateCcw, ShieldAlert, Wrench } from "lucide-react";
import type { InvestigationSubmitResponse } from "../investigateService";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

interface IncidentReportViewProps {
  result: InvestigationSubmitResponse;
  onReset: () => void;
}

export function IncidentReportView({ result, onReset }: IncidentReportViewProps) {
  const { evaluation, report } = result;

  return (
    <div className="space-y-6">
      {/* Score Header */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone={evaluation.root_cause_correct ? "emerald" : "amber"}>
              {evaluation.root_cause_correct
                ? "Root Cause Verified"
                : "Root Cause Needs Review"}
            </Badge>
            <h2 className="mt-2 text-2xl font-bold text-white">Final Incident Report</h2>
            <p className="mt-1 text-sm text-slate-300">{report.executive_summary}</p>
          </div>

          <div className="rounded-2xl border border-blackbox-border bg-blackbox-bg px-6 py-4 text-center shrink-0">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Total Score</p>
            <p className="mt-1 text-3xl font-extrabold text-white">
              {evaluation.total_score}
              <span className="text-base font-medium text-slate-500">/100</span>
            </p>
            {result.mastery_score !== null && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-400">
                <Award className="h-3.5 w-3.5" />
                Concept Mastery: {result.mastery_score}%
              </p>
            )}
          </div>
        </div>

        {/* Deterministic Breakdown */}
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3.5">
            <p className="text-xs text-slate-400">Evidence Collected</p>
            <p className="mt-1 text-lg font-bold text-white">{evaluation.evidence_score} / 50</p>
          </div>
          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3.5">
            <p className="text-xs text-slate-400">Root Cause</p>
            <p className="mt-1 text-lg font-bold text-white">{evaluation.root_cause_score} / 40</p>
          </div>
          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3.5">
            <p className="text-xs text-slate-400">Hypothesis</p>
            <p className="mt-1 text-lg font-bold text-white">{evaluation.hypothesis_score} / 10</p>
          </div>
          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3.5">
            <p className="text-xs text-slate-400">Hint Penalty</p>
            <p className="mt-1 text-lg font-bold text-amber-300">-{evaluation.hint_penalty}</p>
          </div>
        </div>
      </Card>

      {/* Assessment Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Evidence &amp; Assumption Review
          </h3>
          <p className="text-xs leading-relaxed text-slate-300">{report.evidence_assessment}</p>
          <p className="text-xs leading-relaxed text-slate-400">
            {report.incorrect_assumptions_analysis}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {evaluation.critical_evidence_found.map((id) => (
              <Badge key={id} tone="emerald">
                Found: {id}
              </Badge>
            ))}
            {evaluation.critical_evidence_missed.map((id) => (
              <Badge key={id} tone="amber">
                Missed: {id}
              </Badge>
            ))}
            {evaluation.red_herrings_selected.map((id) => (
              <Badge key={id} tone="neutral">
                Red Herring: {id}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            Verified Root Cause &amp; Feedback
          </h3>
          <p className="text-xs leading-relaxed text-slate-200">
            {report.correct_root_cause_explanation}
          </p>
          <p className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-xs text-blue-200">
            {report.performance_feedback}
          </p>
        </Card>
      </div>

      {/* Remediation Steps */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Wrench className="h-4 w-4 text-blackbox-violet" />
            Recommended Engineering Remediation
          </h3>
          <Button type="button" variant="secondary" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Investigate Again
          </Button>
        </div>
        <ul className="mt-4 space-y-2.5">
          {report.remediation_steps.map((step, idx) => (
            <li key={step} className="flex items-start gap-3 text-xs text-slate-300">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blackbox-elevated font-mono text-[11px] text-amber-300">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
