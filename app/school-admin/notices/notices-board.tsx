"use client";

import { useState } from "react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Notice = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  targetRole: string | null;
};

export function NoticesBoard({ initial }: { initial: Notice[] }) {
  const [notices, setNotices] = useState(initial);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function publish() {
    if (!title.trim() || !body.trim()) return;
    setLoading(true);
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body }),
    });
    setLoading(false);
    if (res.ok) {
      const { notice } = await res.json();
      setNotices((n) => [
        { ...notice, createdAt: notice.createdAt },
        ...n,
      ]);
      setTitle("");
      setBody("");
      toast.success("Notice published");
    } else {
      toast.error("Failed to publish");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Post Notice</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Title</Label>
            <Input className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Message</Label>
            <textarea
              className="mt-1.5 flex min-h-[120px] w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-950 placeholder:text-gray-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={publish} loading={loading}>
            Publish
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4 lg:col-span-2">
        {notices.map((n) => (
          <Card key={n.id}>
            <CardHeader>
              <div className="flex justify-between">
                <CardTitle className="text-lg">{n.title}</CardTitle>
                <span className="text-xs text-gray-600">{formatDate(n.createdAt)}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-gray-700">{n.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
