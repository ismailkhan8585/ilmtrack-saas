import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <PageWrapper>
      <PageHeader title={title} description={description} />
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          This module is scaffolded and ready for your data integration.
        </CardContent>
      </Card>
    </PageWrapper>
  );
}
