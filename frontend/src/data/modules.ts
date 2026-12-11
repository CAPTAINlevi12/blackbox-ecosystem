export type ModuleSlug = "investigate" | "what-if" | "explore" | "lab" | "construct";

export interface ModuleConfig {
  slug: ModuleSlug;
  code: string;
  name: string;
  route: string;
  learningMode: string;
  tagline: string;
  description: string;
  targetPhase: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  accentRing: string;
  gradientBar: string;
  plannedCapabilities: string[];
  connectedModules: { slug: ModuleSlug; label: string; reason: string }[];
  flagshipExample: string;
}

export const BLACKBOX_MODULES: ModuleConfig[] = [
  {
    slug: "investigate",
    code: "01",
    name: "Investigate",
    route: "/modules/investigate",
    learningMode: "Problem-solving",
    tagline: "Diagnose real-world system failures from logs, metrics, and alerts.",
    description:
      "Step into live incident response scenarios. Collect consistent system evidence, form hypotheses, trace the failure timeline, and pinpoint the true root cause.",
    targetPhase: "Phase 4",
    accentText: "text-amber-400",
    accentBg: "bg-amber-500/10",
    accentBorder: "border-amber-500/30",
    accentRing: "hover:border-amber-400/60",
    gradientBar: "from-amber-500 to-rose-500",
    plannedCapabilities: [
      "Interactive incident war-room with server logs, network summaries & alerts",
      "Evidence pinning & hypothesis builder",
      "Incident timeline reconstruction & root-cause submission",
      "AI-evaluated reasoning and detailed post-incident feedback",
    ],
    connectedModules: [
      { slug: "what-if", label: "What If?", reason: "Stress-test the failed variable" },
      { slug: "lab", label: "Lab", reason: "Reproduce hardware/circuit faults" },
    ],
    flagshipExample: "Diagnose why an electric motor controller tripped in production.",
  },
  {
    slug: "what-if",
    code: "02",
    name: "What If?",
    route: "/modules/what-if",
    learningMode: "Hypothesis testing",
    tagline: "Alter physical and network variables and watch consequences unfold.",
    description:
      "Explore cause and effect through real mathematical models—modify gravity, voltage, resistance, bandwidth, or packet loss and inspect live curves.",
    targetPhase: "Phase 5",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-500/10",
    accentBorder: "border-cyan-500/30",
    accentRing: "hover:border-cyan-400/60",
    gradientBar: "from-cyan-500 to-blue-500",
    plannedCapabilities: [
      "Gravity & projectile kinematics playground",
      "Electrical Ohm's Law & power dissipation simulator",
      "Network bandwidth, latency & packet-loss throughput visualizer",
      "Real-time Recharts curves + AI follow-up hypothesis questions",
    ],
    connectedModules: [
      { slug: "lab", label: "Lab", reason: "Verify Ohm's law in a circuit" },
      { slug: "investigate", label: "Investigate", reason: "Apply findings to outages" },
    ],
    flagshipExample: "Double supply voltage and observe motor current & thermal load.",
  },
  {
    slug: "explore",
    code: "03",
    name: "Explore",
    route: "/modules/explore",
    learningMode: "Observation",
    tagline: "Point your camera at physical objects to uncover the science inside.",
    description:
      "Capture or upload real-world objects—motors, fans, bulbs, or plants—and get component breakdowns, engineering principles, and interactive questions.",
    targetPhase: "Phase 6",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-500/10",
    accentBorder: "border-emerald-500/30",
    accentRing: "hover:border-emerald-400/60",
    gradientBar: "from-emerald-500 to-teal-500",
    plannedCapabilities: [
      "On-demand browser webcam capture with permission handling",
      "First-class image upload fallback for any device",
      "Gemini multimodal object & component identification",
      "Interactive concept quiz linked directly to Lab & Construct",
    ],
    connectedModules: [
      { slug: "lab", label: "Lab", reason: "Experiment with its circuit" },
      { slug: "construct", label: "Construct", reason: "Assemble a virtual replica" },
    ],
    flagshipExample: "Scan a DC motor on your desk and inspect stator, rotor & windings.",
  },
  {
    slug: "lab",
    code: "04",
    name: "Lab",
    route: "/modules/lab",
    learningMode: "Experimentation",
    tagline: "Conduct safe, interactive virtual electronics experiments.",
    description:
      "Place batteries, resistors, LEDs, switches, ammeters, and voltmeters on a live workbench, wire them together, and measure real electrical behavior.",
    targetPhase: "Phase 7",
    accentText: "text-violet-400",
    accentBg: "bg-violet-500/10",
    accentBorder: "border-violet-500/30",
    accentRing: "hover:border-violet-400/60",
    gradientBar: "from-violet-500 to-purple-500",
    plannedCapabilities: [
      "Interactive component palette (Battery, Resistor, LED, Switch, Meters)",
      "Wire routing & adjustable voltage/resistance parameters",
      "Deterministic DC nodal calculation + short/open circuit fault detection",
      "Guided experiment challenges with AI-assisted explanations",
    ],
    connectedModules: [
      { slug: "construct", label: "Construct", reason: "Build a full functional system" },
      { slug: "what-if", label: "What If?", reason: "Sweep extreme circuit parameters" },
    ],
    flagshipExample: "Test series resistor values to protect an LED & power a motor.",
  },
  {
    slug: "construct",
    code: "05",
    name: "Construct",
    route: "/modules/construct",
    learningMode: "Creation",
    tagline: "Assemble functional virtual systems from individual components.",
    description:
      "Snap components together, configure properties and orientation, validate connections, and run live system tests with interactive 3D feedback.",
    targetPhase: "Phase 8",
    accentText: "text-indigo-400",
    accentBg: "bg-indigo-500/10",
    accentBorder: "border-indigo-500/30",
    accentRing: "hover:border-indigo-400/60",
    gradientBar: "from-indigo-500 to-fuchsia-500",
    plannedCapabilities: [
      "Component catalog with positioning, rotation & property editing",
      "Snap-grid assembly workspace paired with Three.js 3D preview",
      "Connection validation & error diagnostics",
      "Guided assembly challenges with AI feedback on system interactions",
    ],
    connectedModules: [
      { slug: "investigate", label: "Investigate", reason: "Diagnose faulty assemblies" },
      { slug: "explore", label: "Explore", reason: "Compare with real-world objects" },
    ],
    flagshipExample: "Assemble a functioning DC electric motor drive from parts.",
  },
];

export function getModuleBySlug(slug: ModuleSlug): ModuleConfig {
  const found = BLACKBOX_MODULES.find((m) => m.slug === slug);
  if (!found) {
    throw new Error(`Unknown module slug: ${slug}`);
  }
  return found;
}
