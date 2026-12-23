import { Prisma, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getTeacherProfile } from "@/lib/portal";
import { ADMIN_ROLES, type Scope } from "@/lib/scope";
import { toDateInputValue } from "@/lib/utils";
import type { Field, ModuleConfig, RelationSource } from "./types";

/* -------------------------------------------------------------------------- */
/* Prisma access                                                              */
/* -------------------------------------------------------------------------- */

export type Row = Record<string, unknown> & { id: string };

type Delegate = {
  findMany(args: object): Promise<Row[]>;
  findFirst(args: object): Promise<Row | null>;
  count(args: object): Promise<number>;
  aggregate(args: object): Promise<{ _sum: Record<string, number | null> }>;
  create(args: object): Promise<Row>;
  update(args: object): Promise<Row>;
  delete(args: object): Promise<Row>;
};

type Db = Prisma.TransactionClient | typeof prisma;

export function delegate(model: string, db: Db = prisma): Delegate {
  const d = (db as unknown as Record<string, Delegate | undefined>)[model];
  if (!d) throw new Error(`Unknown model ${model}`);
  return d;
}

const RELATION_MODEL: Record<RelationSource, string> = {
  student: "student",
  staff: "staff",
  class: "class",
  subject: "subject",
  book: "book",
  vehicle: "vehicle",
  route: "transportRoute",
};

/** Raised for problems the user can fix; becomes a 400/409 response. */
export class RecordError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/* -------------------------------------------------------------------------- */
/* Dates and tokens                                                           */
/* -------------------------------------------------------------------------- */

/** Calendar date stored in @db.Date columns (UTC midnight of the local day). */
export const today = () => new Date(toDateInputValue());
const monthStart = () => {
  const d = new Date();
  return new Date(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
};

/** Replace "$today" / "$monthStart" / "$now" anywhere in a where/set object. */
export function resolveTokens<T>(value: T): T {
  if (value === "$today") return today() as T;
  if (value === "$monthStart") return monthStart() as T;
  if (value === "$now") return new Date() as T;
  if (Array.isArray(value)) return value.map(resolveTokens) as T;
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveTokens(v)])) as T;
  }
  return value;
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

function baseSchema(f: Field): z.ZodType {
  switch (f.type) {
    case "textarea":
      return z.string().trim().max(2000);
    case "email":
      return z.string().trim().toLowerCase().email(`${f.label}: enter a valid email`);
    case "url":
      return z.string().trim().url(`${f.label}: enter a full link starting with https://`);
    case "number":
    case "money":
      return z.coerce
        .number({ message: `${f.label} must be a number` })
        .int(`${f.label} must be a whole number`)
        .min(f.min ?? 0, `${f.label} must be at least ${f.min ?? 0}`)
        .max(1_000_000_000);
    case "date":
      return z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, `${f.label}: pick a date`)
        .transform((v) => new Date(v));
    case "datetime":
      return z.coerce.date({ message: `${f.label}: pick a date and time` });
    case "time":
      return z.string().regex(/^\d{2}:\d{2}$/, `${f.label}: use HH:MM`);
    case "boolean":
      return z.boolean();
    case "select":
      return z.enum((f.options ?? []).map((o) => o.value) as [string, ...string[]], { message: `Choose a ${f.label.toLowerCase()}` });
    case "relation":
    case "campus":
      return z.string().min(1);
    default:
      return z.string().trim().max(300);
  }
}

function fieldSchema(f: Field, mode: "create" | "update") {
  const schema = baseSchema(f);
  if (f.required) {
    // Check presence before coercion, so a blank number is "required", not "0".
    const req = z.preprocess((v, ctx) => {
      if (emptyToNull(v) !== null) return v;
      ctx.addIssue({ code: "custom", message: `${f.label} is required` });
      return z.NEVER;
    }, schema);
    return mode === "update" ? req.optional() : req;
  }
  return z.preprocess(emptyToNull, schema.nullable()).optional();
}

export function writableFields(config: ModuleConfig, mode: "create" | "update") {
  return config.fields.filter((f) => !f.readOnly && !(mode === "update" && f.createOnly));
}

