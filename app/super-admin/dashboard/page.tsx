import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/charts/stats-card";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { prisma } from "@/lib/prisma";
import { markDataRequestDynamic } from "@/lib/server-data";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export default async function SuperAdminDashboardPage() {
  markDataRequestDynamic();

  let schoolCount = 0;
  let userCount = 0;
  let error: string | null = null;

  try {
    [schoolCount, userCount] = await Promise.all([
      prisma.school.count(),
      prisma.user.count(),
    ]);
  } catch (e) {
    logger.error("Super admin dashboard query failed", {
      error: e instanceof Error ? e.message : String(e),
    });
    error =
      e instanceof Error
        ? e.message
        : "Could not connect to the database. Check DATABASE_URL.";
  }

  return (
    <PageWrapper>
      <PageHeader title="Platform Dashboard" description="Manage all schools on IlmTrack" />
      {error && (
        <div className="mb-6">
          <DataFetchError message={error} />
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Schools" value={schoolCount} icon="Building2" index={0} />
        <StatsCard title="Users" value={userCount} icon="Users" index={1} />
        <StatsCard title="MRR" value="Rs.2.4L" icon="CreditCard" index={2} />
        <StatsCard title="Growth" value="+18%" trend="This quarter" trendUp icon="TrendingUp" index={3} />
      </div>
    </PageWrapper>
  );
}
