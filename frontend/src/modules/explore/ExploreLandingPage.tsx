import { getModuleBySlug } from "../../data/modules";
import { ModuleLandingTemplate } from "../shared/ModuleLandingTemplate";

export function ExploreLandingPage() {
  const mod = getModuleBySlug("explore");
  return (
    <ModuleLandingTemplate
      module={mod}
      blueprintTitle="Planned Camera & Object Discovery Flow"
      blueprintSlots={[
        {
          label: "On-Demand Webcam Feed & Upload Fallback",
          detail: "Explicit single-frame capture with permission error handling.",
        },
        {
          label: "Gemini Vision Object & Component Breakdown",
          detail: "Identifies real-world objects and highlights core engineering parts.",
        },
        {
          label: "Interactive Concept Check",
          detail: "Tailored questions and one-click links into Lab and Construct.",
        },
      ]}
    />
  );
}
