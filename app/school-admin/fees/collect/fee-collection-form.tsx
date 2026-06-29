"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  ReceiptPreviewDialog,
  type ReceiptPreviewData,
} from "@/components/fees/receipt-preview-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type StudentResult = {
  id: string;
  studentId: string;
  name: string;
  photo: string | null;
  class: { name: string } | null;
};

type FeeRow = {
  id: string;
  type: string;
  month: number;
  year: number;
  amount: number;
  status: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function FeeCollectionForm() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<StudentResult[]>([]);
  const [selected, setSelected] = useState<StudentResult | null>(null);
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [selectedFeeIds, setSelectedFeeIds] = useState<Set<string>>(new Set());
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ReceiptPreviewData | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const searchStudents = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const res = await fetch(`/api/students/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setResults(data.students ?? []);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => searchStudents(search), 300);
    return () => clearTimeout(t);
  }, [search, searchStudents]);

  async function loadFees(studentId: string) {
    const res = await fetch(`/api/fees?studentId=${studentId}&status=UNPAID`);
    const data = await res.json();
    const unpaid = (data.fees ?? []) as FeeRow[];
    setFees(unpaid);
    setSelectedFeeIds(new Set(unpaid.map((f: FeeRow) => f.id)));
  }

  function selectStudent(student: StudentResult) {
    setSelected(student);
    setSearch(student.name);
    setResults([]);
    loadFees(student.id);
  }

  const selectedFees = fees.filter((f) => selectedFeeIds.has(f.id));
  const subtotal = selectedFees.reduce((s, f) => s + f.amount, 0);
  const total = subtotal - discount;

  function openPreview() {
    if (!selected || selectedFees.length === 0) {
      toast.error("Select a student and at least one fee");
      return;
    }
    setPreview({
      receiptNumber: `RCP-PREVIEW-${selected.studentId}`,
      studentId: selected.id,
      feeIds: selectedFees.map((f) => f.id),
      discount,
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

    if (!res.ok) {
      toast.error("Payment failed");
      return;
    }

    const data = await res.json();
    toast.success(`Collected! ${data.receiptNumber}`);

    const pdfRes = await fetch("/api/fees/receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: selected.id,
        feeIds: data.feeIds,
        receiptNumber: data.receiptNumber,
        discount: preview.discount,
        paymentMethod: preview.paymentMethod,
      }),
    });

    if (pdfRes.ok) {
      const blob = await pdfRes.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${data.receiptNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    }

    setShowPreview(false);
    setPreview(null);
    loadFees(selected.id);
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Find Student</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <Search className="absolute left-3 top-[38px] h-4 w-4 text-gray-600" />
            <Label htmlFor="search">Student ID or Name</Label>
            <Input
              id="search"
              className="mt-1.5 pl-9"
              placeholder="Type to search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) setSelected(null);
              }}
            />
            {results.length > 0 && (
              <ul className="absolute left-0 right-0 z-10 mx-6 mt-1 max-h-48 overflow-auto rounded-lg border bg-white shadow-lg">
                {results.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
                      onClick={() => selectStudent(s)}
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={s.photo ?? undefined} />
                        <AvatarFallback name={s.name} />
                      </Avatar>
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-gray-600">{s.studentId}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selected && (
              <div className="mt-4 rounded-lg bg-brand-50 p-3">
                <p className="font-medium text-brand-700">{selected.name}</p>
                <p className="text-xs text-brand-600">{selected.studentId}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Fee Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {fees.length === 0 ? (
              <p className="text-sm text-gray-600">Select a student to view unpaid fees</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left font-semibold text-gray-700">
                    <th className="pb-2 w-8" />
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Period</th>
                    <th className="pb-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {fees.map((fee) => (
                    <tr key={fee.id} className="border-b">
                      <td className="py-2">
                        <input
                          type="checkbox"
                          checked={selectedFeeIds.has(fee.id)}
                          onChange={(e) => {
                            const next = new Set(selectedFeeIds);
                            if (e.target.checked) next.add(fee.id);
                            else next.delete(fee.id);
                            setSelectedFeeIds(next);
                          }}
                        />
                      </td>
                      <td className="py-2">{fee.type}</td>
                      <td>{MONTHS[fee.month - 1]} {fee.year}</td>
                      <td>{formatCurrency(fee.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div>
              <Label htmlFor="discount">Discount (PKR)</Label>
              <Input
                id="discount"
                type="number"
                min={0}
                className="mt-1.5"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Payment Method</Label>
              <select
                className="mt-1.5 flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="CASH">Cash</option>
                <option value="JAZZCASH">JazzCash</option>
                <option value="EASYPAISA">EasyPaisa</option>
                <option value="BANK">Bank Transfer</option>
              </select>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Final Amount</span>
              <span className="text-brand-500">{formatCurrency(total)}</span>
            </div>
            <Button
              className="w-full"
              variant="gold"
              onClick={openPreview}
              disabled={!selected || selectedFees.length === 0}
            >
              Review & Collect
            </Button>
          </CardContent>
        </Card>
      </div>

      <ReceiptPreviewDialog
        open={showPreview}
        onOpenChange={setShowPreview}
        data={preview}
        onConfirm={confirmPayment}
        loading={loading}
      />
    </>
  );
}