export function parseInput(config: ModuleConfig, body: unknown, mode: "create" | "update") {
  const shape = Object.fromEntries(writableFields(config, mode).map((f) => [f.name, fieldSchema(f, mode)]));
  const parsed = z.object(shape).safeParse(body ?? {});
  if (!parsed.success) {
    throw new RecordError(parsed.error.issues[0]?.message ?? "Please check the form");
  }
  // Drop keys the client did not send (undefined) so updates stay partial.
  return Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== undefined)) as Record<string, unknown>;
}

/* -------------------------------------------------------------------------- */
/* Scope                                                                      */
/* -------------------------------------------------------------------------- */

export function canUse(config: ModuleConfig, scope: Scope) {
  if (ADMIN_ROLES.includes(scope.role)) return true;
  return !!config.teachers && scope.role === UserRole.TEACHER;
}

export function canWrite(config: ModuleConfig, scope: Scope) {
  if (config.ownerOnly) return scope.isOwner;
  return canUse(config, scope);
}

/** Rows this user may see in the module. */
export async function scopeFilter(config: ModuleConfig, scope: Scope): Promise<Record<string, unknown>> {
  const where: Record<string, unknown>[] = [{ schoolId: scope.schoolId }];
  if (config.scope === "branch" && scope.branchId) where.push({ branchId: scope.branchId });
  if (config.scope === "optionalBranch" && scope.branchId) {
    where.push({ OR: [{ branchId: null }, { branchId: scope.branchId }] });
  }
  if (config.fixed) where.push(config.fixed);
  if (scope.role === UserRole.TEACHER) {
    const teacher = await getTeacherProfile(scope.userId);
    where.push({ classId: { in: teacher?.classIds ?? [] } });
  }
  return { AND: where };
}

/**
 * Verify every relation id points at a record of this school in scope, and
 * work out which campus a new record belongs to.
 */
async function checkRelations(config: ModuleConfig, scope: Scope, data: Record<string, unknown>, existing?: Row) {
  let branchId = (existing?.branchId as string | null | undefined) ?? null;

  for (const f of config.fields) {
    if (f.type !== "relation" || !f.source) continue;
    const id = data[f.name];
    if (typeof id !== "string") continue;
    const related = await delegate(RELATION_MODEL[f.source]).findFirst({
      where: { id, schoolId: scope.schoolId, ...(scope.branchId ? { branchId: scope.branchId } : {}) },
      select: { id: true, branchId: true },
    });
    if (!related) throw new RecordError(`${f.label} not found at this campus`, 404);
    const relatedBranch = related.branchId as string;
    if (!branchId && (f.name === config.branchFrom || !config.branchFrom)) branchId = relatedBranch;
    if (branchId && relatedBranch !== branchId) {
      throw new RecordError(`${f.label} belongs to a different campus.`);
    }
  }
  return branchId;
}

/** Campus for a new record. */
async function resolveBranch(config: ModuleConfig, scope: Scope, data: Record<string, unknown>) {
  if (config.scope === "school") return undefined;

  if (config.scope === "optionalBranch") {
    // Branch admins always post to their own campus; the owner may pick one or none.
    if (scope.branchId && !scope.isOwner) return scope.branchId;
    const picked = (data.branchId as string | null | undefined) ?? scope.branchId;
    if (!picked) return null;
    const ok = await prisma.branch.findFirst({ where: { id: picked, schoolId: scope.schoolId }, select: { id: true } });
    if (!ok) throw new RecordError("Unknown campus");
    return picked;
  }

  const fromRelation = await checkRelations(config, scope, data);
  const branchId = fromRelation ?? scope.branchId;
  if (!branchId) {
    throw new RecordError("Choose a campus from the top bar first. This record belongs to one campus.");
  }
  return branchId;
}

/* -------------------------------------------------------------------------- */
/* Module rules                                                               */
/* -------------------------------------------------------------------------- */

type Ctx = { scope: Scope; config: ModuleConfig; db: Prisma.TransactionClient; existing?: Row };

