"use client";

import Giscus from "@giscus/react";
import { MessageSquare } from "lucide-react";
import { useTheme } from "next-themes";

export interface PostEngagementProps {
  slug: string;
}

/**
 * Seção de comentários por artigo via Giscus (GitHub Discussions),
 * mantendo o blog 100% estático e sem banco de dados (ADR-0001).
 */
export function PostEngagement({ slug }: PostEngagementProps) {
  const { resolvedTheme } = useTheme();
  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
  const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || "";

  const isConfigured = Boolean(
    repo && repo.includes("/") && repoId && categoryId,
  );

  return (
    <section
      aria-label="Discussão e comentários"
      data-engagement-slug={slug}
      className="mt-12 rounded-sm border border-border-subtle bg-bg-surface/50 p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-accent-primary" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
          Discussão técnica
        </h2>
      </div>

      {isConfigured ? (
        <Giscus
          id={`giscus-${slug}`}
          repo={repo as `${string}/${string}`}
          repoId={repoId as string}
          category={category}
          categoryId={categoryId}
          mapping="pathname"
          strict="0"
          reactionsEnabled="1"
          emitMetadata="0"
          inputPosition="top"
          theme={resolvedTheme === "light" ? "light" : "dark_dimmed"}
          lang="pt"
          loading="lazy"
        />
      ) : (
        <div className="rounded-sm border border-dashed border-border-strong bg-bg-elevated/60 p-4 text-xs text-text-secondary">
          <p>
            Comentários via <strong>Giscus</strong> (GitHub Discussions) prontos
            para ativação: configure{" "}
            <code className="font-mono text-text-primary">
              NEXT_PUBLIC_GISCUS_REPO
            </code>
            ,{" "}
            <code className="font-mono text-text-primary">
              NEXT_PUBLIC_GISCUS_REPO_ID
            </code>{" "}
            e{" "}
            <code className="font-mono text-text-primary">
              NEXT_PUBLIC_GISCUS_CATEGORY_ID
            </code>{" "}
            no <code className="font-mono text-text-primary">.env.local</code>{" "}
            (ou nas variáveis do GitHub Actions em produção).
          </p>
        </div>
      )}
    </section>
  );
}
