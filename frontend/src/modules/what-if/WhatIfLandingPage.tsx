import { getModuleBySlug } from "../../data/modules";
import { ModuleLandingTemplate } from "../shared/ModuleLandingTemplate";

export function WhatIfLandingPage() {
  const mod = getModuleBySlug("what-if");
  return (
    <ModuleLandingTemplate
      module={mod}
      blueprintTitle="Planned Simulation Control Deck"
      blueprintSlots={[
        {
          label: "Gravity & Motion Model",
          detail: "Interactive gravity/mass sliders with kinematic trajectory plots.",
        },
        {
          label: "Electrical (Ohm's Law) Model",
          detail: "Real-time voltage, resistance, current, and power Recharts graphs.",
        },
        {
          label: "Network Performance Model",
          detail: "Adjust bandwidth, latency, and packet loss to inspect throughput impact.",
        },
      ]}
    />
  );
}
