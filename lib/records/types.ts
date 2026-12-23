/**
 * Declarative description of a records module (expenses, library, visitors…).
 * Plain data only: the same definition drives the API's validation and
 * scoping on the server and the table + form on the client.
 */

export type Tone = "green" | "red" | "amber" | "blue" | "gold" | "slate";

export type Option = { value: string; label: string; tone?: Tone };

/** Records another module points at. Options are loaded per campus. */
export type RelationSource = "student" | "staff" | "class" | "subject" | "book" | "vehicle" | "route";

export type FieldType =
  | "text"
  | "textarea"
  | "phone"
  | "email"
  | "url"
  | "number"
  | "money"
  | "date"
  | "datetime"
  | "time"
  | "boolean"
  | "select"
  | "relation"
  /** Optional campus: empty means every campus (owner only). */
  | "campus";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: Option[];
  /** Suggestions for a free-text field (rendered as a datalist). */
  suggestions?: string[];
  source?: RelationSource;
  /** Dot path shown in the table for a relation, e.g. "student.name". */
  display?: string;
  /** Second line under the value in the table, e.g. "student.studentId". */
  sub?: string;
  placeholder?: string;
  hint?: string;
  /** "$today" | "$now" | a literal. */
  default?: string | number | boolean;
  /** Shown as a table column. */
  list?: boolean;
  /** Read-only: shown in the table, never in the form. */
  readOnly?: boolean;
  /** Form layout: span both columns. */
  wide?: boolean;
  /** Only editable while creating. */
  createOnly?: boolean;
  /** Lower bound for number/money fields. Defaults to 0. */
  min?: number;
};

export type Column = { label: string; path: string; format?: "number" | "money" | "date" | "text"; sub?: string };

export type Stat = {
  label: string;
  agg: "count" | "sum";
  field?: string;
  /** Prisma where fragment; "$today", "$monthStart", "$now" are substituted. */
  where?: Record<string, unknown>;
  tone?: Tone;
  money?: boolean;
};

export type RowAction = {
  key: string;
  label: string;
  /** Show only when `field` currently has one of these values ("null" = empty). */
  when?: { field: string; in: string[] };
  set: Record<string, string | number | boolean | null>;
  confirm?: string;
  tone?: "default" | "danger" | "success";
};

export type RowLink = { label: string; href: string; when?: { field: string; in: string[] }; external?: boolean };

export type ModuleConfig = {
  key: string;
  /** Prisma delegate, e.g. "financeEntry". */
  model: string;
  title: string;
  singular: string;
  description: string;
  icon: string;
  /** branch: belongs to one campus. optionalBranch: may be for every campus. school: institution-wide. */
  scope: "branch" | "optionalBranch" | "school";
  /** Relation field whose record decides the campus of a new row. */
  branchFrom?: string;
  fields: Field[];
  /** Extra table columns (counts, computed paths). */
  columns?: Column[];
  /** Values always applied (and filtered on), e.g. { type: "EXPENSE" }. */
  fixed?: Record<string, string>;
  include?: Record<string, unknown>;
  orderBy: Record<string, unknown> | Record<string, unknown>[];
  search?: string[];
  filters?: string[];
  stats?: Stat[];
  actions?: RowAction[];
  links?: RowLink[];
  /** Teachers may use this module for their own classes (homework). */
  teachers?: boolean;
  /** Only the owner may create/edit/delete (school-wide settings). */
  ownerOnly?: boolean;
  /** Hide the delete button (records that should be kept, e.g. certificates). */
  noDelete?: boolean;
  noEdit?: boolean;
  emptyHint: string;
};
