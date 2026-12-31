import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  ContentFrontmatterSchema,
  ScaffoldInputSchema,
  SlugSchema,
} from "@/shared/schemas/content.schema";
import type {
  ContentValidationIssue,
  ContentValidationReport,
} from "@/shared/types/content.types";
import {
  extractInternalSlugs,
  extractLocalImagePaths,
} from "@/shared/utils/markdown.utils";
import { toSlug } from "@/shared/utils/slug.utils";

const DirPathSchema = z.string().trim().min(1).max(500);

export interface ScaffoldPathOptions {
  templatesDir?: unknown;
  contentRootDir?: unknown;
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface PostDateSnapshot {
  draft: boolean;
  publishedAt: string;
  updatedAt?: string;
}

export interface ValidatePostDatesInput {
  file: string;
  current: PostDateSnapshot;
  previous: PostDateSnapshot | null;
  today?: string;
}

export function validatePostPublicationDates(
  input: ValidatePostDatesInput,
): ContentValidationIssue[] {
  const { file, current, previous } = input;
  const today = input.today ?? getLocalIsoDate();

  if (current.draft) {
    return [];
  }

  const issues: ContentValidationIssue[] = [];
  const isFirstPublish = previous === null || previous.draft;

  if (isFirstPublish) {
    if (current.publishedAt !== today) {
      issues.push({
        file,
        message: `Primeira publicação detectada: publishedAt está "${current.publishedAt}", mas hoje é "${today}".`,
      });
    }
    return issues;
  }

  if (current.publishedAt !== previous.publishedAt) {
    issues.push({
      file,
      message: `Artigo já publicado teve publishedAt alterado ("${previous.publishedAt}" -> "${current.publishedAt}"); mantenha a data original e use updatedAt.`,
    });
  }

  if (current.updatedAt !== today) {
    issues.push({
      file,
      message: `Artigo já publicado foi editado: defina updatedAt como "${today}" (atual: ${current.updatedAt ?? "ausente"}).`,
    });
  }

  return issues;
}

export function buildContentFileFromTemplate(
  rawInput: unknown,
  options?: ScaffoldPathOptions,
): {
  slug: string;
  relativePath: string;
  absolutePath: string;
  content: string;
} {
  const input = ScaffoldInputSchema.parse(rawInput);

  const templatesDir =
    options?.templatesDir === undefined
      ? path.join(process.cwd(), "templates")
      : DirPathSchema.parse(options.templatesDir);

  const contentRootDir =
    options?.contentRootDir === undefined
      ? path.join(process.cwd(), "content")
      : DirPathSchema.parse(options.contentRootDir);

  const slug = toSlug(input.title);
  const templateFile = path.join(templatesDir, `${input.template}.mdx`);
  if (!fs.existsSync(templateFile)) {
    throw new Error(`Template não encontrado: ${templateFile}`);
  }

  const rawTemplate = fs.readFileSync(templateFile, "utf-8");
  const publishedAt = input.publishedAt ?? getLocalIsoDate();
  const formattedTags = `[${input.tags.map((t) => `"${t}"`).join(", ")}]`;

  const rendered = rawTemplate
    .replaceAll("{{TITLE}}", input.title.replaceAll('"', '\\"'))
    .replaceAll("{{PUBLISHED_AT}}", publishedAt)
    .replaceAll("{{TAGS}}", formattedTags);

  const parsedCheck = matter(rendered);
  ContentFrontmatterSchema.parse(parsedCheck.data);

  const relativePath = path.join("content", "posts", `${slug}.mdx`);
  const absolutePath = path.join(contentRootDir, "posts", `${slug}.mdx`);

  return {
    slug,
    relativePath,
    absolutePath,
    content: rendered,
  };
}

export function writeNewContent(
  rawInput: unknown,
  options?: ScaffoldPathOptions,
): {
  slug: string;
  relativePath: string;
  absolutePath: string;
} {
  const built = buildContentFileFromTemplate(rawInput, options);

  if (fs.existsSync(built.absolutePath)) {
    throw new Error(`Arquivo já existe: ${built.relativePath}`);
  }

  fs.mkdirSync(path.dirname(built.absolutePath), { recursive: true });
  fs.writeFileSync(built.absolutePath, built.content, "utf-8");

  return {
    slug: built.slug,
    relativePath: built.relativePath,
    absolutePath: built.absolutePath,
  };
}

export interface ValidateContentOptions {
  publicRootDir?: unknown;
}

export function validateAllContent(
  contentRootDir: unknown = path.join(process.cwd(), "content"),
  options?: ValidateContentOptions,
): ContentValidationReport {
  const root = DirPathSchema.parse(contentRootDir);
  const publicRoot =
    options?.publicRootDir === undefined
      ? path.join(process.cwd(), "public")
      : DirPathSchema.parse(options.publicRootDir);
  const issues: ContentValidationIssue[] = [];

  const allSlugs = new Set<string>();
  const pendingRefs: Array<{
    file: string;
    targetSlug: string;
    kind: "related" | "link" | "image";
  }> = [];

  const dir = path.join(root, "posts");
  let postsCount = 0;

  if (fs.existsSync(dir)) {
    const files = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".mdx"));

    for (const entry of files) {
      const fileLabel = path.join("posts", entry.name);
      const rawSlug = entry.name.replace(/\.mdx$/, "");
      const slugCheck = SlugSchema.safeParse(rawSlug);
      if (!slugCheck.success) {
        issues.push({
          file: fileLabel,
          message: `Nome de arquivo não é um slug válido: "${rawSlug}"`,
        });
        continue;
      }

      if (allSlugs.has(slugCheck.data)) {
        issues.push({
          file: fileLabel,
          message: `Slug duplicado: "${slugCheck.data}"`,
        });
        continue;
      }
      allSlugs.add(slugCheck.data);

      try {
        const raw = fs.readFileSync(path.join(dir, entry.name), "utf-8");
        const parsed = matter(raw);
        const frontmatter = ContentFrontmatterSchema.parse(parsed.data);

        for (const rel of frontmatter.related) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: rel,
            kind: "related",
          });
        }
        for (const internalSlug of extractInternalSlugs(parsed.content)) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: internalSlug,
            kind: "link",
          });
        }
        for (const imagePath of extractLocalImagePaths(parsed.content)) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: imagePath,
            kind: "image",
          });
        }

        postsCount += 1;
      } catch (err) {
        issues.push({
          file: fileLabel,
          message: err instanceof Error ? err.message : "Erro ao validar MDX",
        });
      }
    }
  }

  for (const ref of pendingRefs) {
    if (ref.kind === "image") {
      const normalizedRel = ref.targetSlug.replace(/^\/+/, "");
      const absoluteImg = path.join(publicRoot, normalizedRel);
      if (!fs.existsSync(absoluteImg)) {
        issues.push({
          file: ref.file,
          message: `Imagem local não encontrada em public/: "${ref.targetSlug}"`,
        });
      }
    } else if (!allSlugs.has(ref.targetSlug)) {
      issues.push({
        file: ref.file,
        message: `Referência interna quebrada (${ref.kind}): "${ref.targetSlug}"`,
      });
    }
  }

  return {
    ok: issues.length === 0,
    postsCount,
    issues,
  };
}
