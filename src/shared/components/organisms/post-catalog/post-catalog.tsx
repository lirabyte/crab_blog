import { PostCard } from "@/shared/components/molecules/post-card/post-card";
import type { ContentItem } from "@/shared/types/content.types";

export interface PostCatalogProps {
  posts: ContentItem[];
  activeTag?: string;
}

export function PostCatalog({ posts, activeTag }: PostCatalogProps) {
  if (posts.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border-strong p-10 text-center text-xs text-text-muted">
        Nenhum artigo encontrado.
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {posts.map((post) => (
        <PostCard key={post.slug} item={post} activeTag={activeTag} />
      ))}
    </div>
  );
}
