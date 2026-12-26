import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hash } from "lucide-react";
import {
  filterContentItems,
  getAllTags,
  loadPosts,
} from "@/server/services/content.service";
import { PostCatalog } from "@/shared/components/organisms/post-catalog/post-catalog";
import { TagSchema } from "@/shared/schemas/content.schema";

export function generateStaticParams() {
  return getAllTags(loadPosts()).map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const parsed = TagSchema.safeParse(tag);
  if (!parsed.success) {
    return { title: "Tag não encontrada" };
  }

  return {
    title: `#${parsed.data}`,
    description: `Artigos marcados com a tag #${parsed.data} no crab_blog.`,
    alternates: { canonical: `/tags/${parsed.data}` },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const parsed = TagSchema.safeParse(tag);
  if (!parsed.success) {
    notFound();
  }

  const posts = filterContentItems(loadPosts(), { tag: parsed.data });
  if (posts.length === 0) {
    notFound();
  }

  const countLabel =
    posts.length === 1
      ? "1 artigo encontrado"
      : `${posts.length} artigos encontrados`;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Blog
        </Link>

        <header className="space-y-2 border-b border-border-subtle pb-6">
          <p className="text-xs uppercase tracking-widest text-accent-primary">
            Tag
          </p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-text-primary">
            <Hash className="h-7 w-7 text-accent-primary" aria-hidden="true" />
            {parsed.data}
          </h1>
          <p className="text-sm text-text-secondary">{countLabel}</p>
        </header>
      </div>

      <PostCatalog posts={posts} activeTag={parsed.data} />
    </div>
  );
}
