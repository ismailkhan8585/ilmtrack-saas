"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Search, Wallet, X } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ReceiptPreviewDialog, type ReceiptPreviewData } from "@/components/fees/receipt-preview-dialog";
import { apiErrorMessage } from "@/lib/api-error";
import { cn, formatCurrency, formatPeriod } from "@/lib/utils";

export type StudentResult = {
  id: string;
  studentId: string;
  name: string;
  photo: string | null;
  fatherName?: string | null;
  class: { name: string } | null;
  section?: { name: string } | null;
  branch?: { name: string } | null;
};

type FeeRow = { id: string; type: string; month: number; year: number; amount: number; status: string };

const METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "JAZZCASH", label: "JazzCash" },
  { value: "EASYPAISA", label: "EasyPaisa" },
  { value: "BANK", label: "Bank" },
];

/** Opens the stored receipt in a new tab, ready to print. */
function openReceipt(paymentId: string) {
  window.open(`/api/fees/receipt?paymentId=${paymentId}`, "_blank", "noopener");
}

async function fetchDues(studentId: string): Promise<FeeRow[]> {
  const res = await fetch(`/api/fees?studentId=${studentId}`);
  const data = await res.json().catch(() => ({}));
  return ((data.fees ?? []) as FeeRow[])
    .filter((f) => f.status !== "PAID")
    .sort((a, b) => a.year - b.year || a.month - b.month);
}

