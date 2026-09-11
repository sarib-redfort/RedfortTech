import React from 'react';

type Surface = 'paper' | 'white' | 'black';

const SURFACE_CLASS: Record<Surface, string> = {
  paper: 'bg-paper text-ink',
  white: 'bg-brand-white text-ink',
  // `on-dark` switches the focus ring to white for contrast on black.
  black: 'on-dark bg-brand-black text-brand-white',
};

interface SectionProps {
  id?: string;
  surface?: Surface;
  /** Adds a hairline top border. Used to separate two same-coloured sections. */
  divided?: boolean;
  className?: string;
  'aria-labelledby'?: string;
  children: React.ReactNode;
}

/**
 * Standard page section: one vertical rhythm and one container width for the
 * whole site, so spacing cannot drift between pages.
 */
export const Section: React.FC<SectionProps> = ({
  id,
  surface = 'paper',
  divided = false,
  className = '',
  children,
  ...rest
}) => (
  <section
    id={id}
    className={`rf-section ${SURFACE_CLASS[surface]} ${
      divided ? 'border-t border-line' : ''
    } ${className}`}
    {...rest}
  >
    <div className="rf-container">{children}</div>
  </section>
);

interface PageHeaderProps {
  heading: string;
  description?: string;
  /** Optional supporting content shown beneath the description. */
  children?: React.ReactNode;
}

/**
 * Standard header for inner pages: the page's h1 with the same red rule used
 * by section headings, so a page opening and a section opening share one
 * visual language.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({ heading, description, children }) => (
  <header className="border-b border-line bg-paper">
    <div className="rf-container py-14 lg:py-20">
      <div className="rf-section-head">
        <h1 className="text-h1 font-extrabold text-ink">{heading}</h1>
        {description && (
          <p className="rf-measure mt-5 text-lead text-ink-muted">{description}</p>
        )}
      </div>
      {children}
    </div>
  </header>
);

/**
 * Hairline grid, built from cell borders rather than a coloured gap.
 *
 * A `gap-px` over a coloured container exposes that colour wherever the last
 * row is short (five items across three columns left a grey block). Drawing the
 * top/left edge on each cell and closing the box on the container means an
 * incomplete final row simply ends, with no stray fill.
 */
export const GRID_WALL = 'grid overflow-hidden rounded-sm border-b border-r border-line bg-brand-white';
export const GRID_CELL = 'border-t border-l border-line bg-brand-white';

/**
 * Widest column count that divides the record count evenly.
 *
 * Record counts come from the CMS and change without warning, so a fixed track
 * count leaves holes — four engagement models across three columns put one card
 * alone beside two empty cells. Preferring a count that divides evenly turns
 * that into a tidy 2×2.
 */
const bestColumns = (count: number, max: number): number => {
  for (let columns = Math.min(count, max); columns >= 2; columns--) {
    if (count % columns === 0) return columns;
  }
  return Math.min(count, max);
};

export const gridColsClass = (count: number, max: 2 | 3 | 4 = 3): string => {
  const columns = bestColumns(count, max);
  // One or two records are also capped in width, so a lone card does not
  // stretch the full container.
  if (columns <= 1) return 'max-w-md';
  if (count === 2) return 'sm:grid-cols-2 max-w-4xl';
  if (columns === 2) return 'sm:grid-cols-2';
  if (columns === 3) return 'sm:grid-cols-2 lg:grid-cols-3';
  return 'sm:grid-cols-2 lg:grid-cols-4';
};

// Written out in full so the Tailwind scanner sees the class names.
const SPAN_AT_LG: Record<number, string> = {
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
};

/**
 * Applied to the final cell so a short last row still fills its track.
 *
 * Some counts divide into no available column count — five practices being the
 * live example. Stretching the last cell across the leftover tracks closes the
 * row, which matters most for {@link GRID_WALL}, where an unfilled track shows
 * as a gap in the frame.
 */
export const lastCellSpanClass = (count: number, max: 2 | 3 | 4 = 3): string => {
  const columns = bestColumns(count, max);
  const spans: string[] = [];

  // The `sm` breakpoint is two columns for every layout above, so an odd count
  // always leaves the last cell alone there.
  if (count > 2 && count % 2 === 1) spans.push('sm:col-span-2');

  const remainder = count % columns;
  if (columns > 2 && remainder !== 0) spans.push(SPAN_AT_LG[columns - remainder + 1]);

  return spans.join(' ');
};

/**
 * Class names for a list that currently holds a single record.
 *
 * Card grids assume several items; with one, the card keeps its narrow track
 * and the rest of the row is empty. These classes turn that one record into a
 * full-width feature instead. Record counts are CMS-driven, so any list can end
 * up in this state.
 */
export const soloFeature = (isSolo: boolean) => ({
  link: isSolo ? 'grid items-center gap-8 lg:grid-cols-12 lg:gap-14' : 'block',
  media: isSolo ? 'lg:col-span-7' : '',
  body: isSolo ? 'lg:col-span-5' : '',
});

interface SectionHeadingProps {
  /** Rendered as the section's accessible heading. */
  heading: string;
  description?: string;
  /** Heading level — sections on a page below the h1 should stay h2. */
  as?: 'h1' | 'h2';
  id?: string;
  /** Content aligned to the right of the heading on wide screens (e.g. a link). */
  action?: React.ReactNode;
  invert?: boolean;
  className?: string;
}

/**
 * Section heading with the red rule that marks where a section starts.
 *
 * The rule replaces the all-caps eyebrow labels used previously: it carries the
 * same "new section" signal without adding a line of decorative text above
 * every heading.
 */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  heading,
  description,
  as: Tag = 'h2',
  id,
  action,
  invert = false,
  className = '',
}) => (
  <div
    className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}
  >
    <div className="rf-section-head">
      <Tag
        id={id}
        className={`${Tag === 'h1' ? 'text-h1' : 'text-h2'} font-extrabold ${
          invert ? 'text-brand-white' : 'text-ink'
        }`}
      >
        {heading}
      </Tag>
      {description && (
        <p
          className={`rf-measure mt-4 text-lead ${
            invert ? 'text-onblack-muted' : 'text-ink-muted'
          }`}
        >
          {description}
        </p>
      )}
    </div>

    {action && <div className="shrink-0 md:pb-1">{action}</div>}
  </div>
);
