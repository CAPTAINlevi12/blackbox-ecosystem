import { getModuleBySlug } from "../../data/modules";
import { ModuleLandingTemplate } from "../shared/ModuleLandingTemplate";

export function InvestigateLandingPage() {
  const mod = getModuleBySlug("investigate");
  return (
    <ModuleLandingTemplate
      module={mod}
      blueprintTitle="Planned Incident War-Room Layout"
      blueprintSlots={[
        {
          label: "Telemetry & System Alerts Panel",
          detail: "Controlled server logs, latency spikes, and alert timelines.",
        },
        {
          label: "Evidence Locker & Hypothesis Pad",
          detail: "Pin verified log lines, propose root causes, and request AI hints.",
        },
        {
          label: "Root-Cause Submission & Postmortem",
          detail: "Deterministic scoring paired with Gemini evaluation report.",
        },
      ]}
    />
  );
}
