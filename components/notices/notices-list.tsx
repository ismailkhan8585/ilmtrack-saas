"use client";

import { useEffect, useState } from "react";
import { BellOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { NoticeCard, type NoticeItem } from "./notice-card";

export function NoticesList() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notices")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (notices.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <EmptyState icon={BellOff} title="No notices yet" description="Announcements from the school will show up here." />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-3">
      {notices.map((n) => (
        <NoticeCard key={n.id} notice={n} />
      ))}
    </div>
  );
}