export function FeeCollectionForm({ initialStudent, showBranch }: { initialStudent: StudentResult | null; showBranch: boolean }) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<StudentResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<StudentResult | null>(initialStudent);
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [loadingFees, setLoadingFees] = useState(Boolean(initialStudent));
  const [selectedFeeIds, setSelectedFeeIds] = useState<Set<string>>(new Set());
  const [discount, setDiscount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ReceiptPreviewData | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<{ number: string; total: number; paymentId: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const searchStudents = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const res = await fetch(`/api/students/search?q=${encodeURIComponent(q.trim())}`);
    const data = await res.json().catch(() => ({}));
    setResults(data.students ?? []);
    setSearching(false);
  }, []);

  useEffect(() => {
    if (selected) return;
    const t = setTimeout(() => searchStudents(search), 250);
    return () => clearTimeout(t);
  }, [search, searchStudents, selected]);

  const applyDues = useCallback((due: FeeRow[]) => {
    setFees(due);
    setSelectedFeeIds(new Set(due.map((f) => f.id)));
    setLoadingFees(false);
  }, []);

  const loadFees = useCallback(
    async (studentId: string) => {
      setLoadingFees(true);
      applyDues(await fetchDues(studentId));
    },
    [applyDues]
  );

  useEffect(() => {
    if (initialStudent) fetchDues(initialStudent.id).then(applyDues);
  }, [initialStudent, applyDues]);

  function selectStudent(student: StudentResult) {
    setSelected(student);
    setSearch("");
    setResults([]);
    setDiscount("");
    setLastReceipt(null);
    loadFees(student.id);
  }

  function clearStudent() {
    setSelected(null);
    setFees([]);
    setSelectedFeeIds(new Set());
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  const selectedFees = fees.filter((f) => selectedFeeIds.has(f.id));
  const subtotal = selectedFees.reduce((s, f) => s + f.amount, 0);
  const discountValue = Math.min(Math.max(Math.round(Number(discount) || 0), 0), subtotal);
  const total = subtotal - discountValue;

  function openPreview() {
    if (!selected || selectedFees.length === 0) return toast.error("Select at least one fee");
    setPreview({
      studentId: selected.id,
      feeIds: selectedFees.map((f) => f.id),
      discount: discountValue,
      paymentMethod,
      total,
    });
    setShowPreview(true);
  }

  async function confirmPayment() {
    if (!preview || !selected) return;
    setLoading(true);
    const res = await fetch("/api/fees/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: selected.id,
        feeIds: preview.feeIds,
        discount: preview.discount,
        paymentMethod: preview.paymentMethod,
      }),
    });
    setLoading(false);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Payment failed"));

    const data = await res.json();
    toast.success(`Payment recorded · ${data.receiptNumber}`);
    setLastReceipt({ number: data.receiptNumber, total: data.total, paymentId: data.paymentId });
    setShowPreview(false);
    setPreview(null);
    setDiscount("");
    loadFees(selected.id);
    openReceipt(data.paymentId);
  }

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>1 · Find the student</CardTitle>
            </CardHeader>
            {selected ? (
              <div className="flex items-center gap-4 rounded-2xl bg-brand-50 p-4 dark:bg-slate-800/70">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={selected.photo ?? undefined} />
                  <AvatarFallback name={selected.name} />
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900 dark:text-white">{selected.name}</p>
                  <p className="truncate text-sm text-slate-500">
                    <span className="font-mono">{selected.studentId}</span>
                    {selected.class ? ` · ${selected.class.name}` : ""}
                    {selected.section ? ` ${selected.section.name}` : ""}
                    {selected.fatherName ? ` · s/o ${selected.fatherName}` : ""}
                    {showBranch && selected.branch ? ` · ${selected.branch.name}` : ""}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={clearStudent}>
                  <X className="h-4 w-4" /> Change
                </Button>
              </div>
            ) : (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                {searching && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />}
                <Input
                  ref={inputRef}
                  autoFocus
                  className="h-12 pl-9 text-base"
                  placeholder="Name, admission no, father's name or phone"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {results.length > 0 && (
                  <ul className="absolute left-0 right-0 z-20 mt-2 max-h-80 overflow-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    {results.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                          onClick={() => selectStudent(s)}
                        >
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={s.photo ?? undefined} />
                            <AvatarFallback name={s.name} className="text-xs" />
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-white">{s.name}</p>
                            <p className="truncate text-xs text-slate-500">
                              <span className="font-mono">{s.studentId}</span>
                              {s.class ? ` · ${s.class.name}` : ""}
                              {s.fatherName ? ` · s/o ${s.fatherName}` : ""}
                              {showBranch && s.branch ? ` · ${s.branch.name}` : ""}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {search.trim().length >= 2 && !searching && results.length === 0 && (
                  <p className="mt-3 text-sm text-slate-500">No students match “{search.trim()}”.</p>
                )}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>2 · Choose what&apos;s being paid</CardTitle>
              {fees.length > 1 && (
                <button
                  type="button"
                  className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200"
                  onClick={() => setSelectedFeeIds(selectedFeeIds.size === fees.length ? new Set() : new Set(fees.map((f) => f.id)))}
                >
                  {selectedFeeIds.size === fees.length ? "Clear all" : "Select all"}
                </button>
              )}
            </CardHeader>
            {!selected ? (
              <p className="py-6 text-center text-sm text-slate-500">Select a student to see their dues.</p>
            ) : loadingFees ? (
              <p className="py-6 text-center text-sm text-slate-500">Loading dues…</p>
            ) : fees.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                <p className="mt-2 font-semibold">All fees are paid</p>
                <p className="text-sm text-slate-500">Nothing outstanding for {selected.name}.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {fees.map((fee) => {
                  const checked = selectedFeeIds.has(fee.id);
                  return (
                    <li key={fee.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition",
                          checked
                            ? "border-brand-300 bg-brand-50/60 dark:border-brand-400/40 dark:bg-slate-800"
                            : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
                        )}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-brand-500"
                          checked={checked}
                          onChange={(e) => {
                            const next = new Set(selectedFeeIds);
                            if (e.target.checked) next.add(fee.id);
                            else next.delete(fee.id);
                            setSelectedFeeIds(next);
                          }}
                        />
                        <span className="flex-1 text-sm">
                          <span className="font-medium">{fee.type}</span>
                          <span className="text-slate-500"> · {formatPeriod(fee.month, fee.year)}</span>
                        </span>
                        {fee.status !== "UNPAID" && <StatusBadge status={fee.status} />}
                        <span className="tabular font-semibold">{formatCurrency(fee.amount)}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card className="lg:sticky lg:top-24 lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-gold-500" /> 3 · Payment
            </CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">
                Subtotal ({selectedFees.length} item{selectedFees.length === 1 ? "" : "s"})
              </span>
              <span className="tabular font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div>
              <Label htmlFor="discount">Discount (Rs.)</Label>
              <Input id="discount" type="number" min={0} max={subtotal} placeholder="0" className="mt-1.5" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div>
              <Label>Payment method</Label>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {METHODS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setPaymentMethod(m.value)}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-xs font-semibold transition",
                      paymentMethod === m.value
                        ? "border-brand-500 bg-brand-500 text-white dark:border-brand-300 dark:bg-brand-300 dark:text-brand-950"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
              <p className="text-sm text-brand-100">Amount to collect</p>
              <p className="tabular mt-1 font-display text-3xl font-bold">{formatCurrency(total)}</p>
            </div>
            <Button className="w-full" size="lg" variant="gold" onClick={openPreview} disabled={!selected || selectedFees.length === 0}>
              Review &amp; collect
            </Button>
            {lastReceipt && (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="flex-1">
                  Receipt {lastReceipt.number} · {formatCurrency(lastReceipt.total)}
                </span>
                <button type="button" onClick={() => openReceipt(lastReceipt.paymentId)} className="font-semibold underline">
                  Print
                </button>
              </p>
            )}
          </div>
        </Card>
      </div>

      <ReceiptPreviewDialog
        open={showPreview}
        onOpenChange={setShowPreview}
        data={preview}
        onConfirm={confirmPayment}
        loading={loading}
        studentName={selected?.name}
      />
    </>
  );
}
