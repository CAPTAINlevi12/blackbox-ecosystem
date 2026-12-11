import type { ModuleSlug } from "./modules";

export interface StudentProfilePreview {
  fullName: string;
  username: string;
  email: string;
  learningLevel: "Beginner" | "Intermediate" | "Advanced";
  streakDays: number;
  completedSessions: number;
  overallMastery: number;
}

export interface ActivityItem {
  id: string;
  module: ModuleSlug;
  title: string;
  summary: string;
  timestamp: string;
  status: "Preview" | "Planned";
}

export interface ConceptMasteryPreview {
  concept: string;
  domain: string;
  score: number;
  modulesLinked: ModuleSlug[];
}

export const INITIAL_STUDENT_PREVIEW: StudentProfilePreview = {
  fullName: "Abhinav",
  username: "captainlevi12",
  email: "student@blackbox.edu",
  learningLevel: "Intermediate",
  streakDays: 4,
  completedSessions: 6,
  overallMastery: 62,
};

export const RECENT_ACTIVITY_PREVIEW: ActivityItem[] = [
  {
    id: "act-1",
    module: "investigate",
    title: "Production API Latency Spike",
    summary: "Phase 4 scenario slot — incident logs & root-cause workspace ready to unlock.",
    timestamp: "Scheduled · Phase 4",
    status: "Planned",
  },
  {
    id: "act-2",
    module: "what-if",
    title: "Ohm's Law Parameter Sweep",
    summary: "Phase 5 simulation slot — real-time voltage vs. current curves.",
    timestamp: "Scheduled · Phase 5",
    status: "Planned",
  },
  {
    id: "act-3",
    module: "explore",
    title: "Electric Motor Visual Breakdown",
    summary: "Phase 6 camera capture & Gemini Vision object guide.",
    timestamp: "Scheduled · Phase 6",
    status: "Planned",
  },
  {
    id: "act-4",
    module: "lab",
    title: "DC LED Protection Circuit",
    summary: "Phase 7 interactive circuit bench & fault detector.",
    timestamp: "Scheduled · Phase 7",
    status: "Planned",
  },
];

export const CONCEPT_MASTERY_PREVIEW: ConceptMasteryPreview[] = [
  {
    concept: "Root-Cause & Fault Analysis",
    domain: "Systems Engineering",
    score: 0,
    modulesLinked: ["investigate", "construct"],
  },
  {
    concept: "Ohm's Law & DC Circuits",
    domain: "Electrical Engineering",
    score: 0,
    modulesLinked: ["what-if", "lab", "explore"],
  },
  {
    concept: "Electromechanical Conversion (DC Motor)",
    domain: "Physics & Mechanics",
    score: 0,
    modulesLinked: ["explore", "lab", "construct", "investigate"],
  },
  {
    concept: "Network Throughput & Latency",
    domain: "Computer Networks",
    score: 0,
    modulesLinked: ["what-if", "investigate"],
  },
];
