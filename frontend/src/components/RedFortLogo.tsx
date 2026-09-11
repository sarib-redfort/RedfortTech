import React from 'react';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  /** Retained for compatibility with existing call sites. */
  showSubtext?: boolean;
}

/**
 * The official logo asset, used unmodified per the brand guide (no recolouring,
 * distortion or added effects). Intrinsic dimensions are declared so the
 * browser reserves the right space and the header does not shift on load.
 *
 * The source file is a 6760x2150 export; see README for the recommendation to
 * ship a right-sized version.
 */
const LOGO_SRC = '/logo.png';
const LOGO_INTRINSIC_RATIO = 6760 / 2150;

export const RedFortIcon: React.FC<{ className?: string }> = ({ className = 'h-14 w-auto' }) => (
  <img
    src="/logo-icon.svg"
    alt=""
    aria-hidden="true"
    width={240}
    height={280}
    className={`${className} object-contain`}
  />
);

export const RedFortLogo: React.FC<LogoProps> = ({ className = 'h-14', iconOnly = false }) => {
  if (iconOnly) {
    return <RedFortIcon className={className} />;
  }

  return (
    <img
      src={LOGO_SRC}
      // The wordmark reads "RedFort Technologies"; the accessible name is
      // supplied by the surrounding link, so this stays decorative there.
      alt="RedFort Technologies"
      width={Math.round(36 * LOGO_INTRINSIC_RATIO)}
      height={36}
      // The header logo is an above-the-fold candidate, so it loads eagerly
      // at high priority rather than being deferred.
      loading="eager"
      fetchPriority="high"
      decoding="async"
      className={`${className} w-auto object-contain`}
    />
  );
};