type Hooks = {
  beforeCreate?(data: Record<string, unknown>, ctx: Ctx): Promise<void>;
  beforeUpdate?(data: Record<string, unknown>, ctx: Ctx & { existing: Row }): Promise<void>;
  beforeDelete?(ctx: Ctx & { existing: Row }): Promise<void>;
  afterWrite?(row: Row, ctx: Ctx): Promise<void>;
  onAction?(action: string, data: Record<string, unknown>, ctx: Ctx & { existing: Row }): Promise<void>;
};

const FINE_PER_DAY = 10;
const DAY = 86_400_000;

function exactlyOne(data: Record<string, unknown>) {
  if (!!data.studentId === !!data.staffId) {
    throw new RecordError("Choose either a student or a staff member (not both).");
  }
}

/** Weekdays (Mon–Sat are school days in Pakistan; Sunday off) between two dates. */
function schoolDays(from: Date, to: Date) {
  const days: Date[] = [];
  for (let t = from.getTime(); t <= to.getTime() && days.length < 62; t += DAY) {
    const d = new Date(t);
    if (d.getUTCDay() !== 0) days.push(d);
  }
  return days;
}

const HOOKS: Record<string, Hooks> = {
  homework: {
    async beforeCreate(data, { scope }) {
      if (scope.role !== UserRole.TEACHER) return;
      const teacher = await getTeacherProfile(scope.userId);
      if (!teacher || !teacher.classIds.includes(data.classId as string)) {
        throw new RecordError("You can only post homework for classes you teach.", 403);
      }
      data.teacherId = teacher.id;
    },
  },

  sessions: {
    async afterWrite(row, { db, scope }) {
      if (row.isCurrent) {
        await db.academicSession.updateMany({
          where: { schoolId: scope.schoolId, id: { not: row.id } },
          data: { isCurrent: false },
        });
      }
    },
  },

  certificates: {
    async beforeCreate(data, { db }) {
      const branch = await db.branch.update({
        where: { id: data.branchId as string },
        data: { certificateSeq: { increment: 1 } },
        select: { code: true, certificateSeq: true },
      });
      const prefix = { LEAVING: "SLC", CHARACTER: "CC", BONAFIDE: "BC" }[data.type as string] ?? "CRT";
      data.serialNumber = `${branch.code}-${prefix}-${String(branch.certificateSeq).padStart(4, "0")}`;
    },
  },

  books: {
    async beforeCreate(data) {
      data.available = data.copies ?? 1;
    },
    async beforeUpdate(data, { existing }) {
      if (typeof data.copies !== "number") return;
      const out = (existing.copies as number) - (existing.available as number);
      if (data.copies < out) throw new RecordError(`${out} copies are out on loan; copies can't go below that.`);
      data.available = data.copies - out;
    },
  },

  "book-issues": {
    async beforeCreate(data, { db }) {
      exactlyOne(data);
      const { count } = await db.book.updateMany({
        where: { id: data.bookId as string, available: { gt: 0 } },
        data: { available: { decrement: 1 } },
      });
      if (count === 0) throw new RecordError("No copies of this book are on the shelf.", 409);
    },
    async beforeDelete({ existing, db }) {
      if (existing.status === "ISSUED") {
        await db.book.update({ where: { id: existing.bookId as string }, data: { available: { increment: 1 } } });
      }
    },
    async onAction(action, data, { existing, db }) {
      if (action === "return") {
        const late = Math.floor((today().getTime() - new Date(existing.dueDate as string).getTime()) / DAY);
        data.fine = Math.max(0, late) * FINE_PER_DAY;
        await db.book.update({ where: { id: existing.bookId as string }, data: { available: { increment: 1 } } });
      }
      if (action === "lost") {
        await db.book.update({ where: { id: existing.bookId as string }, data: { copies: { decrement: 1 } } });
      }
    },
  },

  leaves: {
    async beforeCreate(data, { scope }) {
      exactlyOne(data);
      if ((data.fromDate as Date) > (data.toDate as Date)) throw new RecordError("The leave ends before it starts.");
      data.requestedById = scope.userId;
    },
    async onAction(action, data, { existing, db, scope }) {
      data.reviewedById = scope.userId;
      data.reviewedAt = new Date();
      if (action !== "approve") return;

      const days = schoolDays(new Date(existing.fromDate as string), new Date(existing.toDate as string));
      const base = { schoolId: existing.schoolId as string, branchId: existing.branchId as string };
      for (const date of days) {
        if (existing.studentId) {
          await db.attendance.upsert({
            where: { studentId_date: { studentId: existing.studentId as string, date } },
            create: { studentId: existing.studentId as string, date, status: "LEAVE", markedBy: scope.userId, ...base },
            update: { status: "LEAVE", markedBy: scope.userId },
          });
        } else if (existing.staffId) {
          await db.staffAttendance.upsert({
            where: { staffId_date: { staffId: existing.staffId as string, date } },
            create: { staffId: existing.staffId as string, date, status: "LEAVE", ...base },
            update: { status: "LEAVE" },
          });
        }
      }
    },
  },

  staff: {
    async beforeDelete({ existing, db }) {
      const teacher = await db.teacher.findFirst({ where: { staffId: existing.id }, select: { id: true } });
      if (teacher) throw new RecordError("This person is a teacher. Remove them from Teachers instead, or mark them as Left.", 409);
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Operations                                                                 */
/* -------------------------------------------------------------------------- */

const PAGE_SIZE = 25;

function pathWhere(path: string, condition: unknown): Record<string, unknown> {
  const [head, ...rest] = path.split(".");
  return { [head]: rest.length ? pathWhere(rest.join("."), condition) : condition };
}

export async function listRecords(config: ModuleConfig, scope: Scope, params: URLSearchParams) {
  const base = await scopeFilter(config, scope);
  const where: Record<string, unknown>[] = [base];

  const q = params.get("q")?.trim();
  if (q && config.search?.length) {
    where.push({ OR: config.search.map((p) => pathWhere(p, { contains: q, mode: "insensitive" })) });
  }
  for (const name of config.filters ?? []) {
    const value = params.get(`f.${name}`);
    if (value) where.push({ [name]: value });
  }

  const page = Math.max(1, Number(params.get("page")) || 1);
  const d = delegate(config.model);
  const filter = { AND: where };

  const [rows, total, stats, filterOptions] = await Promise.all([
    d.findMany({
      where: filter,
      include: config.include,
      orderBy: config.orderBy,
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    d.count({ where: filter }),
    Promise.all(
      (config.stats ?? []).map(async (s) => {
        const statWhere = { AND: [base, resolveTokens(s.where ?? {})] };
        if (s.agg === "count") return d.count({ where: statWhere });
        const agg = await d.aggregate({ where: statWhere, _sum: { [s.field!]: true } });
        return agg._sum[s.field!] ?? 0;
      })
    ),
    // Distinct values for free-text filters (category, department…).
    Promise.all(
      (config.filters ?? []).map(async (name) => {
        const field = config.fields.find((f) => f.name === name);
        if (!field || field.type !== "text") return [name, null] as const;
        const values = await d.findMany({ where: base, distinct: [name], select: { [name]: true }, take: 60 } as object);
        const list = values
          .map((v) => v[name])
          .filter((v): v is string => typeof v === "string" && v.length > 0)
          .sort();
        return [name, list] as const;
      })
    ),
  ]);

  return {
    rows,
    total,
    page,
    pageSize: PAGE_SIZE,
    stats,
    filterOptions: Object.fromEntries(filterOptions.filter(([, v]) => v)),
  };
}

function prismaError(e: unknown, config: ModuleConfig): never {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") throw new RecordError(`A ${config.singular} with these details already exists.`, 409);
    if (e.code === "P2003") throw new RecordError(`This ${config.singular} is still in use, so it can't be deleted.`, 409);
    if (e.code === "P2025") throw new RecordError("Record not found", 404);
  }
  throw e;
}

async function findInScope(config: ModuleConfig, scope: Scope, id: string, db: Db = prisma) {
  const existing = await delegate(config.model, db).findFirst({ where: { AND: [{ id }, await scopeFilter(config, scope)] } });
  if (!existing) throw new RecordError("Record not found", 404);
  return existing;
}

export async function createRecord(config: ModuleConfig, scope: Scope, body: unknown) {
  const data = parseInput(config, body, "create");
  const branchId = await resolveBranch(config, scope, data);
  if (config.scope === "optionalBranch") delete data.branchId;

  try {
    return await prisma.$transaction(async (db) => {
      const ctx: Ctx = { scope, config, db };
      const record: Record<string, unknown> = {
        ...data,
        ...(config.fixed ?? {}),
        schoolId: scope.schoolId,
        ...(branchId !== undefined ? { branchId } : {}),
      };
      await HOOKS[config.key]?.beforeCreate?.(record, ctx);
      const row = await delegate(config.model, db).create({ data: record, include: config.include });
      await HOOKS[config.key]?.afterWrite?.(row, ctx);
      return row;
    });
  } catch (e) {
    if (e instanceof RecordError) throw e;
    prismaError(e, config);
  }
}

export async function updateRecord(config: ModuleConfig, scope: Scope, id: string, body: unknown) {
  if (config.noEdit) throw new RecordError("These records can't be edited.", 405);
  const data = parseInput(config, body, "update");
  const existing = await findInScope(config, scope, id);

  if (config.scope === "optionalBranch") {
    if (scope.isOwner && "branchId" in data) {
      const picked = data.branchId as string | null;
      if (picked) {
        const ok = await prisma.branch.findFirst({ where: { id: picked, schoolId: scope.schoolId }, select: { id: true } });
        if (!ok) throw new RecordError("Unknown campus");
      }
    } else {
      delete data.branchId;
      if (!scope.isOwner && existing.branchId === null) {
        throw new RecordError("Only the owner can change school-wide entries.", 403);
      }
    }
  } else {
    await checkRelations(config, scope, data, existing);
  }

  try {
    return await prisma.$transaction(async (db) => {
      const ctx = { scope, config, db, existing };
      await HOOKS[config.key]?.beforeUpdate?.(data, ctx);
      const row = await delegate(config.model, db).update({ where: { id }, data, include: config.include });
      await HOOKS[config.key]?.afterWrite?.(row, ctx);
      return row;
    });
  } catch (e) {
    if (e instanceof RecordError) throw e;
    prismaError(e, config);
  }
}

export async function deleteRecord(config: ModuleConfig, scope: Scope, id: string) {
  if (config.noDelete) throw new RecordError("These records can't be deleted.", 405);
  const existing = await findInScope(config, scope, id);
  if (config.scope === "optionalBranch" && !scope.isOwner && existing.branchId === null) {
    throw new RecordError("Only the owner can remove school-wide entries.", 403);
  }
  try {
    await prisma.$transaction(async (db) => {
      await HOOKS[config.key]?.beforeDelete?.({ scope, config, db, existing });
      await delegate(config.model, db).delete({ where: { id } });
    });
    return existing;
  } catch (e) {
    if (e instanceof RecordError) throw e;
    prismaError(e, config);
  }
}

export async function runAction(config: ModuleConfig, scope: Scope, id: string, key: string) {
  const action = config.actions?.find((a) => a.key === key);
  if (!action) throw new RecordError("Unknown action", 404);

  try {
    return await prisma.$transaction(async (db) => {
      // Re-read inside the transaction so two clicks can't both apply.
      const existing = await findInScope(config, scope, id, db);
      if (action.when) {
        const current = existing[action.when.field];
        const value = current === null || current === undefined ? "null" : String(current);
        if (!action.when.in.includes(value)) throw new RecordError("This record has already been updated. Refresh the page.", 409);
      }
      const data = resolveTokens({ ...action.set }) as Record<string, unknown>;
      await HOOKS[config.key]?.onAction?.(key, data, { scope, config, db, existing });
      return delegate(config.model, db).update({ where: { id }, data, include: config.include });
    });
  } catch (e) {
    if (e instanceof RecordError) throw e;
    prismaError(e, config);
  }
}
