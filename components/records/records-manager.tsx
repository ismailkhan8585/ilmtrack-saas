"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import { getModule } from "@/lib/records/modules";
import type { Field, ModuleConfig, Tone } from "@/lib/records/types";
import type { RelationOptions } from "@/lib/records/options";
import { cn, formatCurrency, formatDate, toDateInputValue } from "@/lib/utils";
import { MODULE_ICONS } from "./icons";
import { StudentPicker, type PickedStudent } from "./student-picker";

type Row = Record<string, unknown> & { id: string };
type ListResponse = {
  rows: Row[];
  total: number;
  page: number;
  pageSize: number;
  stats: number[];
  filterOptions: Record<string, string[]>;
};
type FormValues = Record<string, string | boolean>;

const TONES: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  red: "bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300",
  amber: "bg-amber-50 text-amber-900 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
  blue: "bg-sky-50 text-sky-800 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300",
  gold: "bg-gold-50 text-gold-700 ring-gold-500/30 dark:bg-gold-500/10 dark:text-gold-300",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300",
};

const STAT_ACCENT: Record<Tone, string> = {
  green: "text-emerald-600 dark:text-emerald-300",
  red: "text-red-600 dark:text-red-300",
  amber: "text-amber-600 dark:text-amber-300",
  blue: "text-sky-600 dark:text-sky-300",
  gold: "text-gold-600 dark:text-gold-300",
  slate: "text-slate-900 dark:text-white",
};

function get(row: unknown, path?: string): unknown {
  if (!path) return undefined;
  return path.split(".").reduce<unknown>((v, k) => (v && typeof v === "object" ? (v as Record<string, unknown>)[k] : undefined), row);
}

