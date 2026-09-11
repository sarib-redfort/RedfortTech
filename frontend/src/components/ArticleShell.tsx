import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { normalizeHeadings } from '../utils/api';
import { CtaBand } from './CtaBand';

/** Placeholder shown while a detail record loads. */
export const ArticleLoading: React.FC = () => (
  <div className="bg-paper">
    <div className="rf-container py-12 lg:py-16">
      <div className="mx-auto max-w-3xl" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading</span>
        <div className="h-4 w-32 rounded-xs bg-paper-deep" />
        <div className="mt-8 h-10 w-3/4 rounded-xs bg-paper-deep" />
        <div className="mt-8 aspect-16/9 w-full rounded-sm bg-paper-deep" />
        <div className="mt-10 space-y-3">
          <div className="h-4 w-full rounded-xs bg-paper-deep" />
          <div className="h-4 w-11/12 rounded-xs bg-paper-deep" />
          <div className="h-4 w-4/5 rounded-xs bg-paper-deep" />
        </div>
      </div>
    </div>
  </div>
);

interface ArticleNotFoundProps {
  title: string;
  backHref: string;
  backLabel: string;
}

/** Shown when a record id does not resolve. */
export const ArticleNotFound: React.FC<ArticleNotFoundProps> = ({ title, backHref, backLabel }) => (
  <div className="bg-paper">
    <div className="rf-container py-20 lg:py-28">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-h2 font-extrabold text-ink">{title}</h1>
        <p className="mt-3 text-ink-muted">
          It may have been removed, or the link may be out of date.
        </p>
        <Link href={backHref} className="rf-btn rf-btn-secondary mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>
      </div>
    </div>
  </div>
);

interface ArticleShellProps {
  backHref: string;
  backLabel: string;
  title: string;
  image?: string;
  /** Short supporting line under the title, e.g. a role or author. */
  meta?: string;
  categories?: string[];
  /** Rich text authored in the CMS editor. */
  contentHtml?: string;
  children?: React.ReactNode;
}

/**
 * Shared layout for the four detail pages (service, industry, case study,
 * resource). They previously repeated the same markup with slightly different
 * spacing; this keeps one implementation so they stay consistent.
 *
 * `contentHtml` comes from the CMS rich-text editor and is rendered as markup,
 * which is the existing behaviour for these fields.
 *
 * Every one of these pages closes on the same call to action. A visitor who has
 * just read about a practice or a sector otherwise reaches the footer with
 * nothing to act on, and some of these bodies are only a paragraph long.
 */
export const ArticleShell: React.FC<ArticleShellProps> = ({
  backHref,
  backLabel,
  title,
  image,
  meta,
  categories = [],
  contentHtml,
  children,
}) => (
  <>
    <article className="bg-paper">
      <div className="rf-container py-12 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <Link
            href={backHref}
            className="inline-flex min-h-9 items-center gap-2 text-small font-semibold text-ink-muted hover:text-brand-red"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLabel}
          </Link>

          <header className="mt-8">
            {categories.length > 0 && (
              <p className="text-micro font-semibold text-brand-red">
                {categories.join(' · ')}
              </p>
            )}

            <h1 className="mt-2 text-h1 font-extrabold text-ink">{title}</h1>

            {meta && <p className="mt-3 text-small text-ink-muted">{meta}</p>}
          </header>

          {image && (
            <img
              src={image}
              alt=""
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="mt-8 aspect-16/9 w-full rounded-sm border border-line object-cover"
            />
          )}

          {children}

          {contentHtml && (
            <div
              className="rf-prose rf-scroll-x mt-10"
              dangerouslySetInnerHTML={{ __html: normalizeHeadings(contentHtml) }}
            />
          )}
        </div>
      </div>
    </article>

    <CtaBand />
  </>
);
