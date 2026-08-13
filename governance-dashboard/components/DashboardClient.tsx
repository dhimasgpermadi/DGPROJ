"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { DataRequest, DataRequestsResponse, RequestStatus } from "@/lib/types";
import { useSearch } from "@/lib/search-context";
import { isOverdue, slaStatus } from "@/lib/sla";
import { computeTopSenders } from "@/lib/sender-insights";
import KpiCard from "./KpiCard";
import TrendChart from "./TrendChart";
import CategoryChart from "./CategoryChart";
import PicWorkloadChart from "./PicWorkloadChart";
import RequestTopicsChart from "./RequestTopicsChart";
import TopSendersCard from "./TopSendersCard";
import RequestsTable, { SortKey, SortState } from "./RequestsTable";
import RequestDetailPanel from "./RequestDetailPanel";
import Pagination from "./Pagination";
import { STATUS_STYLE } from "./StatusBadge";

type SortValue = string | number | null;

function sortAccessor(r: DataRequest, key: SortKey): SortValue {
  switch (key) {
    case "memoNumber":
      return r.memoNumber;
    case "subject":
      return r.subject;
    case "sender":
      return r.sender;
    case "requestDate":
      return r.requestDate;
    case "picTeknis":
      return r.picTeknis.join(", ") || null;
    case "picLiaison":
      return r.picLiaison;
    case "sla":
      return slaStatus(r).daysRemaining;
    case "status":
      return STATUS_STYLE[r.status].label;
  }
}

function compareValues(a: SortValue, b: SortValue): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

const PAGE_SIZE = 10;

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

export default function DashboardClient({ initial }: { initial: DataRequestsResponse }) {
  const [data, setData] = useState(initial);
  const { search } = useSearch();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sort, setSort] = useState<SortState | null>(null);
  const [selected, setSelected] = useState<DataRequest | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const r of data.requests) if (r.category) set.add(r.category);
    return Array.from(set).sort();
  }, [data.requests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (categoryFilter !== "all" && r.category !== categoryFilter) return false;
      if (overdueOnly && !isOverdue(r)) return false;
      if (q) {
        const hay = `${r.memoNumber} ${r.subject ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.requests, search, statusFilter, categoryFilter, overdueOnly]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort(
      (a, b) => compareValues(sortAccessor(a, sort.key), sortAccessor(b, sort.key)) * factor
    );
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [sorted, currentPage]
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  function toggleSort(key: SortKey) {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });
    setPage(1);
  }

  function updateStatusFilter(v: RequestStatus | "all") {
    setStatusFilter(v);
    setPage(1);
  }
  function updateCategoryFilter(v: string) {
    setCategoryFilter(v);
    setPage(1);
  }
  function toggleOverdueOnly() {
    setOverdueOnly((v) => !v);
    setPage(1);
  }

  const kpis = useMemo(() => {
    const counts: Record<RequestStatus, number> & { overdue: number } = {
      received: 0,
      disposed: 0,
      in_progress: 0,
      done: 0,
      on_hold: 0,
      overdue: 0,
    };
    for (const r of data.requests) {
      counts[r.status]++;
      if (isOverdue(r)) counts.overdue++;
    }
    return counts;
  }, [data.requests]);

  const topSenders = useMemo(() => computeTopSenders(data.requests, 5), [data.requests]);

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/data-requests", { cache: "no-store" });
      const json: DataRequestsResponse = await res.json();
      setData(json);
      setPage(1);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div>
      <div className="flex items-center flex-wrap gap-2 justify-between mb-5">
        <div>
          <h1 className="font-display text-[19px] font-medium">Data requests</h1>
          <p className="text-[12.5px] text-ink-500 mt-0.5">
            {data.source === "sheets" ? "Live from Google Sheets" : "Sample data — connect Google Sheets to go live"}
            {" · "}Synced {timeAgo(data.syncedAt)}
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={refreshing}
          className="shrink-0 flex items-center gap-1.5 text-[12.5px] border border-line rounded px-3 py-1.5 hover:bg-surface-1 disabled:opacity-50"
        >
          <RefreshCw size={13} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        <KpiCard label="Total requests" value={data.requests.length} tone="neutral" />
        <KpiCard label="In progress" value={kpis.in_progress} tone="amber" />
        <KpiCard label="On hold" value={kpis.on_hold} tone="brick" />
        <KpiCard label="Disposed" value={kpis.disposed} tone="teal" />
        <KpiCard label="Done" value={kpis.done} tone="green" />
        <KpiCard
          label="Overdue"
          value={kpis.overdue}
          tone="brick"
          onClick={toggleOverdueOnly}
          active={overdueOnly}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        <TrendChart requests={data.requests} />
        <CategoryChart requests={data.requests} />
        <PicWorkloadChart requests={data.requests} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mb-5 items-stretch">
        <RequestTopicsChart requests={data.requests} />
        <TopSendersCard senders={topSenders} syncedAt={data.syncedAt} />
      </div>

      <div className="flex items-center flex-wrap gap-2.5 mb-3">
        <select
          value={statusFilter}
          onChange={(e) => updateStatusFilter(e.target.value as RequestStatus | "all")}
          className="text-[13px] px-2.5 py-1.5 rounded border border-line bg-surface-1"
        >
          <option value="all">All status</option>
          <option value="received">Received</option>
          <option value="disposed">Disposed</option>
          <option value="in_progress">In progress</option>
          <option value="on_hold">On hold</option>
          <option value="done">Done</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => updateCategoryFilter(e.target.value)}
          className="text-[13px] px-2.5 py-1.5 rounded border border-line bg-surface-1"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="ml-auto text-[12.5px] text-ink-500">
          Showing {paginated.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}
          –{(currentPage - 1) * PAGE_SIZE + paginated.length} of {sorted.length}
        </span>
      </div>

      <RequestsTable
        requests={paginated}
        onSelect={setSelected}
        selectedId={selected?.id}
        sort={sort}
        onSort={toggleSort}
      />

      <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />

      <RequestDetailPanel request={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
