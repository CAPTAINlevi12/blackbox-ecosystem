import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { fetchHealthStatus, type HealthResponse } from "../../services/healthService";

export function SystemHealthPill({ compact = false }: { compact?: boolean }) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(true);

  const check = useCallback(async () => {
    setChecking(true);
    setError(false);
    try {
      const res = await fetchHealthStatus();
      setHealth(res);
    } catch {
      setHealth(null);
      setError(true);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  const dotColor = checking
    ? "bg-slate-400 animate-pulse"
    : error
      ? "bg-rose-400"
      : health?.database.connected
        ? "bg-emerald-400"
        : "bg-amber-400";

  const label = checking
    ? "Checking API..."
    : error
      ? "API Offline"
      : health?.database.connected
        ? "API + DB Online"
        : "API Online · DB Pending";

  return (
    <button
      type="button"
      onClick={() => void check()}
      title="Click to re-check FastAPI & PostgreSQL health"
      className="inline-flex items-center gap-2 rounded-full border border-blackbox-border bg-blackbox-bg/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-blackbox-blue/50 hover:text-white"
    >
      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
      <span>{compact && !checking ? (error ? "Offline" : "API Live") : label}</span>
      <RefreshCw className={`h-3 w-3 text-slate-500 ${checking ? "animate-spin" : ""}`} />
    </button>
  );
}
