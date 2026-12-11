import { getModuleBySlug } from "../../data/modules";
import { ModuleLandingTemplate } from "../shared/ModuleLandingTemplate";

export function LabLandingPage() {
  const mod = getModuleBySlug("lab");
  return (
    <ModuleLandingTemplate
      module={mod}
      blueprintTitle="Planned Virtual Electronics Workbench"
      blueprintSlots={[
        {
          label: "Component Palette",
          detail: "Battery, Resistor, LED, Switch, Wires, Ammeter, and Voltmeter.",
        },
        {
          label: "Interactive Wiring Canvas & DC Solver",
          detail: "Live voltage/current readings plus open and short circuit detection.",
        },
        {
          label: "Guided Experiment Challenges",
          detail: "Step-by-step circuit tasks with AI-assisted fault explanations.",
        },
      ]}
    />
  );
}