const pad = (n: number) => String(n).padStart(2, "0");
function toLocalDateTime(value: unknown) {
  if (!value) return "";
  const d = new Date(String(value));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatTime(value: unknown) {
  return new Date(String(value)).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" });
}

function defaultValue(f: Field): string | boolean {
  if (f.default === "$today") return toDateInputValue();
  if (f.default === "$now") return toLocalDateTime(new Date());
  if (f.type === "boolean") return Boolean(f.default);
  return f.default === undefined ? "" : String(f.default);
}

function emptyForm(config: ModuleConfig): FormValues {
  return Object.fromEntries(config.fields.filter((f) => !f.readOnly).map((f) => [f.name, defaultValue(f)]));
}

function formFromRow(config: ModuleConfig, row: Row): FormValues {
  return Object.fromEntries(
    config.fields
      .filter((f) => !f.readOnly)
      .map((f) => {
        const v = row[f.name];
        if (f.type === "boolean") return [f.name, Boolean(v)];
        if (v === null || v === undefined) return [f.name, ""];
        if (f.type === "date") return [f.name, String(v).slice(0, 10)];
        if (f.type === "datetime") return [f.name, toLocalDateTime(v)];
        return [f.name, String(v)];
      })
  );
}

function Pill({ tone = "slate", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", TONES[tone])}>
      {children}
    </span>
  );
}

function Cell({ field, row }: { field: Field; row: Row }) {
  const value = field.display ? get(row, field.display) : row[field.name];
  const sub = field.sub ? get(row, field.sub) : undefined;
  let content: React.ReactNode;

  if (field.type === "campus") {
    content = value ? String(value) : <Pill tone="gold">All campuses</Pill>;
  } else if (value === null || value === undefined || value === "") {
    content = <span className="text-slate-400">—</span>;
  } else if (field.type === "select") {
    const opt = field.options?.find((o) => o.value === value);
    content = opt?.tone ? <Pill tone={opt.tone}>{opt.label}</Pill> : opt?.label ?? String(value);
  } else if (field.type === "date") {
    const overdue = field.name === "dueDate" && row.status === "ISSUED" && String(value).slice(0, 10) < toDateInputValue();
    content = <span className={cn("xl:whitespace-nowrap", overdue && "font-semibold text-red-600")}>{formatDate(String(value))}</span>;
  } else if (field.type === "datetime") {
    content = (
      <span className="whitespace-nowrap">
        {formatDate(String(value))} <span className="text-slate-500">{formatTime(value)}</span>
      </span>
    );
  } else if (field.type === "money") {
    content = <span className="tabular whitespace-nowrap font-medium">{formatCurrency(Number(value))}</span>;
  } else if (field.type === "number") {
    const low = field.name === "quantity" && typeof row.minQuantity === "number" && row.minQuantity > 0 && Number(value) <= row.minQuantity;
    content = (
      <span className="tabular inline-flex items-center gap-1.5">
        {String(value)}
        {low && <Pill tone="red">Low</Pill>}
      </span>
    );
  } else if (field.type === "boolean") {
    content = value ? <Pill tone="green">Yes</Pill> : <span className="text-slate-400">—</span>;
  } else {
    const text = String(value);
    content = field.type === "textarea" && text.length > 70 ? `${text.slice(0, 70)}…` : text;
  }

  return (
    <>
      <div className="min-w-0">{content}</div>
      {sub !== undefined && sub !== null && sub !== "" && <div className="truncate text-xs text-slate-500">{String(sub)}</div>}
    </>
  );
}

/** True when a list cell has nothing to show, so phones can skip it. */
function isBlank(row: Row, name: string) {
  const v = row[name];
  return v === null || v === undefined || v === "";
}

export function RecordsManager({
  moduleKey,
  options,
  canWrite,
  hasBranch,
  showBranch,
}: {
  moduleKey: string;
  options: RelationOptions;
  canWrite: boolean;
  hasBranch: boolean;
  showBranch: boolean;
}) {
  const config = getModule(moduleKey)!;
  const Icon = MODULE_ICONS[config.icon] ?? MODULE_ICONS.inbox;

  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<{ key: string; payload: ListResponse | null; error?: string } | null>(null);

  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<FormValues>(() => emptyForm(config));
  const [picked, setPicked] = useState<PickedStudent | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyRow, setBusyRow] = useState<string | null>(null);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const key = JSON.stringify({ query, filters, page, reload });
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    for (const [k, v] of Object.entries(filters)) if (v) params.set(`f.${k}`, v);
    params.set("page", String(page));
    let cancelled = false;
    fetch(`/api/records/${config.key}?${params}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await apiErrorMessage(res, "Could not load records"));
        return res.json();
      })
      .then((payload: ListResponse) => !cancelled && setData({ key, payload }))
      .catch((e: Error) => !cancelled && setData({ key, payload: null, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [config.key, key, query, filters, page]);

  const loading = data?.key !== key;
  const payload = data?.payload;

  const listFields = config.fields.filter((f) => f.list);
  const needsCampus = config.scope === "branch" && !config.branchFrom && !hasBranch;
  const formFields = config.fields.filter((f) => !f.readOnly && !(editing !== "new" && f.createOnly) && (f.type !== "campus" || options.campus));

  const filterControls = useMemo(
    () =>
      (config.filters ?? []).map((name) => {
        const field = config.fields.find((f) => f.name === name)!;
        let choices: { value: string; label: string }[] = [];
        if (field.type === "select") choices = field.options ?? [];
        else if (field.type === "relation" && field.source) choices = options[field.source] ?? [];
        else choices = (payload?.filterOptions[name] ?? []).map((v) => ({ value: v, label: v }));
        return { field, choices };
      }),
    [config, options, payload?.filterOptions]
  );

  function openNew() {
    setForm(emptyForm(config));
    setPicked(null);
    setEditing("new");
  }

  function openEdit(row: Row) {
    setForm(formFromRow(config, row));
    const s = row.student as { id: string; name: string; studentId: string; class?: { name: string } | null } | null | undefined;
    setPicked(s ? { id: s.id, name: s.name, studentId: s.studentId, className: s.class?.name } : null);
    setEditing(row);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body: Record<string, unknown> = {};
    for (const f of formFields) {
      const v = form[f.name];
      if (f.source === "student") body[f.name] = picked?.id ?? "";
      else if (f.type === "boolean") body[f.name] = Boolean(v);
      else if (f.type === "datetime") body[f.name] = v ? new Date(String(v)).toISOString() : "";
      else if (f.type === "number" || f.type === "money") body[f.name] = v === "" ? "" : Number(v);
      else body[f.name] = v;
    }
    setSaving(true);
    const isNew = editing === "new";
    const res = await fetch(isNew ? `/api/records/${config.key}` : `/api/records/${config.key}/${(editing as Row).id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(await apiErrorMessage(res, "Could not save"));
      return;
    }
    toast.success(isNew ? `${config.singular[0].toUpperCase()}${config.singular.slice(1)} added` : "Changes saved");
    setEditing(null);
    setReload((n) => n + 1);
  }

  async function act(row: Row, actionKey: string) {
    const action = config.actions?.find((a) => a.key === actionKey);
    if (action?.confirm && !confirm(action.confirm)) return;
    setBusyRow(row.id);
    const res = await fetch(`/api/records/${config.key}/${row.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: actionKey }),
    });
    setBusyRow(null);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Action failed"));
    toast.success(`${action?.label ?? "Done"} ✓`);
    setReload((n) => n + 1);
  }

  async function remove(row: Row) {
    if (!confirm(`Delete this ${config.singular}? This can't be undone.`)) return;
    setBusyRow(row.id);
    const res = await fetch(`/api/records/${config.key}/${row.id}`, { method: "DELETE" });
    setBusyRow(null);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Could not delete"));
    toast.success("Deleted");
    setReload((n) => n + 1);
  }

  const matches = (row: Row, when?: { field: string; in: string[] }) => {
    if (!when) return true;
    const v = row[when.field];
    return when.in.includes(v === null || v === undefined ? "null" : String(v));
  };

  const pages = payload ? Math.max(1, Math.ceil(payload.total / payload.pageSize)) : 1;
  const hasRowControls = canWrite || (config.links?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      {config.stats && config.stats.length > 0 && (
        <div className="stat-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {config.stats.map((s, i) => (
            <Card key={s.label} className="p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
              {loading && !payload ? (
                <Skeleton className="mt-2 h-8 w-24" />
              ) : (
                <p className={cn("tabular mt-1.5 font-display text-lg font-bold sm:text-2xl", STAT_ACCENT[s.tone ?? "slate"])}>
                  {s.money ? formatCurrency(payload?.stats[i] ?? 0) : (payload?.stats[i] ?? 0).toLocaleString("en-PK")}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center dark:border-slate-800">
          {config.search && (
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" placeholder={`Search ${config.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          )}
          {filterControls.map(({ field, choices }) => (
            <select
              key={field.name}
              aria-label={field.label}
              className={cn(selectClassName, "sm:w-44")}
              value={filters[field.name] ?? ""}
              onChange={(e) => {
                setFilters((f) => ({ ...f, [field.name]: e.target.value }));
                setPage(1);
              }}
            >
              <option value="">All {field.label.toLowerCase()}</option>
              {choices.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          ))}
          {canWrite && (
            <Button onClick={openNew} disabled={needsCampus} title={needsCampus ? "Choose a campus from the top bar first" : undefined} className="sm:ml-auto">
              <Plus className="h-4 w-4" /> Add {config.singular}
            </Button>
          )}
        </div>
        {needsCampus && canWrite && (
          <p className="border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            You are viewing all campuses. Pick a campus from the top bar to add new {config.title.toLowerCase()}.
          </p>
        )}

        {loading && !payload ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : data?.error ? (
          <p className="p-8 text-center text-sm text-red-600">{data.error}</p>
        ) : !payload || payload.rows.length === 0 ? (
          <EmptyState
            icon={Icon}
            title={query || Object.values(filters).some(Boolean) ? "Nothing matches" : `No ${config.title.toLowerCase()} yet`}
            description={query || Object.values(filters).some(Boolean) ? "Try a different search or filter." : config.emptyHint}
          />
        ) : (
          <div className={cn("overflow-x-auto transition-opacity", loading && "opacity-60")}>
            <table className="card-table w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  {listFields.map((f) => (
                    <th key={f.name} className={cn("px-4 py-3", (f.type === "money" || f.type === "number") && "text-right")}>
                      {f.label}
                    </th>
                  ))}
                  {config.columns?.map((c) => (
                    <th key={c.path} className={cn("px-4 py-3", c.format === "number" && "text-right")}>
                      {c.label}
                    </th>
                  ))}
                  {showBranch && config.scope === "branch" && <th className="px-4 py-3">Campus</th>}
                  {hasRowControls && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payload.rows.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    {listFields.map((f, i) => (
                      <td
                        key={f.name}
                        data-label={i === 0 ? undefined : f.label}
                        data-cell={i === 0 ? "title" : isBlank(row, f.name) ? "empty" : f.type === "textarea" ? "full" : undefined}
                        className={cn("max-w-xs px-4 py-3", (f.type === "money" || f.type === "number") && "text-right")}>
                        <Cell field={f} row={row} />
                      </td>
                    ))}
                    {config.columns?.map((c) => {
                      const v = get(row, c.path);
                      return (
                        <td
                          key={c.path}
                          data-label={c.label}
                          data-cell={v === null || v === undefined || v === "" ? "empty" : undefined}
                          className={cn("px-4 py-3", c.format === "number" && "tabular text-right")}>
                          {v === null || v === undefined || v === "" ? <span className="text-slate-400">—</span> : String(v)}
                        </td>
                      );
                    })}
                    {showBranch && config.scope === "branch" && (
                      <td data-label="Campus" className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{String(get(row, "branch.name") ?? "")}</td>
                    )}
                    {hasRowControls && (
                      <td data-cell="actions" className="px-4 py-2.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5 max-sm:[&>a]:h-9 max-sm:[&>button]:h-9 md:max-xl:[&>button]:px-2">
                          {canWrite &&
                            config.actions
                              ?.filter((a) => matches(row, a.when))
                              .map((a) => (
                                <Button
                                  key={a.key}
                                  size="sm"
                                  variant={a.tone === "danger" ? "ghost" : "outline"}
                                  className={cn(
                                    "h-8",
                                    a.tone === "success" && "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300",
                                    a.tone === "danger" && "text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                                  )}
                                  disabled={busyRow === row.id}
                                  onClick={() => act(row, a.key)}
                                >
                                  {a.label}
                                </Button>
                              ))}
                          {config.links
                            ?.filter((l) => matches(row, l.when))
                            .map((l) => (
                              <a
                                key={l.label}
                                href={l.href.replace("{id}", row.id)}
                                target={l.external ? "_blank" : undefined}
                                rel={l.external ? "noopener noreferrer" : undefined}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-brand-700 hover:bg-brand-50 dark:border-slate-700 dark:text-brand-200 dark:hover:bg-slate-800"
                              >
                                {l.label}
                                {l.external && <ExternalLink className="h-3 w-3" />}
                              </a>
                            ))}
                          {canWrite && !config.noEdit && (
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                              aria-label="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {canWrite && !config.noDelete && (
                            <button
                              type="button"
                              onClick={() => remove(row)}
                              disabled={busyRow === row.id}
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                              aria-label="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {payload && payload.total > payload.pageSize && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500 dark:border-slate-800">
            <span className="tabular">
              {(payload.page - 1) * payload.pageSize + 1}–{Math.min(payload.total, payload.page * payload.pageSize)} of {payload.total}
            </span>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing === "new" ? `Add ${config.singular}` : `Edit ${config.singular}`}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {formFields.map((f) => (
              <div key={f.name} className={cn((f.wide || f.type === "textarea" || f.source === "student") && "sm:col-span-2")}>
                <Label required={f.required}>{f.label}</Label>
                <div className="mt-1.5">
                  <FieldInput
                    field={f}
                    value={form[f.name]}
                    options={options}
                    picked={picked}
                    onPick={setPicked}
                    showBranch={showBranch}
                    onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))}
                  />
                </div>
                {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
              </div>
            ))}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing === "new" ? `Save ${config.singular}` : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FieldInput({
  field: f,
  value,
  options,
  picked,
  onPick,
  onChange,
  showBranch,
}: {
  field: Field;
  value: string | boolean | undefined;
  options: RelationOptions;
  picked: PickedStudent | null;
  onPick: (s: PickedStudent | null) => void;
  onChange: (v: string | boolean) => void;
  showBranch: boolean;
}) {
  const str = typeof value === "string" ? value : "";

  if (f.source === "student") return <StudentPicker value={picked} onChange={onPick} showBranch={showBranch} />;

  if (f.type === "relation" || f.type === "campus") {
    const choices = f.type === "campus" ? options.campus ?? [] : options[f.source!] ?? [];
    return (
      <select className={selectClassName} value={str} onChange={(e) => onChange(e.target.value)} required={f.required}>
        <option value="">{f.type === "campus" ? "All campuses" : f.required ? `Select ${f.label.toLowerCase()}` : "None"}</option>
        {choices.map((c) => (
          <option key={c.value} value={c.value}>
            {c.hint ? `${c.label} · ${c.hint}` : c.label}
          </option>
        ))}
      </select>
    );
  }

  if (f.type === "select") {
    return (
      <select className={selectClassName} value={str} onChange={(e) => onChange(e.target.value)} required={f.required}>
        {!f.required && !f.default && <option value="">—</option>}
        {(f.options ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  if (f.type === "boolean") {
    return (
      <label className="flex h-10 items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 rounded accent-brand-600" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        Yes
      </label>
    );
  }

  if (f.type === "textarea") {
    return (
      <textarea
        rows={3}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-gray-600 dark:bg-slate-900"
        placeholder={f.placeholder}
        value={str}
        required={f.required}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  const type =
    f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "time" ? "time" : f.type === "email" ? "email" : f.type === "url" ? "url" : f.type === "phone" ? "tel" : f.type === "number" || f.type === "money" ? "number" : "text";
  const listId = f.suggestions ? `dl-${f.name}` : undefined;
  return (
    <>
      <Input
        type={type}
        min={f.type === "number" || f.type === "money" ? f.min ?? 0 : undefined}
        step={f.type === "number" || f.type === "money" ? 1 : undefined}
        placeholder={f.placeholder}
        value={str}
        required={f.required}
        list={listId}
        onChange={(e) => onChange(e.target.value)}
      />
      {f.suggestions && (
        <datalist id={listId}>
          {f.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </>
  );
}
