"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type ReceiptPreviewData = {
  receiptNumber: string;
  studentId: string;
  feeIds: string[];
  discount: number;
  paymentMethod: string;
  total: number;
};

export function ReceiptPreviewDialog({
  open,
  onOpenChange,
  data,
  onConfirm,
  loading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: ReceiptPreviewData | null;
  onConfirm: () => void;
  loading?: boolean;
}) {
  async function downloadPdf() {
    if (!data) return;
    const res = await fetch("/api/fees/receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${data.receiptNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Payment</DialogTitle>
        </DialogHeader>
        {data && (
          <div className="space-y-3 text-sm">
            <p>
              Receipt: <strong>{data.receiptNumber}</strong>
            </p>
            <p>
              Amount: <strong className="text-brand-500">Rs. {data.total.toLocaleString()}</strong>
            </p>
            <p>Method: {data.paymentMethod}</p>
            {data.discount > 0 && <p>Discount: Rs. {data.discount.toLocaleString()}</p>}
          </div>
        )}
        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="outline" onClick={downloadPdf} disabled={!data}>
            Preview PDF
          </Button>
          <Button variant="gold" onClick={onConfirm} loading={loading}>
            Confirm & Collect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
