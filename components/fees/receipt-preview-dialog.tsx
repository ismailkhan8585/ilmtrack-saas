"use client";

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export type ReceiptPreviewData = {
  studentId: string;
  feeIds: string[];
  discount: number;
  paymentMethod: string;
  total: number;
};

const METHOD_LABEL: Record<string, string> = { CASH: "Cash", JAZZCASH: "JazzCash", EASYPAISA: "EasyPaisa", BANK: "Bank transfer" };

export function ReceiptPreviewDialog({
  open,
  onOpenChange,
  data,
  onConfirm,
  loading,
  studentName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: ReceiptPreviewData | null;
  onConfirm: () => void;
  loading?: boolean;
  studentName?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm payment</DialogTitle>
          <p className="text-sm text-slate-500">This marks the selected fees as paid and issues a numbered receipt.</p>
        </DialogHeader>
        {data && (
          <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-700">
            {studentName && <Row label="Student" value={studentName} />}
            <Row label="Items" value={`${data.feeIds.length} fee${data.feeIds.length === 1 ? "" : "s"}`} />
            <Row label="Method" value={METHOD_LABEL[data.paymentMethod] ?? data.paymentMethod} />
            {data.discount > 0 && <Row label="Discount" value={formatCurrency(data.discount)} />}
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="font-semibold">Total</dt>
              <dd className="tabular font-display text-xl font-bold text-brand-600 dark:text-brand-200">{formatCurrency(data.total)}</dd>
            </div>
          </dl>
        )}
        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="gold" onClick={onConfirm} loading={loading}>
            Confirm &amp; print receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between px-4 py-2.5">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
