"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type Notice = { id: string; title: string; body: string; createdAt: string };

export function NoticesList() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notices")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-48 w-full" />;

  if (notices.length === 0) {
    return <p className="py-12 text-center text-gray-500">No notices yet.</p>;
  }

  return (
    <div className="space-y-4">
      {notices.map((n) => (
        <Card key={n.id}>
          <CardHeader className="flex flex-row justify-between">
            <CardTitle className="text-lg">{n.title}</CardTitle>
            <span className="text-xs text-gray-400">{formatDate(n.createdAt)}</span>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-gray-600">{n.body}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
