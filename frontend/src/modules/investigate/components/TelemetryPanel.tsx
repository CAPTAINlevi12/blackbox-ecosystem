import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Clock,
  Filter,
  Pin,
  PinOff,
  Search,
  Terminal,
} from "lucide-react";
import type {
  InvestigateScenarioDetail,
  Severity,
} from "../investigateService";
import { Card } from "../../../components/ui/Card";

type TelemetryTab = "logs" | "alerts" | "network" | "timeline";

interface TelemetryPanelProps {
  scenario: InvestigateScenarioDetail;
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
}

const SEVERITY_BADGE: Record<Severity, string> = {
  INFO: "border-slate-600/50 bg-slate-800/70 text-slate-300",
  WARN: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  ERROR: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  CRITICAL: "border-rose-500/40 bg-rose-500/15 text-rose-300",
};

export function TelemetryPanel({
  scenario,
  pinnedIds,
  onTogglePin,
}: TelemetryPanelProps) {
  const [tab, setTab] = useState<TelemetryTab>("logs");
  const [serviceFilter, setServiceFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const services = useMemo(
    () => ["ALL", ...Array.from(new Set(scenario.logs.map((l) => l.service)))],
    [scenario.logs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scenario.logs.filter((log) => {
      if (serviceFilter !== "ALL" && log.service !== serviceFilter) return false;
      if (severityFilter !== "ALL" && log.severity !== severityFilter) return false;
      if (q && !`${log.id} ${log.service} ${log.message}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [scenario.logs, serviceFilter, severityFilter, searchQuery]);

  const tabs: { id: TelemetryTab; label: string; count?: number; icon: typeof Terminal }[] = [
    { id: "logs", label: "Server Logs", count: scenario.logs.length, icon: Terminal },
    { id: "alerts", label: "System Alerts", count: scenario.alerts.length, icon: AlertTriangle },
    { id: "network", label: "Network Activity", icon: Activity },
    { id: "timeline", label: "Timeline", count: scenario.timeline.length, icon: Clock },
  ];

  const maxLatency = Math.max(
    1,
    ...scenario.network_timeseries.map((pt) => pt.p95_latency_ms)
  );

  return (
    <Card className="overflow-hidden">
      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-blackbox-border bg-blackbox-bg/70 p-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? "border border-amber-500/40 bg-amber-500/15 text-amber-200"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="rounded-full bg-blackbox-bg px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-5">
        {tab === "logs" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search log ID, query, or message..."
                  className="w-full rounded-xl border border-blackbox-border bg-blackbox-bg py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-slate-500" />
                <select
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  className="rounded-xl border border-blackbox-border bg-blackbox-bg px-2.5 py-2 text-xs text-slate-200 outline-none"
                >
                  {services.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc === "ALL" ? "All Services" : svc}
                    </option>
                  ))}
                </select>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="rounded-xl border border-blackbox-border bg-blackbox-bg px-2.5 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="ALL">All Levels</option>
                  <option value="INFO">INFO</option>
                  <option value="WARN">WARN</option>
                  <option value="ERROR">ERROR</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
            </div>

            {/* Log Stream */}
            <div className="space-y-2">
              {filteredLogs.map((log) => {
                const pinned = pinnedIds.includes(log.id);
                return (
                  <div
                    key={log.id}
                    className={`flex flex-col gap-2 rounded-xl border p-3 font-mono text-xs transition sm:flex-row sm:items-start sm:justify-between ${
                      pinned
                        ? "border-amber-400/60 bg-amber-500/10"
                        : "border-blackbox-border bg-blackbox-bg/75 hover:border-slate-700"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-300">{log.id}</span>
                        <span className="text-slate-500">{log.timestamp}</span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-blue-300">
                          {log.service}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${SEVERITY_BADGE[log.severity]}`}
                        >
                          {log.severity}
                        </span>
                      </div>
                      <p className="leading-relaxed text-slate-200">{log.message}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePin(log.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-sans text-[11px] font-medium transition ${
                        pinned
                          ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                          : "border-blackbox-border bg-blackbox-surface text-slate-300 hover:border-amber-400/40 hover:text-white"
                      }`}
                    >
                      {pinned ? (
                        <>
                          <PinOff className="h-3 w-3" /> Pinned
                        </>
                      ) : (
                        <>
                          <Pin className="h-3 w-3" /> Pin Evidence
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
              {filteredLogs.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-400">
                  No log entries match your current filter.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === "alerts" && (
          <div className="space-y-3">
            {scenario.alerts.map((alert) => {
              const pinned = pinnedIds.includes(alert.id);
              return (
                <div
                  key={alert.id}
                  className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between ${
                    pinned
                      ? "border-amber-400/60 bg-amber-500/10"
                      : "border-blackbox-border bg-blackbox-bg/75"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-300">
                        {alert.id}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${SEVERITY_BADGE[alert.severity]}`}
                      >
                        {alert.severity}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {alert.timestamp} · {alert.service}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-semibold text-white">{alert.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-400">{alert.message}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePin(alert.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      pinned
                        ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                        : "border-blackbox-border bg-blackbox-surface text-slate-300 hover:border-amber-400/40"
                    }`}
                  >
                    {pinned ? (
                      <>
                        <PinOff className="h-3 w-3" /> Pinned
                      </>
                    ) : (
                      <>
                        <Pin className="h-3 w-3" /> Pin Evidence
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "network" && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Time-Series Metrics (Error Rate, Latency &amp; Pool Load)
                </h3>
                <span className="text-[11px] text-slate-400">UTC Timeline</span>
              </div>

              <div className="mt-3 grid gap-2.5">
                {scenario.network_timeseries.map((pt) => (
                  <div
                    key={pt.time}
                    className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-200">{pt.time}</span>
                      <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                        <span className="text-slate-400">
                          RPM: <strong className="text-slate-200">{pt.requests_per_min}</strong>
                        </span>
                        <span
                          className={
                            pt.error_rate_pct > 10 ? "text-rose-400" : "text-emerald-400"
                          }
                        >
                          Err: <strong>{pt.error_rate_pct}%</strong>
                        </span>
                        <span className="text-amber-300">
                          p95: <strong>{pt.p95_latency_ms}ms</strong>
                        </span>
                        <span className="text-violet-300">
                          Load/Conn: <strong>{pt.db_active_connections}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                            style={{ width: `${Math.min(100, (pt.p95_latency_ms / maxLatency) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                            style={{ width: `${Math.min(100, pt.error_rate_pct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Endpoint Health Breakdown</h3>
              <div className="mt-2.5 overflow-x-auto rounded-xl border border-blackbox-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-blackbox-bg text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2.5 font-medium">Endpoint / Target</th>
                      <th className="px-3.5 py-2.5 font-medium">Service</th>
                      <th className="px-3.5 py-2.5 font-medium">Status</th>
                      <th className="px-3.5 py-2.5 font-medium">Error %</th>
                      <th className="px-3.5 py-2.5 font-medium">Avg Latency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blackbox-border bg-blackbox-bg/50">
                    {scenario.endpoint_summaries.map((ep) => (
                      <tr key={ep.endpoint}>
                        <td className="px-3.5 py-2.5 font-mono text-slate-200">{ep.endpoint}</td>
                        <td className="px-3.5 py-2.5 text-slate-400">{ep.service}</td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              ep.status === "CRITICAL"
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-emerald-500/20 text-emerald-300"
                            }`}
                          >
                            {ep.status}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-300">
                          {ep.error_rate_pct}%
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-300">
                          {ep.avg_latency_ms}ms
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === "timeline" && (
          <div className="relative space-y-4 pl-5 before:absolute before:bottom-2 before:left-2 before:top-2 before:w-px before:bg-blackbox-border">
            {scenario.timeline.map((evt) => (
              <div key={`${evt.timestamp}-${evt.source}`} className="relative">
                <span
                  className={`absolute -left-[17px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-blackbox-surface ${
                    evt.severity === "CRITICAL"
                      ? "bg-rose-500"
                      : evt.severity === "ERROR"
                        ? "bg-orange-400"
                        : evt.severity === "WARN"
                          ? "bg-amber-400"
                          : "bg-blue-400"
                  }`}
                />
                <div className="rounded-xl border border-blackbox-border bg-blackbox-bg/70 p-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="text-slate-300">{evt.timestamp}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-blue-300">
                      {evt.source}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-200">{evt.event}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
