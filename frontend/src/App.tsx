import { useCallback, useEffect, useState } from "react";
import { Activity, CheckCircle2, Database, RefreshCw, Server, XCircle } from "lucide-react";
import { getApiBaseUrl } from "./services/apiClient";
import { fetchHealthStatus, type HealthResponse } from "./services/healthService";

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealthStatus();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : "Unable to reach backend API");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <main className="min-h-screen bg-blackbox-bg text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-blackbox-border bg-blackbox-surface/90 p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-blackbox-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blackbox-blue">
              Phase 1 · Foundation Verification
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              BLACKBOX Ecosystem
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              React + TypeScript + Tailwind ↔ FastAPI + PostgreSQL connectivity check
            </p>
          </div>

          <button
            type="button"
            onClick={() => void checkHealth()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-blackbox-border bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-blackbox-blue/60 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Re-check
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">
                <Server className="h-4 w-4 text-blackbox-blue" />
                Backend API
              </span>
              {loading ? (
                <span className="text-xs text-slate-400">Checking...</span>
              ) : error ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-400">
                  <XCircle className="h-3.5 w-3.5" /> Unreachable
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                </span>
              )}
            </div>
            <p className="mt-2 truncate font-mono text-xs text-slate-300">
              {getApiBaseUrl()}/health
            </p>
            {health && (
              <p className="mt-1 text-xs text-slate-400">
                {health.service} v{health.version} ({health.environment})
              </p>
            )}
          </div>

          <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">
                <Database className="h-4 w-4 text-blackbox-violet" />
                Database
              </span>
              {loading ? (
                <span className="text-xs text-slate-400">Checking...</span>
              ) : health?.database.connected ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                  <Activity className="h-3.5 w-3.5" /> Disconnected
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-xs text-slate-300">
              Dialect: {health?.database.dialect ?? "unknown"}
            </p>
            {health?.database.error && (
              <p className="mt-1 text-xs text-amber-300/90 break-words">
                {health.database.error}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3.5 text-xs text-rose-200">
            <strong>Connection error:</strong> {error}. Make sure FastAPI is running on{" "}
            <code className="font-mono">http://127.0.0.1:8000</code>.
          </div>
        )}
      </div>
    </main>
  );
}
