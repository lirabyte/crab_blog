import { z } from "zod";

export const CONTENT_LIMITS = {
  TITLE_MIN: 4,
  TITLE_MAX: 160,
  SUMMARY_MIN: 10,
  SUMMARY_MAX: 360,
  SLUG_MIN: 3,
  SLUG_MAX: 120,
  TAG_MIN: 2,
  TAG_MAX: 40,
  TAGS_MIN: 1,
  TAGS_MAX: 12,
  RELATED_MAX: 20,
  QUERY_MAX: 120,
  LIMIT_MIN: 1,
  LIMIT_MAX: 100,
  RAW_SLUG_INPUT_MAX: 200,
  MARKDOWN_MAX_CHARS: 500_000,
  WPM_MIN: 50,
  WPM_MAX: 1000,
  XML_MAX_CHARS: 100_000,
} as const;

export const TEMPLATES = [
  "deep-dive",
  "post-mortem",
  "writeup",
  "rfc-adr",
] as const;
export const LOCALES = ["pt-br", "en"] as const;

export const TemplateSchema = z.enum(TEMPLATES);
export const LocaleSchema = z.enum(LOCALES);

export const SlugSchema = z
  .string()
  .trim()
  .min(CONTENT_LIMITS.SLUG_MIN)
  .max(CONTENT_LIMITS.SLUG_MAX)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug deve estar em kebab-case ASCII");

export const TagSchema = z
  .string()
  .trim()
  .min(CONTENT_LIMITS.TAG_MIN)
  .max(CONTENT_LIMITS.TAG_MAX)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Tag deve estar em kebab-case ASCII");

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1970 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve seguir o formato YYYY-MM-DD")
  .refine(isValidCalendarDate, "Data inválida no calendário");

const BaseFrontmatterSchema = z.object({
  title: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.TITLE_MIN)
    .max(CONTENT_LIMITS.TITLE_MAX),
  summary: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.SUMMARY_MIN)
    .max(CONTENT_LIMITS.SUMMARY_MAX),
  publishedAt: IsoDateSchema,
  updatedAt: IsoDateSchema.optional(),
  tags: z
    .array(TagSchema)
    .min(CONTENT_LIMITS.TAGS_MIN)
    .max(CONTENT_LIMITS.TAGS_MAX),
  draft: z.boolean().default(false),
  locale: LocaleSchema.default("pt-br"),
  translationKey: SlugSchema.optional(),
  related: z.array(SlugSchema).max(CONTENT_LIMITS.RELATED_MAX).default([]),
});

export const ContentFrontmatterSchema = BaseFrontmatterSchema.superRefine(
  (data, ctx) => {
    if (data.updatedAt && data.updatedAt < data.publishedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["updatedAt"],
        message: "updatedAt não pode ser anterior a publishedAt",
      });
    }
  },
);

export const CatalogFilterSchema = z.object({
  tag: TagSchema.optional(),
  query: z.string().trim().max(CONTENT_LIMITS.QUERY_MAX).optional(),
  limit: z
    .number()
    .int()
    .min(CONTENT_LIMITS.LIMIT_MIN)
    .max(CONTENT_LIMITS.LIMIT_MAX)
    .optional(),
});

export const ScaffoldInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.TITLE_MIN)
    .max(CONTENT_LIMITS.TITLE_MAX),
  template: TemplateSchema.default("deep-dive"),
  tags: z
    .array(TagSchema)
    .min(CONTENT_LIMITS.TAGS_MIN)
    .max(CONTENT_LIMITS.TAGS_MAX)
    .default(["aprendizado"]),
  publishedAt: IsoDateSchema.optional(),
});
