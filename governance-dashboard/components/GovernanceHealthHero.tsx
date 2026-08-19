"use client";

import { ClipboardList, BarChart3, ShieldCheck, FileCheck2, Database, LucideIcon } from "lucide-react";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { DomainKey, DomainMetric, GovernanceDashboard, HealthStatus, STATUS_COLOR } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { formatMonthLabel } from "@/lib/i18n";
import InfoTooltip from "./InfoTooltip";

const DOMAIN_ICON: Record<DomainKey, LucideIcon> = {
  dataRequests: ClipboardList,
  dataQuality: BarChart3,
  privacy: ShieldCheck,
  compliance: FileCheck2,
  catalog: Database,
};

const DOMAIN_KEYS: DomainKey[] = ["dataRequests", "dataQuality", "privacy", "compliance", "catalog"];

function HealthGauge({ score, status }: { score: number | null; status: HealthStatus }) {
  const r = 80;
  const cx = 100;
  const cy = 100;
  const circumference = Math.PI * r;
  const pct = score !== null ? Math.min(100, Math.max(0, score)) / 100 : 0;
  const dash = circumference * pct;
  const color = STATUS_COLOR[status];
  const pathD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <svg viewBox="0 0 200 130" className="w-full max-w-[240px] mx-auto">
      <path d={pathD} fill="none" stroke="#EEF0EE" strokeWidth={16} strokeLinecap="round" />
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={16}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
        style={{ transition: "stroke-dasharray 0.4s ease" }}
      />
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        fontSize={36}
        fontWeight={600}
        fill="#12181F"
        className="font-display"
      >
        {score !== null ? score.toFixed(1) : "—"}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={12} fill="#6B7480">
        / 100
      </text>
    </svg>
  );
}

export default function GovernanceHealthHero({ dashboard }: { dashboard: GovernanceDashboard }) {
  const { health, domains, trends } = dashboard;
  const { t, language } = useLanguage();

  const domainLabel: Record<DomainKey, string> = {
    dataRequests: t.dashboard.domainDataRequests,
    dataQuality: t.dashboard.domainDataQuality,
    privacy: t.dashboard.domainDataPrivacy,
    compliance: t.dashboard.domainPolicyCompliance,
    catalog: t.dashboard.domainDataCatalog,
  };
  const statusLabel: Record<HealthStatus, string> = {
    healthy: t.dashboard.statusHealthy,
    attention: t.dashboard.statusAttention,
    critical: t.dashboard.statusCritical,
  };

  function DomainRow({ domain }: { domain: DomainMetric }) {
    const Icon = DOMAIN_ICON[domain.key];
    return (
      <div className="flex items-center gap-2.5 py-2">
        <div className="w-7 h-7 rounded-md bg-surface-0 flex items-center justify-center shrink-0 text-ink-500">
          <Icon size={14} strokeWidth={1.75} />
        </div>
        <span className="text-[12.5px] text-ink-700 flex-1 min-w-0 truncate">{domainLabel[domain.key]}</span>
        {domain.available && domain.score !== null ? (
          <>
            <span className="text-[13px] font-medium text-ink-900 tabular w-10 text-right">
              {domain.score.toFixed(0)}
            </span>
            <span
              className={`text-[11px] tabular w-16 text-right ${
                domain.change === null
                  ? "text-ink-500"
                  : domain.change > 0
                  ? "text-[#3F6B4C]"
                  : domain.change < 0
                  ? "text-brick-600"
                  : "text-ink-500"
              }`}
            >
              {domain.change === null
                ? "—"
                : `${domain.change > 0 ? "↑" : domain.change < 0 ? "↓" : "→"} ${Math.abs(domain.change).toFixed(1)}`}
            </span>
          </>
        ) : (
          <span className="text-[11px] text-ink-500 italic">{t.common.comingSoon}</span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-5 mb-5">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_1fr] gap-6">
        {/* LEFT — gauge */}
        <div className="flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-line pb-5 lg:pb-0 lg:pr-6">
          <div className="flex items-center gap-1.5 mb-1">
            <p className="text-[12px] uppercase tracking-wide text-ink-500 font-medium">
              {t.dashboard.governanceHealth}
            </p>
            <InfoTooltip text={t.dashboard.methodologyNote} />
          </div>
          <HealthGauge score={health.score} status={health.status} />
          <span
            className="text-[11px] font-semibold rounded px-2 py-0.5 tracking-wide"
            style={{ backgroundColor: `${STATUS_COLOR[health.status]}1A`, color: STATUS_COLOR[health.status] }}
          >
            {statusLabel[health.status]}
          </span>
          <p className="text-[12px] text-ink-500 mt-2 text-center">
            {health.change === null ? (
              t.dashboard.firstMonthTracking
            ) : (
              <>
                <span className={health.change >= 0 ? "text-[#3F6B4C]" : "text-brick-600"}>
                  {health.change >= 0 ? "↑" : "↓"} {Math.abs(health.change).toFixed(1)}
                </span>{" "}
                {t.dashboard.pointsVsLastMonth}
              </>
            )}
          </p>
          <p className="text-[10.5px] text-ink-500 mt-1 text-center">
            {t.dashboard.basedOnDomains(health.domainsIncluded, health.domainsTotal)}
          </p>
        </div>

        {/* CENTER — domain breakdown */}
        <div className="lg:px-2">
          <p className="text-[12px] uppercase tracking-wide text-ink-500 font-medium mb-1">
            {t.dashboard.healthByDomain}
          </p>
          <p className="text-[10.5px] text-ink-500 mb-1">{t.dashboard.changeVsYesterday}</p>
          <div className="flex flex-col divide-y divide-line">
            {DOMAIN_KEYS.map((key) => (
              <DomainRow key={key} domain={domains[key]} />
            ))}
          </div>
        </div>

        {/* RIGHT — trend */}
        <div className="lg:pl-2">
          <p className="text-[12px] uppercase tracking-wide text-ink-500 font-medium mb-3">
            {t.dashboard.healthTrend} {trends.length > 1 ? `— ${trends.length} ${t.dashboard.months}` : ""}
          </p>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart
              data={trends.map((tr) => ({ ...tr, label: formatMonthLabel(tr.month, language) }))}
              margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="healthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1F6F78" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#1F6F78" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6B7480" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#6B7480" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
                formatter={(value: number) => [value === null ? "—" : value.toFixed(1), t.dashboard.governanceHealth]}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#1F6F78"
                strokeWidth={2}
                fill="url(#healthFill)"
                connectNulls
                dot={{ r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
          {trends.length <= 2 && (
            <p className="text-[10.5px] text-ink-500 text-center -mt-2">{t.dashboard.trendBuildsUp}</p>
          )}
        </div>
      </div>
    </div>
  );
}
