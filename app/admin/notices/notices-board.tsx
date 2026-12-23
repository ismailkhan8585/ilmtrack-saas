"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Megaphone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { NoticeCard, type NoticeItem } from "@/components/notices/notice-card";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";

type Notice = NoticeItem & { branchId: string | null };

const AUDIENCES = [
  { value: "", label: "Everyone" },
  { value: "PARENT", label: "Parents only" },
  { value: "STUDENT", label: "Students only" },
  { value: "TEACHER", label: "Teachers only" },
];

export function NoticesBoard({
  initial,
  isOwner,
  activeBranchId,
  branches,
}: {
  initial: Notice[];
  isOwner: boolean;
  activeBranchId: string | null;
  branches: { id: string; name: string }[];
}) {
  const [notices, setNotices] = useState(initial);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("");
  const [campus, setCampus] = useState(activeBranchId ?? "all");
  const [loading, setLoading] = useState(false);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return toast.error("Add a title and message");
    setLoading(true);
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        body: body.trim(),
        targetRole: audience || undefined,
        branchId: isOwner ? campus : undefined,
      }),
    });
    setLoading(false);
    if (res.ok) {
      const { notice } = await res.json();
      setNotices((n) => [notice, ...n]);
      setTitle("");
      setBody("");
      toast.success("Notice published");
    } else {
      toast.error(await apiErrorMessage(res, "Failed to publish"));
    }
  }

  async function remove(n: Notice) {
    if (!confirm(`Delete “${n.title}”?`)) return;
    const res = await fetch(`/api/notices?id=${n.id}`, { method: "DELETE" });
    if (res.ok) {
      setNotices((all) => all.filter((x) => x.id !== n.id));
      toast.success("Notice deleted");
    } else toast.error(await apiErrorMessage(res, "You can't delete this notice"));
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-5">
      <Card className="lg:sticky lg:top-24 lg:col-span-2">
        <CardHeader>
          <CardTitle>New announcement</CardTitle>
        </CardHeader>
        <form onSubmit={publish} className="space-y-4">
          <div>
            <Label required>Title</Label>
            <Input className="mt-1.5" maxLength={140} placeholder="e.g. Winter vacation schedule" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label required>Message</Label>
            <textarea
              className="mt-1.5 flex min-h-[140px] w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-950 placeholder:text-gray-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 dark:border-gray-600 dark:bg-slate-900 dark:text-white"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Audience</Label>
              <select className={`mt-1.5 ${selectClassName}`} value={audience} onChange={(e) => setAudience(e.target.value)}>
                {AUDIENCES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            {isOwner && (
              <div>
                <Label>Campus</Label>
                <select className={`mt-1.5 ${selectClassName}`} value={campus} onChange={(e) => setCampus(e.target.value)}>
                  <option value="all">All campuses</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            <Send className="h-4 w-4" /> Publish
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-3">
        {notices.length === 0 ? (
          <Card>
            <EmptyState icon={Megaphone} title="No notices yet" description="Holidays, PTMs, exam schedules — post them here and every portal sees them." />
          </Card>
        ) : (
          notices.map((n) => (
            <NoticeCard key={n.id} notice={n} onDelete={isOwner || n.branchId === activeBranchId ? () => remove(n) : undefined} />
          ))
        )}
      </div>
    </div>
  );
}
