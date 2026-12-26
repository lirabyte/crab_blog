import {
  buildTimelineGroups,
  loadPosts,
} from "@/server/services/content.service";
import { TimelineFeed } from "@/shared/components/organisms/timeline-feed/timeline-feed";
import { buildWebsiteJsonLd } from "@/shared/utils/seo.utils";

export default function HomePage() {
  const posts = loadPosts();
  const timelineGroups = buildTimelineGroups(posts);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const websiteJsonLd = buildWebsiteJsonLd(siteUrl);

  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <section className="rounded-sm border border-border-subtle bg-bg-surface/50 p-6 sm:p-8">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Caderno Público de Engenharia
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Ideias, sistemas reais e aprendizado técnico registrados em cronologia.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
          Espaço dedicado a refinar escrita técnica, documentar decisões de
          arquitetura, investigar post-mortems e registrar write-ups práticos em{" "}
          <strong className="font-semibold text-text-primary">
            Desenvolvimento, DevOps e Cybersegurança
          </strong>
          .
        </p>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary">
            Artigos ({posts.length})
          </h2>
        </div>

        <TimelineFeed groups={timelineGroups} />
      </section>
    </div>
  );
}
