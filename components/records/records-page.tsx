import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { getModule } from "@/lib/records/modules";
import { loadRelationOptions, type RelationOptions } from "@/lib/records/options";
import { canWrite } from "@/lib/records/server";
import { requireAdminScope, requirePageScope, runSchoolQuery } from "@/lib/server-data";
import { RecordsManager } from "./records-manager";

/** A complete admin screen for one records module (see lib/records/modules.ts). */
export async function RecordsPage({ moduleKey, portal = "admin" }: { moduleKey: string; portal?: "admin" | "teacher" }) {
  const config = getModule(moduleKey);
  if (!config) throw new Error(`Unknown module ${moduleKey}`);
  const { scope } = portal === "admin" ? await requireAdminScope() : await requirePageScope();

  let options: RelationOptions = {};
  let error: string | null = null;
  try {
    options = await runSchoolQuery(`records.${moduleKey}.options`, scope.schoolId, () => loadRelationOptions(config, scope));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load";
  }
  // Only the owner chooses between "all campuses" and one campus.
  if (!scope.isOwner) delete options.campus;

  return (
    <PageWrapper>
      <PageHeader title={config.title} description={config.description} />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <RecordsManager
          moduleKey={moduleKey}
          options={options}
          canWrite={canWrite(config, scope)}
          hasBranch={!!scope.branchId}
          showBranch={!scope.branchId}
        />
      )}
    </PageWrapper>
  );
}
