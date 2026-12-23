import { PortalLayout } from "@/components/layout/portal-layout";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout role="PARENT">{children}</PortalLayout>;
}
