import { Lightbulb, Pin, Send, X } from "lucide-react";
import type { HintResponse, RootCauseOption } from "../investigateService";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

interface InvestigationWorkbenchProps {
  pinnedIds: string[];
  onRemovePin: (id: string) => void;
  hypothesis: string;
  onChangeHypothesis: (value: string) => void;
  selectedRootCause: string;
  onSelectRootCause: (key: string) => void;
  rootCauseOptions: RootCauseOption[];
  hints: HintResponse[];
  requestingHint: boolean;
  onRequestHint: () => void;
  submitting: boolean;
  onSubmit: () => void;
  submitError: string | null;
}

export function InvestigationWorkbench({
  pinnedIds,
  onRemovePin,
  hypothesis,
  onChangeHypothesis,
  selectedRootCause,
  onSelectRootCause,
  rootCauseOptions,
  hints,
  requestingHint,
  onRequestHint,
  submitting,
  onSubmit,
  submitError,
}: InvestigationWorkbenchProps) {
  return (
    <div className="space-y-5">
      {/* 1. Evidence Locker */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Pin className="h-4 w-4 text-amber-400" />
            Evidence Locker
          </h3>
          <span className="rounded-full border border-blackbox-border bg-blackbox-bg px-2.5 py-0.5 font-mono text-xs text-amber-300">
            {pinnedIds.length} pinned
          </span>
        </div>

        {pinnedIds.length === 0 ? (
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Pin relevant entries from <strong>Server Logs</strong> or{" "}
            <strong>System Alerts</strong> to build your evidence set.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {pinnedIds.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs text-amber-200"
              >
                {id}
                <button
                  type="button"
                  onClick={() => onRemovePin(id)}
                  className="text-amber-300/70 hover:text-white"
                  aria-label={`Remove ${id}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Hypothesis & AI Hints */}
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">Your Hypothesis</h3>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onRequestHint}
            disabled={requestingHint}
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
            {requestingHint ? "Thinking..." : `AI Hint (${hints.length})`}
          </Button>
        </div>

        <textarea
          rows={4}
          value={hypothesis}
          onChange={(e) => onChangeHypothesis(e.target.value)}
          placeholder="Describe what triggered the incident and how it cascaded across services..."
          className="mt-3 w-full rounded-xl border border-blackbox-border bg-blackbox-bg p-3 text-xs leading-relaxed text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
        />

        {hints.length > 0 && (
          <div className="mt-3 space-y-2">
            {hints.map((h, i) => (
              <div
                key={`${h.suggested_focus}-${i}`}
                className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-xs"
              >
                <p className="font-semibold text-violet-200">
                  Hint #{i + 1} · Focus: {h.suggested_focus}
                </p>
                <p className="mt-1 leading-relaxed text-slate-200">{h.hint}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 3. Root Cause Selection & Submit */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-white">Root-Cause Identification</h3>
        <p className="mt-1 text-xs text-slate-400">
          Select the verified root cause that explains all observed symptoms.
        </p>

        <div className="mt-3 space-y-2.5">
          {rootCauseOptions.map((opt) => {
            const selected = selectedRootCause === opt.key;
            return (
              <label
                key={opt.key}
                className={`block cursor-pointer rounded-xl border p-3 transition ${
                  selected
                    ? "border-amber-400/70 bg-amber-500/10"
                    : "border-blackbox-border bg-blackbox-bg/70 hover:border-slate-700"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="root_cause"
                    value={opt.key}
                    checked={selected}
                    onChange={() => onSelectRootCause(opt.key)}
                    className="mt-1 accent-amber-500"
                  />
                  <div>
                    <p className="text-xs font-semibold text-white">{opt.label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                      {opt.description}
                    </p>
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        {submitError && (
          <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
            {submitError}
          </p>
        )}

        <Button
          type="button"
          className="mt-4 w-full"
          size="lg"
          onClick={onSubmit}
          disabled={submitting}
        >
          <Send className="h-4 w-4" />
          {submitting ? "Evaluating Investigation..." : "Submit Final Incident Report"}
        </Button>
      </Card>
    </div>
  );
}
