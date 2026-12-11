import { getModuleBySlug } from "../../data/modules";
import { ModuleLandingTemplate } from "../shared/ModuleLandingTemplate";

export function ConstructLandingPage() {
  const mod = getModuleBySlug("construct");
  return (
    <ModuleLandingTemplate
      module={mod}
      blueprintTitle="Planned Virtual Assembly Workspace"
      blueprintSlots={[
        {
          label: "Component Library & Properties Inspector",
          detail: "Place, rotate, and configure mechanical and electrical parts.",
        },
        {
          label: "Snap-Grid & Three.js 3D Preview",
          detail: "Validate physical connections and test assembled system behavior.",
        },
        {
          label: "Construction Diagnostics & AI Coaching",
          detail: "Detects assembly errors and explains component interactions.",
        },
      ]}
    />
  );
}
