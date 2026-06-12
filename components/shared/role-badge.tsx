import { UserRole } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  SCHOOL_ADMIN: "School Admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

const roleVariants: Partial<Record<UserRole, "brand" | "gold" | "default">> = {
  SUPER_ADMIN: "gold",
  SCHOOL_ADMIN: "brand",
};

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  return (
    <Badge variant={roleVariants[role] ?? "default"} className={cn(className)}>
      {roleLabels[role]}
    </Badge>
  );
}
