import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  getLocalIsoDate,
  type PostDateSnapshot,
  validateAllContent,
  validatePostPublicationDates,
} from "@/server/services/scaffold.service";
import { ContentFrontmatterSchema } from "@/shared/schemas/content.schema";
import type { ContentValidationIssue } from "@/shared/types/content.types";

function runGit(args: string[]): string | null {
  try {
    return execFileSync("git", args, {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function resolveBaseRef(): string | null {
  if (runGit(["rev-parse", "--verify", "origin/main"]) !== null) {
    return "origin/main";
  }
  if (runGit(["rev-parse", "--verify", "HEAD"]) !== null) {
    return "HEAD";
  }
  return null;
}

function parseSnapshot(rawMdx: string): PostDateSnapshot | null {
  try {
    const parsed = matter(rawMdx);
    const frontmatter = ContentFrontmatterSchema.parse(parsed.data);
    return {
      draft: frontmatter.draft,
      publishedAt: frontmatter.publishedAt,
      updatedAt: frontmatter.updatedAt,
    };
  } catch {
    return null;
  }
}

function checkChangedPostDates(): ContentValidationIssue[] {
  const baseRef = resolveBaseRef();
  if (!baseRef) {
    return [];
  }

  const diffOutput =
    runGit(["diff", "--name-only", baseRef, "--", "content/posts"]) ?? "";
  const untrackedOutput =
    runGit([
      "ls-files",
      "--others",
      "--exclude-standard",
      "--",
      "content/posts",
    ]) ?? "";

  const changedFiles = Array.from(
    new Set(
      [...diffOutput.split("\n"), ...untrackedOutput.split("\n")]
        .map((line) => line.trim())
        .filter((line) => line.endsWith(".mdx")),
    ),
  );

  const today = getLocalIsoDate();
  const issues: ContentValidationIssue[] = [];

  for (const relPath of changedFiles) {
    const absolutePath = path.join(process.cwd(), relPath);
    if (!fs.existsSync(absolutePath)) {
      continue;
    }

    const currentRaw = fs.readFileSync(absolutePath, "utf-8");
    const current = parseSnapshot(currentRaw);
    if (!current) {
      continue;
    }

    const previousRaw = runGit(["show", `${baseRef}:${relPath}`]);
    const previous = previousRaw ? parseSnapshot(previousRaw) : null;

    issues.push(
      ...validatePostPublicationDates({
        file: relPath,
        current,
        previous,
        today,
      }),
    );
  }

  return issues;
}

function main(): void {
  const skipDateCheck =
    Boolean(process.env.CI) || process.argv.includes("--skip-date-check");
  const report = validateAllContent();

  if (!report.ok) {
    console.error("Falha na validação do conteúdo:");
    for (const issue of report.issues) {
      console.error(` - [${issue.file}] ${issue.message}`);
    }
    process.exit(1);
  }

  if (!skipDateCheck) {
    const dateIssues = checkChangedPostDates();
    if (dateIssues.length > 0) {
      console.error("Falha na conferência de datas de publicação:");
      for (const issue of dateIssues) {
        console.error(` - [${issue.file}] ${issue.message}`);
      }
      console.error(
        "Use `yarn content:check --skip-date-check` se a data divergente for intencional.",
      );
      process.exit(1);
    }
  }

  console.log(`Conteúdo válido: ${report.postsCount} artigos.`);
}

main();
