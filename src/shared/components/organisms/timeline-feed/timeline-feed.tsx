import Link from "next/link";
import { Clock } from "lucide-react";
import { TagPill } from "@/shared/components/atoms/tag-pill/tag-pill";
import type { TimelineYearGroup } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";

export interface TimelineFeedProps {
  groups: TimelineYearGroup[];
}

export function TimelineFeed({ groups }: TimelineFeedProps) {
  if (groups.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border-strong p-10 text-center text-xs text-text-muted">
        Nenhum artigo publicado ainda.
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {groups.map((yearGroup) => (
        <section key={yearGroup.year} className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight text-text-primary">
            {yearGroup.year}
          </h2>

          <div className="space-y-6 border-l border-border-subtle pl-6">
            {yearGroup.months.map((monthGroup) => (
              <div key={monthGroup.month} className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-widest text-accent-primary">
                  {monthGroup.monthLabel}
                </h3>

                <ul className="space-y-3">
                  {monthGroup.items.map((item) => (
                    <li
                      key={item.slug}
                      className="group relative rounded-sm border border-border-subtle bg-bg-surface/60 p-5 transition-colors hover:border-border-strong hover:bg-bg-surface"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[29px] top-6 h-2.5 w-2.5 rounded-sm border border-bg-primary bg-accent-primary"
                      />
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <time
                          dateTime={item.frontmatter.publishedAt}
                          className="rounded-sm bg-accent-subtle px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
                        >
                          {formatDatePtBr(item.frontmatter.publishedAt)}
                        </time>
                        {item.frontmatter.draft ? (
                          <span className="rounded-sm border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] uppercase tracking-wider text-text-muted">
                            Draft
                          </span>
                        ) : null}
                        <span className="ml-auto inline-flex items-center gap-1 text-xs text-text-muted">
                          <Clock className="h-3.5 w-3.5" />
                          {item.readingTimeMinutes} min
                        </span>
                      </div>
                      <h4 className="text-lg font-semibold tracking-tight text-title-card transition-colors group-hover:text-title-card-hover group-hover:underline group-hover:underline-offset-4">
                        <Link href={item.href} className="block">
                          {item.frontmatter.title}
                        </Link>
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        {item.frontmatter.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {item.frontmatter.tags.slice(0, 5).map((tag) => (
                          <TagPill key={tag} tag={tag} href={`/tags/${tag}`} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
