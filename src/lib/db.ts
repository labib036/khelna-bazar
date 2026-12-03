import crypto from "node:crypto";
import type { InStatement, InValue, ResultSet, Row } from "@libsql/client/web";
import { getTursoClient, type TursoExecutor } from "@/lib/turso";

function createId(): string {
  return `c${Date.now().toString(36)}${crypto.randomBytes(8).toString("hex")}`;
}

interface TableMeta {
  columns: readonly string[];
  bools?: readonly string[];
  dates?: readonly string[];
  jsons?: readonly string[];
  defaultUpdatedAt?: boolean;
  defaultCreatedAt?: boolean;
}

const TABLE_META: Record<string, TableMeta> = {
  User: {
    columns: [
      "id",
      "email",
      "name",
      "passwordHash",
      "role",
      "emailVerified",
      "image",
      "phone",
      "birthday",
      "marketingConsent",
      "totpSecret",
      "loyaltyPoints",
      "tier",
      "blocked",
      "tokenVersion",
      "createdAt",
      "updatedAt",
      "deletedAt",
    ],
    bools: ["marketingConsent", "blocked"],
    dates: ["emailVerified", "birthday", "createdAt", "updatedAt", "deletedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Address: {
    columns: [
      "id",
      "userId",
      "label",
      "fullName",
      "phone",
      "line1",
      "line2",
      "city",
      "state",
      "postalCode",
      "country",
      "isDefaultShipping",
      "isDefaultBilling",
      "createdAt",
      "updatedAt",
    ],
    bools: ["isDefaultShipping", "isDefaultBilling"],
    dates: ["createdAt", "updatedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Category: {
    columns: [
      "id",
      "name",
      "nameBn",
      "slug",
      "parentId",
      "image",
      "banner",
      "description",
      "descriptionBn",
      "sortOrder",
      "isFeatured",
      "seoTitle",
      "seoDescription",
      "createdAt",
      "updatedAt",
      "deletedAt",
    ],
    bools: ["isFeatured"],
    dates: ["createdAt", "updatedAt", "deletedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Brand: {
    columns: ["id", "name", "slug", "logo", "description", "createdAt", "updatedAt"],
    dates: ["createdAt", "updatedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Product: {
    columns: [
      "id",
      "name",
      "slug",
      "brandId",
      "shortDesc",
      "descriptionHtml",
      "status",
      "basePrice",
      "comparePrice",
      "costPrice",
      "taxClass",
      "minAgeMonths",
      "maxAgeMonths",
      "material",
      "dimensions",
      "weightGrams",
      "batteryInfo",
      "chokingHazard",
      "chokingWarning",
      "certifications",
      "ratingAvg",
      "ratingCount",
      "soldCount",
      "isFeatured",
      "isDeal",
      "seoTitle",
      "seoDescription",
      "createdAt",
      "updatedAt",
      "deletedAt",
    ],
    bools: ["chokingHazard", "isFeatured", "isDeal"],
    dates: ["createdAt", "updatedAt", "deletedAt"],
    jsons: ["certifications"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  ProductVariant: {
    columns: [
      "id",
      "productId",
      "sku",
      "title",
      "optionValues",
      "price",
      "comparePrice",
      "stock",
      "lowStockThreshold",
      "barcode",
      "imageUrl",
      "createdAt",
      "updatedAt",
    ],
    dates: ["createdAt", "updatedAt"],
    jsons: ["optionValues"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  ProductImage: {
    columns: [
      "id",
      "productId",
      "url",
      "alt",
      "sortOrder",
      "isPrimary",
      "blurDataUrl",
      "createdAt",
      "updatedAt",
    ],
    bools: ["isPrimary"],
    dates: ["createdAt", "updatedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  ProductAttribute: {
    columns: ["id", "productId", "name", "value", "createdAt"],
    dates: ["createdAt"],
    defaultCreatedAt: true,
  },
  Order: {
    columns: [
      "id",
      "orderNumber",
      "userId",
      "customerName",
      "customerEmail",
      "customerPhone",
      "status",
      "codStatus",
      "deliveryFeeStatus",
      "paymentMethod",
      "inspectionAcknowledged",
      "inspectionAcknowledgedAt",
      "mfsSenderNumber",
      "mfsTrxId",
      "paymentStatus",
      "paymentVerifiedAt",
      "paymentVerifiedBy",
      "paymentRejectReason",
      "refundStatus",
      "refundAmount",
      "refundMethod",
      "refundReference",
      "refundDate",
      "codCollectedAmount",
      "codCollectionDate",
      "codDiscrepancyNote",
      "subtotal",
      "discount",
      "shippingFee",
      "giftWrapFee",
      "tax",
      "total",
      "currency",
      "shippingAddress",
      "deliveryZone",
      "shippingMethod",
      "trackingNumber",
      "carrier",
      "customerNotes",
      "adminNotes",
      "idempotencyKey",
      "placedAt",
      "updatedAt",
    ],
    bools: ["inspectionAcknowledged"],
    dates: [
      "inspectionAcknowledgedAt",
      "paymentVerifiedAt",
      "refundDate",
      "codCollectionDate",
      "placedAt",
      "updatedAt",
    ],
    jsons: ["shippingAddress"],
    defaultUpdatedAt: true,
  },
  OrderItem: {
    columns: [
      "id",
      "orderId",
      "productId",
      "variantId",
      "nameSnapshot",
      "skuSnapshot",
      "imageSnapshot",
      "unitPrice",
      "quantity",
      "giftWrap",
      "lineTotal",
    ],
    bools: ["giftWrap"],
  },
  OrderEvent: {
    columns: ["id", "orderId", "type", "message", "actorName", "createdAt"],
    dates: ["createdAt"],
    defaultCreatedAt: true,
  },
  Coupon: {
    columns: [
      "id",
      "code",
      "type",
      "value",
      "minSpend",
      "maxDiscount",
      "usageLimit",
      "usageCount",
      "perUserLimit",
      "startsAt",
      "endsAt",
      "active",
      "createdAt",
    ],
    bools: ["active"],
    dates: ["startsAt", "endsAt", "createdAt"],
    defaultCreatedAt: true,
  },
  FlashDeal: {
    columns: ["id", "productId", "discountPercent", "startsAt", "endsAt", "quantityCap", "sold", "active"],
    bools: ["active"],
    dates: ["startsAt", "endsAt"],
  },
  Review: {
    columns: [
      "id",
      "productId",
      "userId",
      "rating",
      "title",
      "body",
      "images",
      "status",
      "helpfulCount",
      "verifiedPurchase",
      "adminReply",
      "createdAt",
      "updatedAt",
    ],
    bools: ["verifiedPurchase"],
    dates: ["createdAt", "updatedAt"],
    jsons: ["images"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Question: {
    columns: ["id", "productId", "userId", "text", "answers", "isPublic", "createdAt"],
    bools: ["isPublic"],
    dates: ["createdAt"],
    jsons: ["answers"],
    defaultCreatedAt: true,
  },
  ReturnRequest: {
    columns: ["id", "orderId", "reason", "details", "items", "status", "refundAmount", "createdAt", "updatedAt"],
    dates: ["createdAt", "updatedAt"],
    jsons: ["items"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  LoyaltyTransaction: {
    columns: ["id", "userId", "points", "reason", "orderId", "createdAt"],
    dates: ["createdAt"],
    defaultCreatedAt: true,
  },
  StockMovement: {
    columns: ["id", "variantId", "delta", "reason", "actorName", "orderId", "createdAt"],
    dates: ["createdAt"],
    defaultCreatedAt: true,
  },
  Banner: {
    columns: [
      "id",
      "placement",
      "desktopImage",
      "mobileImage",
      "heading",
      "text",
      "ctaLabel",
      "ctaUrl",
      "sortOrder",
      "active",
      "startsAt",
      "endsAt",
      "createdAt",
    ],
    bools: ["active"],
    dates: ["startsAt", "endsAt", "createdAt"],
    defaultCreatedAt: true,
  },
  Announcement: {
    columns: ["id", "text", "url", "active", "startsAt", "endsAt", "createdAt"],
    bools: ["active"],
    dates: ["startsAt", "endsAt", "createdAt"],
    defaultCreatedAt: true,
  },
  Page: {
    columns: [
      "id",
      "slug",
      "title",
      "titleBn",
      "contentHtml",
      "contentHtmlBn",
      "published",
      "seoTitle",
      "seoDescription",
      "createdAt",
      "updatedAt",
    ],
    bools: ["published"],
    dates: ["createdAt", "updatedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
  Setting: {
    columns: ["id", "key", "value", "updatedAt"],
    dates: ["updatedAt"],
    jsons: ["value"],
    defaultUpdatedAt: true,
  },
  AuditLog: {
    columns: ["id", "actorId", "actorEmail", "action", "entityType", "entityId", "before", "after", "ip", "createdAt"],
    dates: ["createdAt"],
    jsons: ["before", "after"],
    defaultCreatedAt: true,
  },
  MediaAsset: {
    columns: ["id", "fileName", "mimeType", "base64", "size", "createdAt", "updatedAt"],
    dates: ["createdAt", "updatedAt"],
    defaultCreatedAt: true,
    defaultUpdatedAt: true,
  },
};

const TABLE_DEFAULTS: Record<string, Record<string, any>> = {
  User: {
    role: "CUSTOMER",
    marketingConsent: false,
    loyaltyPoints: 0,
    tier: "BRONZE",
    blocked: false,
    tokenVersion: 0,
  },
  Address: {
    label: "Home",
    country: "Bangladesh",
    isDefaultShipping: false,
    isDefaultBilling: false,
  },
  Category: {
    sortOrder: 0,
    isFeatured: false,
  },
  Product: {
    status: "DRAFT",
    taxClass: "STANDARD",
    minAgeMonths: 36,
    maxAgeMonths: 144,
    chokingHazard: false,
    certifications: [],
    ratingAvg: 0.0,
    ratingCount: 0,
    soldCount: 0,
    isFeatured: false,
    isDeal: false,
  },
  ProductVariant: {
    stock: 0,
    lowStockThreshold: 5,
  },
  ProductImage: {
    alt: "Khelna Bazar Toy Image",
    sortOrder: 0,
    isPrimary: false,
  },
  Order: {
    status: "PENDING_CONFIRMATION",
    codStatus: "UNCOLLECTED",
    paymentMethod: "CASH_ON_DELIVERY",
    inspectionAcknowledged: false,
    paymentStatus: "PENDING",
    refundStatus: "NONE",
    discount: 0,
    shippingFee: 0,
    giftWrapFee: 0,
    tax: 0,
    currency: "BDT",
    deliveryZone: "Inside Dhaka",
    shippingMethod: "Standard Delivery",
  },
  OrderItem: {
    giftWrap: false,
  },
  OrderEvent: {
    actorName: "System",
  },
  Coupon: {
    type: "PERCENTAGE",
    minSpend: 500,
    usageLimit: 1000,
    usageCount: 0,
    perUserLimit: 1,
    active: true,
  },
  Page: {
    published: true,
  },
  StockMovement: {
    actorName: "System",
  },
  Banner: {
    placement: "HERO",
    ctaLabel: "Shop Now",
    ctaUrl: "/c/all",
    sortOrder: 0,
    active: true,
  },
  Announcement: {
    active: true,
  },
};

function encodeColumnValue(table: string, col: string, val: any): InValue {
  if (val === undefined || val === null) return null;
  const meta = TABLE_META[table];
  if (meta?.bools?.includes(col)) {
    return val ? 1 : 0;
  }
  if (meta?.dates?.includes(col)) {
    return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
  }
  if (meta?.jsons?.includes(col)) {
    return typeof val === "string" ? val : JSON.stringify(val);
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  if (typeof val === "boolean") {
    return val ? 1 : 0;
  }
  return val as InValue;
}

function decodeRow(table: string, row: Row): Record<string, any> {
  const meta = TABLE_META[table];
  const out: Record<string, any> = {};
  for (const key of Object.keys(row)) {
    const val = (row as any)[key];
    if (meta?.bools?.includes(key)) {
      out[key] = val === null || val === undefined ? false : Boolean(val);
    } else if (meta?.dates?.includes(key)) {
      out[key] = val ? new Date(String(val)) : null;
    } else if (meta?.jsons?.includes(key)) {
      if (val === null || val === undefined) {
        out[key] = key === "certifications" || key === "images" ? [] : null;
      } else if (typeof val === "string") {
        try {
          out[key] = JSON.parse(val);
        } catch {
          out[key] = key === "certifications" || key === "images" ? [] : val;
        }
      } else {
        out[key] = val;
      }
    } else {
      out[key] = val;
    }
  }
  return out;
}

function escapeLike(str: string): string {
  return str.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

function buildWhereClause(
  table: string,
  where: Record<string, any> | undefined,
  alias?: string
): { sql: string; args: InValue[] } {
  if (!where || Object.keys(where).length === 0) {
    return { sql: "", args: [] };
  }

  const meta = TABLE_META[table];
  const colSet = new Set(meta?.columns || []);
  const prefix = alias ? `"${alias}".` : `"${table}".`;
  const parts: string[] = [];
  const args: InValue[] = [];

  for (const [key, value] of Object.entries(where)) {
    if (value === undefined) continue;

    if (key === "OR" && Array.isArray(value)) {
      const orParts: string[] = [];
      for (const sub of value) {
        const built = buildWhereClause(table, sub, alias);
        if (built.sql) {
          orParts.push(`(${built.sql})`);
          args.push(...built.args);
        }
      }
      if (orParts.length > 0) {
        parts.push(`(${orParts.join(" OR ")})`);
      }
      continue;
    }

    if (key === "AND" && Array.isArray(value)) {
      for (const sub of value) {
        const built = buildWhereClause(table, sub, alias);
        if (built.sql) {
          parts.push(`(${built.sql})`);
          args.push(...built.args);
        }
      }
      continue;
    }

    // Special relation filters on Product
    if (table === "Product" && key === "categories" && value?.some?.slug) {
      parts.push(
        `EXISTS (SELECT 1 FROM "ProductCategory" pc JOIN "Category" c ON c."id" = pc."categoryId" WHERE pc."productId" = ${prefix}"id" AND c."slug" = ?)`
      );
      args.push(value.some.slug);
      continue;
    }

    if (table === "Product" && key === "brand" && value?.slug) {
      parts.push(
        `EXISTS (SELECT 1 FROM "Brand" b WHERE b."id" = ${prefix}"brandId" AND b."slug" = ?)`
      );
      args.push(value.slug);
      continue;
    }

    if (!colSet.has(key)) {
      continue;
    }

    const colExpr = `${prefix}"${key}"`;

    if (value === null) {
      parts.push(`${colExpr} IS NULL`);
      continue;
    }

    if (typeof value === "object" && !(value instanceof Date) && !Array.isArray(value)) {
      if ("not" in value) {
        if (value.not === null) {
          parts.push(`${colExpr} IS NOT NULL`);
        } else {
          parts.push(`${colExpr} != ?`);
          args.push(encodeColumnValue(table, key, value.not));
        }
      }
      if ("in" in value && Array.isArray(value.in)) {
        if (value.in.length === 0) {
          parts.push("1 = 0");
        } else {
          const placeholders = value.in.map(() => "?").join(", ");
          parts.push(`${colExpr} IN (${placeholders})`);
          for (const item of value.in) {
            args.push(encodeColumnValue(table, key, item));
          }
        }
      }
      if ("gte" in value && value.gte !== undefined) {
        parts.push(`${colExpr} >= ?`);
        args.push(encodeColumnValue(table, key, value.gte));
      }
      if ("gt" in value && value.gt !== undefined) {
        parts.push(`${colExpr} > ?`);
        args.push(encodeColumnValue(table, key, value.gt));
      }
      if ("lte" in value && value.lte !== undefined) {
        parts.push(`${colExpr} <= ?`);
        args.push(encodeColumnValue(table, key, value.lte));
      }
      if ("lt" in value && value.lt !== undefined) {
        parts.push(`${colExpr} < ?`);
        args.push(encodeColumnValue(table, key, value.lt));
      }
      if ("contains" in value && value.contains !== undefined) {
        const needle = String(value.contains);
        if (value.mode === "insensitive") {
          parts.push(`LOWER(${colExpr}) LIKE ? ESCAPE '\\'`);
          args.push(`%${escapeLike(needle.toLowerCase())}%`);
        } else {
          parts.push(`INSTR(${colExpr}, ?) > 0`);
          args.push(needle);
        }
      }
      continue;
    }

    parts.push(`${colExpr} = ?`);
    args.push(encodeColumnValue(table, key, value));
  }

  return { sql: parts.join(" AND "), args };
}

function buildOrderByClause(table: string, orderBy: any): string {
  if (!orderBy) return "";
  const meta = TABLE_META[table];
  const colSet = new Set(meta?.columns || []);
  const items = Array.isArray(orderBy) ? orderBy : [orderBy];
  const parts: string[] = [];

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    for (const [col, dir] of Object.entries(item)) {
      if (!colSet.has(col)) continue;
      const direction = String(dir).toUpperCase() === "DESC" ? "DESC" : "ASC";
      parts.push(`"${table}"."${col}" ${direction}`);
    }
  }

  return parts.length > 0 ? `ORDER BY ${parts.join(", ")}` : "";
}

function buildSelectColumns(table: string, select?: Record<string, any>): string {
  const meta = TABLE_META[table];
  if (!select) {
    return `"${table}".*`;
  }
  const cols: string[] = [`"${table}"."id"`];
  for (const [key, val] of Object.entries(select)) {
    if (val === true && meta.columns.includes(key) && key !== "id") {
      cols.push(`"${table}"."${key}"`);
    }
  }
  if (table === "Product" && select.brand && !select.brandId) {
    cols.push(`"Product"."brandId"`);
  }
  return cols.join(", ");
}

function projectSelected(row: Record<string, any>, select?: Record<string, any>): Record<string, any> {
  if (!select) return row;
  const out: Record<string, any> = {};
  for (const [key, val] of Object.entries(select)) {
    if (val) {
      out[key] = row[key];
    }
  }
  return out;
}

function prepareInsertPayload(table: string, data: Record<string, any>): { cols: string[]; args: InValue[]; rowObj: Record<string, any> } {
  const meta = TABLE_META[table];
  const defaults = TABLE_DEFAULTS[table] || {};
  const now = new Date();

  const rowObj: Record<string, any> = {
    ...defaults,
  };

  if (!data.id && meta.columns.includes("id")) {
    rowObj.id = createId();
  }
  if (meta.defaultCreatedAt && meta.columns.includes("createdAt") && data.createdAt === undefined) {
    rowObj.createdAt = now;
  }
  if (meta.defaultUpdatedAt && meta.columns.includes("updatedAt") && data.updatedAt === undefined) {
    rowObj.updatedAt = now;
  }
  if (table === "Order" && data.placedAt === undefined) {
    rowObj.placedAt = now;
  }
  if (table === "Coupon" && data.startsAt === undefined) {
    rowObj.startsAt = now;
  }
  if ((table === "Banner" || table === "Announcement") && data.startsAt === undefined) {
    rowObj.startsAt = now;
  }
  if (table === "Wishlist" && !data.shareToken) {
    rowObj.shareToken = createId();
  }

  for (const col of meta.columns) {
    if (data[col] !== undefined) {
      rowObj[col] = data[col];
    }
  }

  const cols: string[] = [];
  const args: InValue[] = [];
  for (const col of meta.columns) {
    if (rowObj[col] !== undefined) {
      cols.push(col);
      args.push(encodeColumnValue(table, col, rowObj[col]));
    }
  }

  return { cols, args, rowObj };
}

function buildUpdateSet(table: string, data: Record<string, any>): { setSql: string; args: InValue[] } {
  const meta = TABLE_META[table];
  const sets: string[] = [];
  const args: InValue[] = [];

  const payload = { ...data };
  if (meta.defaultUpdatedAt && meta.columns.includes("updatedAt") && payload.updatedAt === undefined) {
    payload.updatedAt = new Date();
  }

  for (const col of meta.columns) {
    if (col === "id" || payload[col] === undefined) continue;
    const val = payload[col];
    if (val && typeof val === "object" && !(val instanceof Date) && !Array.isArray(val) && "increment" in val) {
      sets.push(`"${col}" = COALESCE("${col}", 0) + ?`);
      args.push(Number(val.increment));
    } else if (val && typeof val === "object" && !(val instanceof Date) && !Array.isArray(val) && "decrement" in val) {
      sets.push(`"${col}" = COALESCE("${col}", 0) - ?`);
      args.push(Number(val.decrement));
    } else {
      sets.push(`"${col}" = ?`);
      args.push(encodeColumnValue(table, col, val));
    }
  }

  return { setSql: sets.join(", "), args };
}

function createDbApi(executor?: TursoExecutor) {
  const isTx = Boolean(executor);

  async function exec(stmt: InStatement): Promise<ResultSet> {
    if (executor) {
      return executor.execute(stmt);
    }
    return getTursoClient().execute(stmt);
  }

  async function execBatchRead(stmts: InStatement[]): Promise<ResultSet[]> {
    if (stmts.length === 0) return [];
    if (executor) {
      return Promise.all(stmts.map((s) => executor.execute(s)));
    }
    return getTursoClient().batch(stmts, "read");
  }

  async function execBatchWrite(stmts: InStatement[]): Promise<ResultSet[]> {
    if (stmts.length === 0) return [];
    if (executor) {
      const results: ResultSet[] = [];
      for (const s of stmts) {
        results.push(await executor.execute(s));
      }
      return results;
    }
    return getTursoClient().batch(stmts, "write");
  }

  async function baseFindMany(table: string, args: any = {}): Promise<Record<string, any>[]> {
    const selectCols = buildSelectColumns(table, args.select);
    const where = buildWhereClause(table, args.where);
    const orderBy = buildOrderByClause(table, args.orderBy);
    const limitSql = args.take !== undefined ? `LIMIT ${Math.max(0, Number(args.take))}` : "";
    const offsetSql = args.skip !== undefined ? `OFFSET ${Math.max(0, Number(args.skip))}` : "";
    const whereSql = where.sql ? `WHERE ${where.sql}` : "";

    const sql = `SELECT ${selectCols} FROM "${table}" ${whereSql} ${orderBy} ${limitSql} ${offsetSql}`.trim();
    const res = await exec({ sql, args: where.args });
    return res.rows.map((r) => decodeRow(table, r));
  }

  async function baseFindFirst(table: string, args: any = {}): Promise<Record<string, any> | null> {
    const rows = await baseFindMany(table, { ...args, take: 1 });
    return rows[0] || null;
  }

  async function baseCount(table: string, args: any = {}): Promise<number> {
    const where = buildWhereClause(table, args.where);
    const whereSql = where.sql ? `WHERE ${where.sql}` : "";
    const res = await exec({ sql: `SELECT COUNT(*) AS cnt FROM "${table}" ${whereSql}`, args: where.args });
    return Number((res.rows[0] as any)?.cnt ?? 0);
  }

  async function baseCreate(table: string, data: Record<string, any>): Promise<Record<string, any>> {
    const { cols, args, rowObj } = prepareInsertPayload(table, data);
    const placeholders = cols.map(() => "?").join(", ");
    const colList = cols.map((c) => `"${c}"`).join(", ");
    await exec({
      sql: `INSERT INTO "${table}" (${colList}) VALUES (${placeholders})`,
      args,
    });
    return { ...(TABLE_DEFAULTS[table] || {}), ...rowObj };
  }

  async function baseUpdate(table: string, where: Record<string, any>, data: Record<string, any>): Promise<Record<string, any>> {
    const { setSql, args: setArgs } = buildUpdateSet(table, data);
    const w = buildWhereClause(table, where);
    if (!w.sql) {
      throw new Error(`Unsafe update without where clause on ${table}`);
    }
    if (setSql) {
      const res = await exec({
        sql: `UPDATE "${table}" SET ${setSql} WHERE ${w.sql} RETURNING *`,
        args: [...setArgs, ...w.args],
      });
      if (res.rows.length > 0) {
        return decodeRow(table, res.rows[0]);
      }
    }
    const existing = await baseFindFirst(table, { where });
    if (!existing) {
      throw new Error(`Record not found in ${table}`);
    }
    return existing;
  }

  async function baseUpdateMany(table: string, where: Record<string, any> | undefined, data: Record<string, any>): Promise<{ count: number }> {
    const { setSql, args: setArgs } = buildUpdateSet(table, data);
    if (!setSql) return { count: 0 };
    const w = buildWhereClause(table, where);
    const whereSql = w.sql ? `WHERE ${w.sql}` : "";
    const res = await exec({
      sql: `UPDATE "${table}" SET ${setSql} ${whereSql}`,
      args: [...setArgs, ...w.args],
    });
    return { count: res.rowsAffected ?? 0 };
  }

  async function baseDelete(table: string, where: Record<string, any>): Promise<Record<string, any>> {
    const w = buildWhereClause(table, where);
    if (!w.sql) throw new Error(`Unsafe delete without where on ${table}`);
    const existing = await baseFindFirst(table, { where });
    if (!existing) throw new Error(`Record not found in ${table}`);
    await exec({ sql: `DELETE FROM "${table}" WHERE ${w.sql}`, args: w.args });
    return existing;
  }

  async function baseDeleteMany(table: string, where?: Record<string, any>): Promise<{ count: number }> {
    const w = buildWhereClause(table, where);
    const whereSql = w.sql ? `WHERE ${w.sql}` : "";
    const res = await exec({ sql: `DELETE FROM "${table}" ${whereSql}`, args: w.args });
    return { count: res.rowsAffected ?? 0 };
  }

  function makePlaceholderList(ids: string[]): string {
    return ids.map(() => "?").join(", ");
  }

  async function hydrateProducts(rows: Record<string, any>[], args: any = {}): Promise<Record<string, any>[]> {
    if (rows.length === 0) return [];

    const include = args.include || {};
    const select = args.select || {};
    const needBrand = Boolean(include.brand || select.brand);
    const needCategories = Boolean(include.categories || select.categories);
    const needVariants = Boolean(include.variants || select.variants);
    const needImages = Boolean(include.images || select.images);
    const needAttributes = Boolean(include.attributes || select.attributes);

    const productIds = rows.map((r) => r.id as string);
    const pPlaceholders = makePlaceholderList(productIds);
    const brandIds = Array.from(new Set(rows.map((r) => r.brandId).filter(Boolean) as string[]));

    const stmts: InStatement[] = [];
    const keys: string[] = [];

    if (needBrand && brandIds.length > 0) {
      keys.push("brands");
      stmts.push({
        sql: `SELECT * FROM "Brand" WHERE "id" IN (${makePlaceholderList(brandIds)})`,
        args: brandIds,
      });
    }
    if (needCategories) {
      keys.push("categories");
      stmts.push({
        sql: `SELECT pc."productId" AS "__productId", c.* FROM "ProductCategory" pc JOIN "Category" c ON c."id" = pc."categoryId" WHERE pc."productId" IN (${pPlaceholders}) ORDER BY c."sortOrder" ASC`,
        args: productIds,
      });
    }
    if (needVariants) {
      keys.push("variants");
      stmts.push({
        sql: `SELECT * FROM "ProductVariant" WHERE "productId" IN (${pPlaceholders})`,
        args: productIds,
      });
    }
    if (needImages) {
      keys.push("images");
      stmts.push({
        sql: `SELECT * FROM "ProductImage" WHERE "productId" IN (${pPlaceholders}) ORDER BY "sortOrder" ASC`,
        args: productIds,
      });
    }
    if (needAttributes) {
      keys.push("attributes");
      stmts.push({
        sql: `SELECT * FROM "ProductAttribute" WHERE "productId" IN (${pPlaceholders})`,
        args: productIds,
      });
    }

    const results = await execBatchRead(stmts);
    const resMap = new Map<string, ResultSet>();
    keys.forEach((k, idx) => resMap.set(k, results[idx]));

    const brandMap = new Map<string, any>();
    if (resMap.has("brands")) {
      for (const r of resMap.get("brands")!.rows) {
        const b = decodeRow("Brand", r);
        brandMap.set(b.id, b);
      }
    }

    const catMap = new Map<string, any[]>();
    if (resMap.has("categories")) {
      for (const r of resMap.get("categories")!.rows) {
        const pId = String((r as any).__productId);
        const cat = decodeRow("Category", r);
        delete cat.__productId;
        const arr = catMap.get(pId) || [];
        arr.push(cat);
        catMap.set(pId, arr);
      }
    }

    const varMap = new Map<string, any[]>();
    if (resMap.has("variants")) {
      for (const r of resMap.get("variants")!.rows) {
        const v = decodeRow("ProductVariant", r);
        const arr = varMap.get(v.productId) || [];
        arr.push(v);
        varMap.set(v.productId, arr);
      }
    }

    const imgMap = new Map<string, any[]>();
    if (resMap.has("images")) {
      for (const r of resMap.get("images")!.rows) {
        const img = decodeRow("ProductImage", r);
        const arr = imgMap.get(img.productId) || [];
        arr.push(img);
        imgMap.set(img.productId, arr);
      }
    }

    const attrMap = new Map<string, any[]>();
    if (resMap.has("attributes")) {
      for (const r of resMap.get("attributes")!.rows) {
        const a = decodeRow("ProductAttribute", r);
        const arr = attrMap.get(a.productId) || [];
        arr.push(a);
        attrMap.set(a.productId, arr);
      }
    }

    const imgTake = typeof select.images === "object" ? select.images.take : typeof include.images === "object" ? include.images.take : undefined;
    const catTake = typeof select.categories === "object" ? select.categories.take : typeof include.categories === "object" ? include.categories.take : undefined;

    return rows.map((p) => {
      const hydrated: Record<string, any> = { ...p };
      if (needBrand) hydrated.brand = p.brandId ? brandMap.get(p.brandId) || null : null;
      if (needCategories) {
        const cats = catMap.get(p.id) || [];
        hydrated.categories = catTake ? cats.slice(0, catTake) : cats;
      }
      if (needVariants) hydrated.variants = varMap.get(p.id) || [];
      if (needImages) {
        const imgs = imgMap.get(p.id) || [];
        hydrated.images = imgTake ? imgs.slice(0, imgTake) : imgs;
      }
      if (needAttributes) hydrated.attributes = attrMap.get(p.id) || [];
      return args.select ? projectSelected(hydrated, args.select) : hydrated;
    });
  }

  async function hydrateOrders(rows: Record<string, any>[], args: any = {}): Promise<Record<string, any>[]> {
    if (rows.length === 0) return [];
    const include = args.include || {};
    const select = args.select || {};
    const needItems = Boolean(include.items || select.items);
    const needEvents = Boolean(include.events || select.events);

    if (!needItems && !needEvents) {
      return args.select ? rows.map((r) => projectSelected(r, args.select)) : rows;
    }

    const orderIds = rows.map((r) => r.id as string);
    const placeholders = makePlaceholderList(orderIds);
    const stmts: InStatement[] = [];
    const keys: string[] = [];

    if (needItems) {
      keys.push("items");
      stmts.push({
        sql: `SELECT * FROM "OrderItem" WHERE "orderId" IN (${placeholders})`,
        args: orderIds,
      });
    }
    if (needEvents) {
      keys.push("events");
      const dir =
        include.events?.orderBy?.createdAt && String(include.events.orderBy.createdAt).toUpperCase() === "DESC"
          ? "DESC"
          : "ASC";
      stmts.push({
        sql: `SELECT * FROM "OrderEvent" WHERE "orderId" IN (${placeholders}) ORDER BY "createdAt" ${dir}`,
        args: orderIds,
      });
    }

    const results = await execBatchRead(stmts);
    const resMap = new Map<string, ResultSet>();
    keys.forEach((k, idx) => resMap.set(k, results[idx]));

    const itemsMap = new Map<string, any[]>();
    if (resMap.has("items")) {
      for (const r of resMap.get("items")!.rows) {
        const it = decodeRow("OrderItem", r);
        const arr = itemsMap.get(it.orderId) || [];
        arr.push(it);
        itemsMap.set(it.orderId, arr);
      }
    }

    const eventsMap = new Map<string, any[]>();
    if (resMap.has("events")) {
      for (const r of resMap.get("events")!.rows) {
        const ev = decodeRow("OrderEvent", r);
        const arr = eventsMap.get(ev.orderId) || [];
        arr.push(ev);
        eventsMap.set(ev.orderId, arr);
      }
    }

    return rows.map((o) => {
      const hydrated: Record<string, any> = { ...o };
      if (needItems) hydrated.items = itemsMap.get(o.id) || [];
      if (needEvents) hydrated.events = eventsMap.get(o.id) || [];
      return args.select ? projectSelected(hydrated, args.select) : hydrated;
    });
  }

  const dbApi: any = {
    user: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("User", args);
        if (rows.length === 0) return [];
        const needOrderCount = Boolean(args.select?._count?.select?.orders || args.include?._count?.select?.orders);
        const needOrders = Boolean(args.select?.orders || args.include?.orders);

        if (!needOrderCount && !needOrders) {
          return args.select ? rows.map((r) => projectSelected(r, args.select)) : rows;
        }

        const userIds = rows.map((r) => r.id as string);
        const placeholders = makePlaceholderList(userIds);
        const ordRes = await exec({
          sql: `SELECT "id", "userId", "total", "status" FROM "Order" WHERE "userId" IN (${placeholders})`,
          args: userIds,
        });

        const ordMap = new Map<string, any[]>();
        for (const r of ordRes.rows) {
          const uId = String((r as any).userId);
          const arr = ordMap.get(uId) || [];
          arr.push({ id: (r as any).id, total: Number((r as any).total), status: String((r as any).status) });
          ordMap.set(uId, arr);
        }

        return rows.map((u) => {
          const userOrders = ordMap.get(u.id) || [];
          const out: Record<string, any> = { ...u };
          if (needOrderCount) out._count = { orders: userOrders.length };
          if (needOrders) out.orders = userOrders;
          return args.select ? projectSelected(out, args.select) : out;
        });
      },
      findFirst: async (args: any = {}) => {
        const res = await dbApi.user.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      findUnique: async (args: any = {}) => {
        const res = await dbApi.user.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      count: (args: any = {}) => baseCount("User", args),
      create: async (args: any) => {
        const { loyaltyHistory, ...fields } = args.data || {};
        const created = await baseCreate("User", fields);
        if (loyaltyHistory?.create) {
          const items = Array.isArray(loyaltyHistory.create) ? loyaltyHistory.create : [loyaltyHistory.create];
          for (const lt of items) {
            await baseCreate("LoyaltyTransaction", { ...lt, userId: created.id });
          }
        }
        return args.select ? projectSelected(created, args.select) : created;
      },
      update: async (args: any) => {
        const updated = await baseUpdate("User", args.where, args.data);
        return args.select ? projectSelected(updated, args.select) : updated;
      },
      upsert: async (args: any) => {
        const existing = await baseFindFirst("User", { where: args.where });
        if (existing) {
          const updated = await baseUpdate("User", args.where, args.update);
          return args.select ? projectSelected(updated, args.select) : updated;
        }
        return dbApi.user.create({ data: args.create, select: args.select });
      },
    },

    address: {
      findMany: (args: any = {}) => baseFindMany("Address", args),
      findFirst: (args: any = {}) => baseFindFirst("Address", args),
      findUnique: (args: any = {}) => baseFindFirst("Address", args),
      count: (args: any = {}) => baseCount("Address", args),
      create: (args: any) => baseCreate("Address", args.data),
      update: (args: any) => baseUpdate("Address", args.where, args.data),
      updateMany: (args: any) => baseUpdateMany("Address", args.where, args.data),
      delete: (args: any) => baseDelete("Address", args.where),
    },

    category: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("Category", args);
        if (rows.length === 0) return [];
        const include = args.include || {};
        const needChildren = Boolean(include.children);
        const needCount = Boolean(include._count?.select?.products);
        if (!needChildren && !needCount) {
          return args.select ? rows.map((r) => projectSelected(r, args.select)) : rows;
        }

        const catIds = rows.map((c) => c.id as string);
        const placeholders = makePlaceholderList(catIds);
        const stmts: InStatement[] = [];
        const keys: string[] = [];

        if (needChildren) {
          keys.push("children");
          stmts.push({
            sql: `SELECT * FROM "Category" WHERE "parentId" IN (${placeholders}) ORDER BY "sortOrder" ASC`,
            args: catIds,
          });
        }
        if (needCount) {
          keys.push("counts");
          stmts.push({
            sql: `SELECT "categoryId", COUNT(*) AS cnt FROM "ProductCategory" WHERE "categoryId" IN (${placeholders}) GROUP BY "categoryId"`,
            args: catIds,
          });
        }

        const results = await execBatchRead(stmts);
        const resMap = new Map<string, ResultSet>();
        keys.forEach((k, idx) => resMap.set(k, results[idx]));

        const childMap = new Map<string, any[]>();
        if (resMap.has("children")) {
          for (const r of resMap.get("children")!.rows) {
            const ch = decodeRow("Category", r);
            if (ch.parentId) {
              const arr = childMap.get(ch.parentId) || [];
              arr.push(ch);
              childMap.set(ch.parentId, arr);
            }
          }
        }

        const countMap = new Map<string, number>();
        if (resMap.has("counts")) {
          for (const r of resMap.get("counts")!.rows) {
            countMap.set(String((r as any).categoryId), Number((r as any).cnt ?? 0));
          }
        }

        return rows.map((c) => {
          const out: Record<string, any> = { ...c };
          if (needChildren) out.children = childMap.get(c.id) || [];
          if (needCount) out._count = { products: countMap.get(c.id) || 0 };
          return args.select ? projectSelected(out, args.select) : out;
        });
      },
      findFirst: async (args: any = {}) => {
        const res = await dbApi.category.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      findUnique: async (args: any = {}) => {
        const res = await dbApi.category.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      create: (args: any) => baseCreate("Category", args.data),
      update: (args: any) => baseUpdate("Category", args.where, args.data),
      delete: (args: any) => baseDelete("Category", args.where),
    },

    brand: {
      findFirst: (args: any = {}) => baseFindFirst("Brand", args),
      findUnique: (args: any = {}) => baseFindFirst("Brand", args),
      create: (args: any) => baseCreate("Brand", args.data),
    },

    product: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("Product", args);
        return hydrateProducts(rows, args);
      },
      findFirst: async (args: any = {}) => {
        const res = await dbApi.product.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      findUnique: async (args: any = {}) => {
        const res = await dbApi.product.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      count: (args: any = {}) => baseCount("Product", args),
      create: async (args: any) => {
        const { categories, variants, images, attributes, ...fields } = args.data || {};
        const created = await baseCreate("Product", fields);

        const extraStmts: InStatement[] = [];

        if (categories?.connect) {
          const connects = Array.isArray(categories.connect) ? categories.connect : [categories.connect];
          for (const c of connects) {
            if (c?.id) {
              extraStmts.push({
                sql: `INSERT OR IGNORE INTO "ProductCategory" ("productId", "categoryId") VALUES (?, ?)`,
                args: [created.id, c.id],
              });
            }
          }
        }

        if (variants?.create) {
          const vars = Array.isArray(variants.create) ? variants.create : [variants.create];
          for (const v of vars) {
            const p = prepareInsertPayload("ProductVariant", { ...v, productId: created.id });
            extraStmts.push({
              sql: `INSERT INTO "ProductVariant" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
              args: p.args,
            });
          }
        }

        if (images?.create) {
          const imgs = Array.isArray(images.create) ? images.create : [images.create];
          for (const img of imgs) {
            const p = prepareInsertPayload("ProductImage", { ...img, productId: created.id });
            extraStmts.push({
              sql: `INSERT INTO "ProductImage" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
              args: p.args,
            });
          }
        }

        if (attributes?.create) {
          const attrs = Array.isArray(attributes.create) ? attributes.create : [attributes.create];
          for (const attr of attrs) {
            const p = prepareInsertPayload("ProductAttribute", { ...attr, productId: created.id });
            extraStmts.push({
              sql: `INSERT INTO "ProductAttribute" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
              args: p.args,
            });
          }
        }

        if (extraStmts.length > 0) {
          await execBatchWrite(extraStmts);
        }

        return created;
      },
      update: async (args: any) => {
        const { categories, ...fields } = args.data || {};
        const updated = await baseUpdate("Product", args.where, fields);

        if (categories?.set) {
          const setIds = Array.isArray(categories.set) ? categories.set : [categories.set];
          const stmts: InStatement[] = [
            { sql: `DELETE FROM "ProductCategory" WHERE "productId" = ?`, args: [updated.id] },
            ...setIds
              .filter((c: any) => c?.id)
              .map((c: any) => ({
                sql: `INSERT OR IGNORE INTO "ProductCategory" ("productId", "categoryId") VALUES (?, ?)`,
                args: [updated.id, c.id],
              })),
          ];
          await execBatchWrite(stmts);
        }

        return updated;
      },
      delete: (args: any) => baseDelete("Product", args.where),
    },

    productVariant: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("ProductVariant", args);
        if (rows.length === 0) return [];
        const needProduct = Boolean(args.include?.product);
        if (!needProduct) {
          return args.select ? rows.map((r) => projectSelected(r, args.select)) : rows;
        }

        const productIds = Array.from(new Set(rows.map((r) => r.productId).filter(Boolean) as string[]));
        const placeholders = makePlaceholderList(productIds);
        const needProductImages = Boolean(args.include?.product?.select?.images || args.include?.product?.include?.images);

        const stmts: InStatement[] = [
          { sql: `SELECT * FROM "Product" WHERE "id" IN (${placeholders})`, args: productIds },
        ];
        if (needProductImages) {
          stmts.push({
            sql: `SELECT * FROM "ProductImage" WHERE "productId" IN (${placeholders}) ORDER BY "sortOrder" ASC`,
            args: productIds,
          });
        }

        const results = await execBatchRead(stmts);
        const prodMap = new Map<string, any>();
        for (const r of results[0].rows) {
          const p = decodeRow("Product", r);
          prodMap.set(p.id, p);
        }

        if (needProductImages && results[1]) {
          const imgMap = new Map<string, any[]>();
          for (const r of results[1].rows) {
            const img = decodeRow("ProductImage", r);
            const arr = imgMap.get(img.productId) || [];
            arr.push(img);
            imgMap.set(img.productId, arr);
          }
          for (const [pId, p] of prodMap.entries()) {
            p.images = imgMap.get(pId) || [];
          }
        }

        return rows.map((v) => ({
          ...v,
          product: prodMap.get(v.productId) || null,
        }));
      },
      findFirst: async (args: any = {}) => {
        const res = await dbApi.productVariant.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      findUnique: async (args: any = {}) => {
        const res = await dbApi.productVariant.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      create: (args: any) => baseCreate("ProductVariant", args.data),
      update: (args: any) => baseUpdate("ProductVariant", args.where, args.data),
      upsert: async (args: any) => {
        const existing = await baseFindFirst("ProductVariant", { where: args.where });
        if (existing) {
          return baseUpdate("ProductVariant", args.where, args.update);
        }
        return baseCreate("ProductVariant", args.create);
      },
    },

    productImage: {
      deleteMany: (args: any = {}) => baseDeleteMany("ProductImage", args.where),
      createMany: async (args: any) => {
        const items = args.data || [];
        if (items.length === 0) return { count: 0 };
        const stmts: InStatement[] = items.map((img: any) => {
          const p = prepareInsertPayload("ProductImage", img);
          return {
            sql: `INSERT INTO "ProductImage" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
            args: p.args,
          };
        });
        await execBatchWrite(stmts);
        return { count: items.length };
      },
    },

    order: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("Order", args);
        return hydrateOrders(rows, args);
      },
      findFirst: async (args: any = {}) => {
        const res = await dbApi.order.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      findUnique: async (args: any = {}) => {
        const res = await dbApi.order.findMany({ ...args, take: 1 });
        return res[0] || null;
      },
      count: (args: any = {}) => baseCount("Order", args),
      aggregate: async (args: any = {}) => {
        const w = buildWhereClause("Order", args.where);
        const whereSql = w.sql ? `WHERE ${w.sql}` : "";
        const res = await exec({
          sql: `SELECT SUM("total") AS totalSum FROM "Order" ${whereSql}`,
          args: w.args,
        });
        const val = (res.rows[0] as any)?.totalSum;
        return { _sum: { total: val === null || val === undefined ? null : Number(val) } };
      },
      create: async (args: any) => {
        const { items, events, ...fields } = args.data || {};
        const created = await baseCreate("Order", fields);

        const extraStmts: InStatement[] = [];
        if (items?.create) {
          const itemList = Array.isArray(items.create) ? items.create : [items.create];
          for (const it of itemList) {
            const p = prepareInsertPayload("OrderItem", { ...it, orderId: created.id });
            extraStmts.push({
              sql: `INSERT INTO "OrderItem" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
              args: p.args,
            });
          }
        }
        if (events?.create) {
          const evList = Array.isArray(events.create) ? events.create : [events.create];
          for (const ev of evList) {
            const p = prepareInsertPayload("OrderEvent", { ...ev, orderId: created.id });
            extraStmts.push({
              sql: `INSERT INTO "OrderEvent" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
              args: p.args,
            });
          }
        }

        if (extraStmts.length > 0) {
          await execBatchWrite(extraStmts);
        }

        return created;
      },
      update: (args: any) => baseUpdate("Order", args.where, args.data),
    },

    orderEvent: {
      create: (args: any) => baseCreate("OrderEvent", args.data),
    },

    orderItem: {
      createMany: async (args: any) => {
        const items = args.data || [];
        if (items.length === 0) return { count: 0 };
        const stmts: InStatement[] = items.map((it: any) => {
          const p = prepareInsertPayload("OrderItem", it);
          return {
            sql: `INSERT INTO "OrderItem" (${p.cols.map((c) => `"${c}"`).join(", ")}) VALUES (${p.cols.map(() => "?").join(", ")})`,
            args: p.args,
          };
        });
        await execBatchWrite(stmts);
        return { count: items.length };
      },
    },

    coupon: {
      findMany: (args: any = {}) => baseFindMany("Coupon", args),
      findUnique: (args: any = {}) => baseFindFirst("Coupon", args),
      create: (args: any) => baseCreate("Coupon", args.data),
      update: (args: any) => baseUpdate("Coupon", args.where, args.data),
      delete: (args: any) => baseDelete("Coupon", args.where),
    },

    setting: {
      findUnique: (args: any = {}) => baseFindFirst("Setting", args),
      create: (args: any) => baseCreate("Setting", args.data),
      upsert: async (args: any) => {
        const existing = await baseFindFirst("Setting", { where: args.where });
        if (existing) {
          return baseUpdate("Setting", args.where, args.update);
        }
        return baseCreate("Setting", args.create);
      },
    },

    banner: {
      findMany: (args: any = {}) => baseFindMany("Banner", args),
    },

    announcement: {
      findFirst: (args: any = {}) => baseFindFirst("Announcement", args),
    },

    page: {
      findFirst: (args: any = {}) => baseFindFirst("Page", args),
      findUnique: (args: any = {}) => baseFindFirst("Page", args),
      create: (args: any) => baseCreate("Page", args.data),
      update: (args: any) => baseUpdate("Page", args.where, args.data),
    },

    auditLog: {
      findMany: async (args: any = {}) => {
        const rows = await baseFindMany("AuditLog", args);
        if (rows.length === 0) return [];
        if (!args.include?.actor) return rows;

        const actorIds = Array.from(new Set(rows.map((r) => r.actorId).filter(Boolean) as string[]));
        const actorMap = new Map<string, any>();
        if (actorIds.length > 0) {
          const res = await exec({
            sql: `SELECT "id", "name", "email", "role" FROM "User" WHERE "id" IN (${makePlaceholderList(actorIds)})`,
            args: actorIds,
          });
          for (const r of res.rows) {
            actorMap.set(String((r as any).id), {
              name: (r as any).name,
              email: (r as any).email,
              role: (r as any).role,
            });
          }
        }
        return rows.map((log) => ({
          ...log,
          actor: log.actorId ? actorMap.get(log.actorId) || null : null,
        }));
      },
      create: (args: any) => baseCreate("AuditLog", args.data),
    },

    mediaAsset: {
      findUnique: (args: any = {}) => baseFindFirst("MediaAsset", args),
      upsert: async (args: any) => {
        const existing = await baseFindFirst("MediaAsset", { where: args.where });
        if (existing) {
          return baseUpdate("MediaAsset", args.where, args.update);
        }
        return baseCreate("MediaAsset", args.create);
      },
    },

    stockMovement: {
      create: (args: any) => baseCreate("StockMovement", args.data),
    },

    loyaltyTransaction: {
      create: (args: any) => baseCreate("LoyaltyTransaction", args.data),
    },

    $transaction: async (arg: any) => {
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      if (typeof arg === "function") {
        if (isTx) {
          return arg(dbApi);
        }
        const tx = await getTursoClient().transaction("write");
        try {
          const result = await arg(createDbApi(tx));
          await tx.commit();
          return result;
        } catch (err) {
          try {
            await tx.rollback();
          } catch {
            // Ignore rollback error if connection closed
          }
          throw err;
        }
      }
      throw new Error("Unsupported $transaction argument");
    },

    $disconnect: async () => {},
  };

  return dbApi as DbClient;
}

export interface DbModelDelegate {
  findMany: (args?: any) => Promise<any[]>;
  findFirst: (args?: any) => Promise<any>;
  findUnique: (args?: any) => Promise<any>;
  count: (args?: any) => Promise<number>;
  aggregate: (args?: any) => Promise<{ _sum: { total: number | null; [key: string]: number | null } }>;
  create: (args: any) => Promise<any>;
  createMany: (args: any) => Promise<{ count: number }>;
  update: (args: any) => Promise<any>;
  updateMany: (args: any) => Promise<{ count: number }>;
  upsert: (args: any) => Promise<any>;
  delete: (args: any) => Promise<any>;
  deleteMany: (args?: any) => Promise<{ count: number }>;
}

export interface DbClient {
  user: DbModelDelegate;
  address: DbModelDelegate;
  category: DbModelDelegate;
  brand: DbModelDelegate;
  product: DbModelDelegate;
  productVariant: DbModelDelegate;
  productImage: DbModelDelegate;
  order: DbModelDelegate;
  orderEvent: DbModelDelegate;
  orderItem: DbModelDelegate;
  coupon: DbModelDelegate;
  setting: DbModelDelegate;
  banner: DbModelDelegate;
  announcement: DbModelDelegate;
  page: DbModelDelegate;
  auditLog: DbModelDelegate;
  mediaAsset: DbModelDelegate;
  stockMovement: DbModelDelegate;
  loyaltyTransaction: DbModelDelegate;
  $transaction: {
    <T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
    <T extends readonly Promise<any>[]>(queries: [...T]): Promise<{ [K in keyof T]: Awaited<T[K]> }>;
  };
  $disconnect: () => Promise<void>;
}

export type DbTransaction = DbClient;

declare global {
  var __khelnaDb: DbClient | undefined;
}

export const db: DbClient = globalThis.__khelnaDb || createDbApi();

if (process.env.NODE_ENV !== "production") {
  globalThis.__khelnaDb = db;
}
