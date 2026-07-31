"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { DataRequest, DataRequestsResponse, RequestStatus } from "@/lib/types";
import KpiCard from "./KpiCard";
import TrendChart from "./TrendChart";
import CategoryChart from "./CategoryChart";
import RequestsTable from "./RequestsTable";
import RequestDetailPanel from "./RequestDetailPanel";
import Pagination from "./Pagination";

const PAGE_SIZE = 50;

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

export default function DashboardClient({ initial }: { initial: DataRequestsResponse }) {
  const [data, setData] = useState(initial);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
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
      if (q) {
        const hay = `${r.memoNumber} ${r.subject ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.requests, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  function updateSearch(v: string) {
    setSearch(v);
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

  const kpis = useMemo(() => {
    const counts: Record<RequestStatus, number> = {
      received: 0,
      disposed: 0,
      in_progress: 0,
      done: 0,
      on_hold: 0,
    };
    for (const r of data.requests) counts[r.status]++;
    return counts;
  }, [data.requests]);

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
      <div className="flex items-center justify-between mb-5">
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
          className="flex items-center gap-1.5 text-[12.5px] border border-line rounded px-3 py-1.5 hover:bg-surface-1 disabled:opacity-50"
        >
          <RefreshCw size={13} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-5 gap-3 mb-5">
        <KpiCard label="Total requests" value={data.requests.length} />
        <KpiCard label="In progress" value={kpis.in_progress} />
        <KpiCard label="On hold" value={kpis.on_hold} />
        <KpiCard label="Disposed" value={kpis.disposed} />
        <KpiCard label="Done" value={kpis.done} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <TrendChart requests={data.requests} />
        <CategoryChart requests={data.requests} />
      </div>

      <div className="flex items-center gap-2.5 mb-3">
        <input
          placeholder="Search memo number or subject"
          value={search}
          onChange={(e) => updateSearch(e.target.value)}
          className="flex-1 max-w-[280px] text-[13px] px-3 py-1.5 rounded border border-line bg-surface-1 outline-none focus:border-teal-500"
        />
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
          –{(currentPage - 1) * PAGE_SIZE + paginated.length} of {filtered.length}
        </span>
      </div>

      <RequestsTable requests={paginated} onSelect={setSelected} selectedId={selected?.id} />

      <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />

      <RequestDetailPanel request={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
