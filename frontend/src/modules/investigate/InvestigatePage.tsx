import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, SearchCheck, Sparkles } from "lucide-react";
import { useAuth } from "../../app/AuthContext";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import {
  explainInvestigateScenario,
  fetchInvestigateScenarioDetail,
  fetchInvestigateScenarios,
  requestInvestigationHint,
  startInvestigateSession,
  submitInvestigation,
  type ExplainScenarioResponse,
  type HintResponse,
  type InvestigateScenarioDetail,
  type InvestigateScenarioSummary,
  type InvestigationSubmitResponse,
} from "./investigateService";
import {
  PREVIEW_SCENARIOS,
  previewEvaluate,
  previewExplain,
  previewHint,
} from "./previewScenarioData";
import { TelemetryPanel } from "./components/TelemetryPanel";
import { InvestigationWorkbench } from "./components/InvestigationWorkbench";
import { IncidentReportView } from "./components/IncidentReportView";

export function InvestigatePage() {
  const { isLiveSession } = useAuth();
  const [scenarios, setScenarios] = useState<InvestigateScenarioSummary[]>([]);
  const [activeId, setActiveId] = useState<string>("prod-checkout-outage-01");
  const [scenario, setScenario] = useState<InvestigateScenarioDetail | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [hypothesis, setHypothesis] = useState<string>("");
  const [selectedRootCause, setSelectedRootCause] = useState<string>("");
  const [hints, setHints] = useState<HintResponse[]>([]);
  const [briefing, setBriefing] = useState<ExplainScenarioResponse | null>(null);

  const [explaining, setExplaining] = useState(false);
  const [requestingHint, setRequestingHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reportResult, setReportResult] = useState<InvestigationSubmitResponse | null>(null);

  const startedAtRef = useRef<number>(Date.now());

  const loadScenario = useCallback(
    async (scenarioId: string) => {
      setLoading(true);
      setSubmitError(null);
      setReportResult(null);
      setPinnedIds([]);
      setHypothesis("");
      setSelectedRootCause("");
      setHints([]);
      setBriefing(null);
      startedAtRef.current = Date.now();

      if (isLiveSession) {
        try {
          const [list, detail] = await Promise.all([
            fetchInvestigateScenarios(),
            fetchInvestigateScenarioDetail(scenarioId),
          ]);
          setScenarios(list);
          setScenario(detail);
          const session = await startInvestigateSession(detail.id, detail.concept_slug);
          setSessionId(session.id);
          setLoading(false);
          return;
        } catch {
          // Fall back cleanly if backend DB session isn't active
        }
      }

      const fallbackDetail =
        PREVIEW_SCENARIOS[scenarioId] ?? PREVIEW_SCENARIOS["prod-checkout-outage-01"];
      setScenarios(Object.values(PREVIEW_SCENARIOS));
      setScenario(fallbackDetail);
      setSessionId(null);
      setLoading(false);
    },
    [isLiveSession]
  );

  useEffect(() => {
    void loadScenario(activeId);
  }, [activeId, loadScenario]);

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExplain = async () => {
    if (!scenario) return;
    setExplaining(true);
    try {
      if (isLiveSession && sessionId) {
        const res = await explainInvestigateScenario(scenario.id);
        setBriefing(res);
      } else {
        setBriefing(previewExplain(scenario.id));
      }
    } catch {
      setBriefing(previewExplain(scenario.id));
    } finally {
      setExplaining(false);
    }
  };

  const handleRequestHint = async () => {
    if (!scenario) return;
    setRequestingHint(true);
    try {
      if (isLiveSession && sessionId) {
        const res = await requestInvestigationHint(sessionId, {
          collected_evidence_ids: pinnedIds,
          hypothesis,
          hints_used_so_far: hints.length,
        });
        setHints((prev) => [...prev, res]);
      } else {
        setHints((prev) => [...prev, previewHint(scenario.id, pinnedIds)]);
      }
    } catch {
      setHints((prev) => [...prev, previewHint(scenario.id, pinnedIds)]);
    } finally {
      setRequestingHint(false);
    }
  };

  const handleSubmit = async () => {
    if (!scenario) return;
    if (pinnedIds.length === 0) {
      setSubmitError("Pin at least one log or alert as evidence before submitting.");
      return;
    }
    if (hypothesis.trim().length < 10) {
      setSubmitError("Write a hypothesis (at least 10 characters) explaining the failure.");
      return;
    }
    if (!selectedRootCause) {
      setSubmitError("Select a root cause option before submitting.");
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

    try {
      if (isLiveSession && sessionId) {
        const res = await submitInvestigation(sessionId, {
          collected_evidence_ids: pinnedIds,
          hypothesis,
          root_cause_key: selectedRootCause,
          hints_used: hints.length,
          duration_sec: durationSec,
        });
        setReportResult(res);
      } else {
        setReportResult(
          previewEvaluate(scenario.id, {
            collected_evidence_ids: pinnedIds,
            hypothesis,
            root_cause_key: selectedRootCause,
            hints_used: hints.length,
          })
        );
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit investigation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !scenario) {
    return (
      <Card className="p-8 text-center text-sm text-slate-400">
        Loading BLACKBOX Investigate war-room...
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Scenario Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="amber">
              <SearchCheck className="h-3.5 w-3.5" />
              Module 01 · Investigate
            </Badge>
            <Badge tone={isLiveSession && sessionId ? "emerald" : "neutral"}>
              {isLiveSession && sessionId
                ? "Live Backend + AI Session"
                : "Local Preview Evaluator"}
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {scenario.title}
          </h1>
          <p className="mt-1 text-sm text-slate-400">{scenario.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {scenarios.length > 1 && (
            <select
              value={activeId}
              onChange={(e) => setActiveId(e.target.value)}
              className="rounded-xl border border-blackbox-border bg-blackbox-surface px-3 py-2 text-xs text-white outline-none focus:border-amber-400/60"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.difficulty})
                </option>
              ))}
            </select>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleExplain()}
            disabled={explaining}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            {explaining ? "Generating Briefing..." : "AI Scenario Briefing"}
          </Button>
        </div>
      </div>

      {/* Scenario Introduction */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-200">{scenario.introduction}</p>
            <div className="flex flex-wrap gap-2">
              {scenario.objectives.map((obj) => (
                <span
                  key={obj}
                  className="rounded-lg border border-blackbox-border bg-blackbox-bg/80 px-2.5 py-1 text-[11px] text-slate-300"
                >
                  • {obj}
                </span>
              ))}
            </div>
          </div>
        </div>

        {briefing && (
          <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs">
            <p className="font-semibold text-blue-200">AI Mentor Briefing</p>
            <p className="mt-1 leading-relaxed text-slate-200">{briefing.explanation}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-300">
              {briefing.investigation_tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Main Interactive Workspace or Final Report */}
      {reportResult ? (
        <IncidentReportView
          result={reportResult}
          onReset={() => void loadScenario(scenario.id)}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <TelemetryPanel
              scenario={scenario}
              pinnedIds={pinnedIds}
              onTogglePin={handleTogglePin}
            />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <InvestigationWorkbench
              pinnedIds={pinnedIds}
              onRemovePin={handleTogglePin}
              hypothesis={hypothesis}
              onChangeHypothesis={setHypothesis}
              selectedRootCause={selectedRootCause}
              onSelectRootCause={setSelectedRootCause}
              rootCauseOptions={scenario.root_cause_options}
              hints={hints}
              requestingHint={requestingHint}
              onRequestHint={() => void handleRequestHint()}
              submitting={submitting}
              onSubmit={() => void handleSubmit()}
              submitError={submitError}
            />
          </div>
        </div>
      )}
    </div>
  );
}
