<<<<<<< HEAD
// src/pages/BlockedReports.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

/*
  BlockedReport object shape (JS)
  {
    id: string | number,
    timestamp: ISOString,
    prompt: string,           // potentially redacted in production
    reason: string,           // e.g. "PII", "malware", "jailbreak"
    category: string,         // optional
    source: string,           // e.g. "simulator" or tenant id
    metadata: {               // optional freeform
      tenant: "tenantA",
      requestId: "...",
      model: "gpt-4",
      confidence: 0.98
    }
  }
*/

const STORAGE_KEY = "sentinel_blocked_reports_v1";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
function saveToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function BlockedReports() {
  const [reports, setReports] = useState(() => loadFromStorage());
  const [query, setQuery] = useState("");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selected, setSelected] = useState(null); // selected report for modal
  const [isLoading, setIsLoading] = useState(false);
  const [useBackend, setUseBackend] = useState(false); // toggle to load from backend

  // on mount: optionally fetch backend list
  useEffect(() => {
    if (!useBackend) return;
    let canceled = false;
    setIsLoading(true);
    axios
      .get("/api/blocked/reports")
      .then((r) => {
        if (canceled) return;
        const data = Array.isArray(r.data) ? r.data : [];
        setReports(data);
        saveToStorage(data);
      })
      .catch((e) => {
        console.warn("Failed to load backend reports", e);
      })
      .finally(() => setIsLoading(false));
    return () => (canceled = true);
  }, [useBackend]);

  // SSE / real-time subscription (works with simulator or backend SSE)
  useEffect(() => {
    // if using backend SSE, change url to /api/blocked-stream
    const sseUrl = useBackend ? "/api/blocked-stream" : null;

    // If you have SSE endpoint when backend ready, set useBackend true
    if (!sseUrl) return;

    const es = new EventSource(sseUrl);
    es.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        appendReport(payload);
      } catch (err) {
        console.warn("SSE parse error", err);
      }
    };
    es.onerror = (err) => {
      console.warn("SSE error", err);
      es.close();
    };
    return () => es.close();
  }, [useBackend]);

  // Utility: append a report (persist)
  function appendReport(report) {
    // ensure id and timestamp exist
    const r = {
      id: report.id ?? `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: report.timestamp ?? new Date().toISOString(),
      prompt: report.prompt ?? "(redacted)",
      reason: report.reason ?? "unknown",
      category: report.category ?? "",
      source: report.source ?? "simulator",
      metadata: report.metadata ?? {},
    };
    setReports((prev) => {
      const newList = [r, ...prev].slice(0, 50000); // cap size in UI
      saveToStorage(newList);
      return newList;
    });
  }

  // Expose a quick integration hook for the simulator or other parts of app to call:
  useEffect(() => {
    // window hook: window.sentinelAppendReport(...)
    window.sentinelAppendReport = appendReport;
    return () => {
      try {
        delete window.sentinelAppendReport;
      } catch {}
    };
  }, []);

  // Filtering and searching
  const filtered = useMemo(() => {
    let list = reports;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) =>
          String(r.reason).toLowerCase().includes(q) ||
          String(r.prompt).toLowerCase().includes(q) ||
          (r.metadata && JSON.stringify(r.metadata).toLowerCase().includes(q))
      );
    }
    if (reasonFilter !== "all") {
      list = list.filter((r) => r.reason === reasonFilter);
    }
    if (sourceFilter !== "all") {
      list = list.filter((r) => r.source === sourceFilter);
    }
    return list;
  }, [reports, query, reasonFilter, sourceFilter]);

  // pagination
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [pageCount]);

  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Derived lists for filters
  const reasonOptions = useMemo(() => {
    const s = new Set(reports.map((r) => r.reason).filter(Boolean));
    return ["all", ...Array.from(s)];
  }, [reports]);
  const sourceOptions = useMemo(() => {
    const s = new Set(reports.map((r) => r.source).filter(Boolean));
    return ["all", ...Array.from(s)];
  }, [reports]);

  // delete / clear
  function clearAll() {
    if (!confirm("Delete all saved blocked reports? This cannot be undone.")) return;
    setReports([]);
    saveToStorage([]);
  }
  function deleteReport(id) {
    const newList = reports.filter((r) => r.id !== id);
    setReports(newList);
    saveToStorage(newList);
  }

  // export CSV / JSON
  function exportJSON() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blocked_reports_${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  function exportCSV() {
    const rows = [["id", "timestamp", "reason", "source", "prompt", "category", "metadata"]];
    for (const r of filtered) {
      // sanitize CSV fields (quote and escape)
      const safe = (v) => {
        if (v === null || v === undefined) return "";
        const s = typeof v === "string" ? v : JSON.stringify(v);
        return `"${s.replace(/"/g, '""')}"`;
      };
      rows.push([safe(r.id), safe(r.timestamp), safe(r.reason), safe(r.source), safe(r.prompt), safe(r.category), safe(r.metadata)]);
    }
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blocked_reports_${new Date().toISOString()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">Blocked reports</h1>
          <p className="text-sm text-slate-300">Persistent record of every blocked prompt. Search, filter, export, and inspect details.</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={useBackend} onChange={(e) => setUseBackend(e.target.checked)} className="mr-1" />
            Use backend
          </label>
          <button onClick={exportCSV} className="px-3 py-2 rounded-md bg-violet-600 text-white text-sm">Export CSV</button>
          <button onClick={exportJSON} className="px-3 py-2 rounded-md border border-slate-700 text-sm text-white">Export JSON</button>
          <button onClick={clearAll} className="px-3 py-2 rounded-md bg-red-700 text-white text-sm">Clear all</button>
        </div>
      </div>

      <div className="mb-4 flex gap-3 flex-wrap">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Search by prompt / reason / metadata..."
          className="flex-1 min-w-[220px] px-3 py-2 rounded-md bg-slate-900 border border-slate-800 text-white"
        />
        <select className="px-3 py-2 rounded-md bg-slate-900 text-white" value={reasonFilter} onChange={(e) => { setReasonFilter(e.target.value); setPage(1); }}>
          {reasonOptions.map((r) => <option key={r} value={r}>{r === "all" ? "All reasons" : r}</option>)}
        </select>
        <select className="px-3 py-2 rounded-md bg-slate-900 text-white" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}>
          {sourceOptions.map((s) => <option key={s} value={s}>{s === "all" ? "All sources" : s}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {isLoading && <div className="text-sm text-slate-400">Loading from backend...</div>}
        <div className="grid gap-3">
          {pageItems.length === 0 ? (
            <div className="p-6 rounded-md bg-slate-900 text-slate-400">No reports found.</div>
          ) : (
            pageItems.map((r) => (
              <div key={r.id} className="p-4 rounded-lg bg-gradient-to-r from-slate-900/60 to-slate-800/40 border border-slate-700 flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-3">
                    <strong className="text-white truncate">{r.reason}</strong>
                    <span className="text-sm text-slate-400">{formatDate(r.timestamp)}</span>
                    <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{r.source}</span>
                  </div>
                  <div className="text-slate-300 mt-2 truncate">{r.prompt}</div>
                </div>

                <div className="flex-shrink-0 flex flex-col items-end gap-2">
                  <div className="text-sm text-slate-400">ID: {String(r.id)}</div>
                  <div className="flex gap-2">
                    <button onClick={() => setSelected(r)} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Details</button>
                    <button onClick={() => deleteReport(r.id)} className="px-3 py-1 rounded-md border border-red-700 text-sm text-red-400">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-slate-400">{filtered.length} reports</div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded-md border border-slate-700 text-slate-200" disabled={page <= 1}>Prev</button>
          <div className="px-3 py-1 rounded-md text-sm text-slate-200">{page} / {pageCount}</div>
          <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} className="px-3 py-1 rounded-md border border-slate-700 text-slate-200" disabled={page >= pageCount}>Next</button>
        </div>
      </div>

      {/* Details modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-slate-900 max-w-2xl w-full rounded-lg p-6 border border-slate-700">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-white">Blocked prompt #{selected.id}</h3>
                <p className="text-sm text-slate-400">{formatDate(selected.timestamp)} · {selected.source}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { navigator.clipboard?.writeText(JSON.stringify(selected, null, 2)); }} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Copy JSON</button>
                <button onClick={() => setSelected(null)} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Close</button>
              </div>
            </div>

            <div className="mt-4 text-slate-300">
              <div className="mb-3"><strong>Reason:</strong> {selected.reason}</div>
              <div className="mb-3"><strong>Category:</strong> {selected.category || "—"}</div>
              <div className="mb-3"><strong>Prompt:</strong>
                <div className="mt-2 p-3 rounded-md bg-slate-800 text-sm whitespace-pre-wrap">{selected.prompt}</div>
              </div>
              <div className="mb-3"><strong>Metadata:</strong>
                <pre className="mt-2 p-3 rounded-md bg-slate-800 text-xs overflow-auto">{JSON.stringify(selected.metadata || {}, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
=======
// src/pages/BlockedReports.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

/*
  BlockedReport object shape (JS)
  {
    id: string | number,
    timestamp: ISOString,
    prompt: string,           // potentially redacted in production
    reason: string,           // e.g. "PII", "malware", "jailbreak"
    category: string,         // optional
    source: string,           // e.g. "simulator" or tenant id
    metadata: {               // optional freeform
      tenant: "tenantA",
      requestId: "...",
      model: "gpt-4",
      confidence: 0.98
    }
  }
*/

const STORAGE_KEY = "sentinel_blocked_reports_v1";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
function saveToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function BlockedReports() {
  const [reports, setReports] = useState(() => loadFromStorage());
  const [query, setQuery] = useState("");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selected, setSelected] = useState(null); // selected report for modal
  const [isLoading, setIsLoading] = useState(false);
  const [useBackend, setUseBackend] = useState(false); // toggle to load from backend

  // on mount: optionally fetch backend list
  useEffect(() => {
    if (!useBackend) return;
    let canceled = false;
    setIsLoading(true);
    axios
      .get("/api/blocked/reports")
      .then((r) => {
        if (canceled) return;
        const data = Array.isArray(r.data) ? r.data : [];
        setReports(data);
        saveToStorage(data);
      })
      .catch((e) => {
        console.warn("Failed to load backend reports", e);
      })
      .finally(() => setIsLoading(false));
    return () => (canceled = true);
  }, [useBackend]);

  // SSE / real-time subscription (works with simulator or backend SSE)
  useEffect(() => {
    // if using backend SSE, change url to /api/blocked-stream
    const sseUrl = useBackend ? "/api/blocked-stream" : null;

    // If you have SSE endpoint when backend ready, set useBackend true
    if (!sseUrl) return;

    const es = new EventSource(sseUrl);
    es.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        appendReport(payload);
      } catch (err) {
        console.warn("SSE parse error", err);
      }
    };
    es.onerror = (err) => {
      console.warn("SSE error", err);
      es.close();
    };
    return () => es.close();
  }, [useBackend]);

  // Utility: append a report (persist)
  function appendReport(report) {
    // ensure id and timestamp exist
    const r = {
      id: report.id ?? `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: report.timestamp ?? new Date().toISOString(),
      prompt: report.prompt ?? "(redacted)",
      reason: report.reason ?? "unknown",
      category: report.category ?? "",
      source: report.source ?? "simulator",
      metadata: report.metadata ?? {},
    };
    setReports((prev) => {
      const newList = [r, ...prev].slice(0, 50000); // cap size in UI
      saveToStorage(newList);
      return newList;
    });
  }

  // Expose a quick integration hook for the simulator or other parts of app to call:
  useEffect(() => {
    // window hook: window.sentinelAppendReport(...)
    window.sentinelAppendReport = appendReport;
    return () => {
      try {
        delete window.sentinelAppendReport;
      } catch {}
    };
  }, []);

  // Filtering and searching
  const filtered = useMemo(() => {
    let list = reports;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) =>
          String(r.reason).toLowerCase().includes(q) ||
          String(r.prompt).toLowerCase().includes(q) ||
          (r.metadata && JSON.stringify(r.metadata).toLowerCase().includes(q))
      );
    }
    if (reasonFilter !== "all") {
      list = list.filter((r) => r.reason === reasonFilter);
    }
    if (sourceFilter !== "all") {
      list = list.filter((r) => r.source === sourceFilter);
    }
    return list;
  }, [reports, query, reasonFilter, sourceFilter]);

  // pagination
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [pageCount]);

  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Derived lists for filters
  const reasonOptions = useMemo(() => {
    const s = new Set(reports.map((r) => r.reason).filter(Boolean));
    return ["all", ...Array.from(s)];
  }, [reports]);
  const sourceOptions = useMemo(() => {
    const s = new Set(reports.map((r) => r.source).filter(Boolean));
    return ["all", ...Array.from(s)];
  }, [reports]);

  // delete / clear
  function clearAll() {
    if (!confirm("Delete all saved blocked reports? This cannot be undone.")) return;
    setReports([]);
    saveToStorage([]);
  }
  function deleteReport(id) {
    const newList = reports.filter((r) => r.id !== id);
    setReports(newList);
    saveToStorage(newList);
  }

  // export CSV / JSON
  function exportJSON() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blocked_reports_${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  function exportCSV() {
    const rows = [["id", "timestamp", "reason", "source", "prompt", "category", "metadata"]];
    for (const r of filtered) {
      // sanitize CSV fields (quote and escape)
      const safe = (v) => {
        if (v === null || v === undefined) return "";
        const s = typeof v === "string" ? v : JSON.stringify(v);
        return `"${s.replace(/"/g, '""')}"`;
      };
      rows.push([safe(r.id), safe(r.timestamp), safe(r.reason), safe(r.source), safe(r.prompt), safe(r.category), safe(r.metadata)]);
    }
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blocked_reports_${new Date().toISOString()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">Blocked reports</h1>
          <p className="text-sm text-slate-300">Persistent record of every blocked prompt. Search, filter, export, and inspect details.</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={useBackend} onChange={(e) => setUseBackend(e.target.checked)} className="mr-1" />
            Use backend
          </label>
          <button onClick={exportCSV} className="px-3 py-2 rounded-md bg-violet-600 text-white text-sm">Export CSV</button>
          <button onClick={exportJSON} className="px-3 py-2 rounded-md border border-slate-700 text-sm text-white">Export JSON</button>
          <button onClick={clearAll} className="px-3 py-2 rounded-md bg-red-700 text-white text-sm">Clear all</button>
        </div>
      </div>

      <div className="mb-4 flex gap-3 flex-wrap">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Search by prompt / reason / metadata..."
          className="flex-1 min-w-[220px] px-3 py-2 rounded-md bg-slate-900 border border-slate-800 text-white"
        />
        <select className="px-3 py-2 rounded-md bg-slate-900 text-white" value={reasonFilter} onChange={(e) => { setReasonFilter(e.target.value); setPage(1); }}>
          {reasonOptions.map((r) => <option key={r} value={r}>{r === "all" ? "All reasons" : r}</option>)}
        </select>
        <select className="px-3 py-2 rounded-md bg-slate-900 text-white" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}>
          {sourceOptions.map((s) => <option key={s} value={s}>{s === "all" ? "All sources" : s}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {isLoading && <div className="text-sm text-slate-400">Loading from backend...</div>}
        <div className="grid gap-3">
          {pageItems.length === 0 ? (
            <div className="p-6 rounded-md bg-slate-900 text-slate-400">No reports found.</div>
          ) : (
            pageItems.map((r) => (
              <div key={r.id} className="p-4 rounded-lg bg-gradient-to-r from-slate-900/60 to-slate-800/40 border border-slate-700 flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-3">
                    <strong className="text-white truncate">{r.reason}</strong>
                    <span className="text-sm text-slate-400">{formatDate(r.timestamp)}</span>
                    <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{r.source}</span>
                  </div>
                  <div className="text-slate-300 mt-2 truncate">{r.prompt}</div>
                </div>

                <div className="flex-shrink-0 flex flex-col items-end gap-2">
                  <div className="text-sm text-slate-400">ID: {String(r.id)}</div>
                  <div className="flex gap-2">
                    <button onClick={() => setSelected(r)} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Details</button>
                    <button onClick={() => deleteReport(r.id)} className="px-3 py-1 rounded-md border border-red-700 text-sm text-red-400">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-slate-400">{filtered.length} reports</div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded-md border border-slate-700 text-slate-200" disabled={page <= 1}>Prev</button>
          <div className="px-3 py-1 rounded-md text-sm text-slate-200">{page} / {pageCount}</div>
          <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} className="px-3 py-1 rounded-md border border-slate-700 text-slate-200" disabled={page >= pageCount}>Next</button>
        </div>
      </div>

      {/* Details modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-slate-900 max-w-2xl w-full rounded-lg p-6 border border-slate-700">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-white">Blocked prompt #{selected.id}</h3>
                <p className="text-sm text-slate-400">{formatDate(selected.timestamp)} · {selected.source}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { navigator.clipboard?.writeText(JSON.stringify(selected, null, 2)); }} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Copy JSON</button>
                <button onClick={() => setSelected(null)} className="px-3 py-1 rounded-md border border-slate-700 text-sm text-white">Close</button>
              </div>
            </div>

            <div className="mt-4 text-slate-300">
              <div className="mb-3"><strong>Reason:</strong> {selected.reason}</div>
              <div className="mb-3"><strong>Category:</strong> {selected.category || "—"}</div>
              <div className="mb-3"><strong>Prompt:</strong>
                <div className="mt-2 p-3 rounded-md bg-slate-800 text-sm whitespace-pre-wrap">{selected.prompt}</div>
              </div>
              <div className="mb-3"><strong>Metadata:</strong>
                <pre className="mt-2 p-3 rounded-md bg-slate-800 text-xs overflow-auto">{JSON.stringify(selected.metadata || {}, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
>>>>>>> 9af3baa9eeb7615a0d93a44a6d46e1d60a542ec9
