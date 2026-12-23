import type { FoilFinishId, InvitationSuite, WaxSealId } from '../types';
import { BUSINESS_CONFIG } from '../config/business';
import { deriveMonogram } from '../utils/catalogue';

export function getFoilStyle(foil: FoilFinishId, isDarkCard: boolean) {
  switch (foil) {
    case 'antique-gold':
      return {
        textClass: 'foil-text-gold',
        stroke: isDarkCard ? '#D6B773' : '#9E7B3B',
        fill: '#C4A15A',
      };
    case 'rose-gold':
      return {
        textClass: 'foil-text-rose',
        stroke: isDarkCard ? '#DFAEA0' : '#A96F62',
        fill: '#C98E80',
      };
    case 'brushed-silver':
      return {
        textClass: 'foil-text-silver',
        stroke: isDarkCard ? '#CFD5DC' : '#7E848C',
        fill: '#AEB4BC',
      };
    case 'blind-deboss':
      return {
        textClass: isDarkCard ? 'text-white/30' : 'foil-text-blind',
        stroke: isDarkCard ? 'rgba(255,255,255,0.22)' : 'rgba(28,25,23,0.18)',
        fill: isDarkCard ? 'rgba(255,255,255,0.18)' : 'rgba(28,25,23,0.14)',
      };
    case 'obsidian-ink':
    default:
      return {
        textClass: isDarkCard ? 'text-[#F6F3EC]' : 'foil-text-ink',
        stroke: isDarkCard ? '#E4DFD5' : '#24201C',
        fill: isDarkCard ? '#EAE4DA' : '#1E1A17',
      };
  }
}

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export function WaxSealEmblem({
  sealId,
  monogram,
  size = 42,
}: {
  sealId: WaxSealId;
  monogram: string;
  size?: number;
}) {
  if (sealId === 'none') return null;
  const spec = BUSINESS_CONFIG.waxSeals.find((w) => w.id === sealId);
  const baseColor = spec?.swatch ?? '#C5AD7D';
  const isLight = sealId === 'ivory-pearl';
  const ringStroke = isLight ? 'rgba(110, 96, 75, 0.35)' : 'rgba(255, 248, 232, 0.32)';
  const textColor = isLight ? '#6B5D4A' : 'rgba(255, 248, 230, 0.85)';

  return (
    <div
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 45%), ${baseColor}`,
        boxShadow:
          'inset 0 2px 3px rgba(255,255,255,0.28), inset 0 -3px 5px rgba(0,0,0,0.32), 0 4px 10px rgba(0,0,0,0.26)',
      }}
      className="relative flex shrink-0 items-center justify-center rounded-full"
      aria-hidden="true"
    >
      <div
        style={{
          width: size * 0.78,
          height: size * 0.78,
          border: `1px solid ${ringStroke}`,
        }}
        className="flex items-center justify-center rounded-full"
      >
        <span
          style={{
            color: textColor,
            fontSize: Math.max(7, size * 0.23),
            letterSpacing: '0.02em',
          }}
          className="font-serif font-medium whitespace-nowrap"
        >
          {monogram.replace(/\s+/g, '')}
        </span>
      </div>
    </div>
  );
}

export function StationeryMotifSvg({
  motif,
  color,
  className = '',
}: {
  motif: InvitationSuite['artwork']['motif'];
  color: string;
  className?: string;
}) {
  switch (motif) {
    case 'crest':
      return (
        <svg viewBox="0 0 120 44" fill="none" className={className} aria-hidden="true">
          <path d="M60 6C50 6 44 13 44 22C44 31 50 38 60 38C70 38 76 31 76 22C76 13 70 6 60 6Z" stroke={color} strokeWidth="0.9" opacity="0.7" />
          <path d="M40 24C30 22 24 14 26 8C32 10 37 16 40 24Z" stroke={color} strokeWidth="0.9" opacity="0.7" />
          <path d="M38 30C28 32 20 27 18 20C25 19 33 23 38 30Z" stroke={color} strokeWidth="0.9" opacity="0.65" />
          <path d="M80 24C90 22 96 14 94 8C88 10 83 16 80 24Z" stroke={color} strokeWidth="0.9" opacity="0.7" />
          <path d="M82 30C92 32 100 27 102 20C95 19 87 23 82 30Z" stroke={color} strokeWidth="0.9" opacity="0.65" />
          <path d="M52 40H68" stroke={color} strokeWidth="0.9" opacity="0.6" />
        </svg>
      );
    case 'olive':
      return (
        <svg viewBox="0 0 120 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 22C42 18 78 16 102 20" stroke={color} strokeWidth="0.9" opacity="0.8" />
          <ellipse cx="34" cy="14" rx="7" ry="3.2" transform="rotate(-24 34 14)" stroke={color} strokeWidth="0.85" />
          <ellipse cx="48" cy="24" rx="7" ry="3.2" transform="rotate(20 48 24)" stroke={color} strokeWidth="0.85" />
          <ellipse cx="62" cy="12" rx="7" ry="3.2" transform="rotate(-18 62 12)" stroke={color} strokeWidth="0.85" />
          <ellipse cx="76" cy="23" rx="6.5" ry="3" transform="rotate(18 76 23)" stroke={color} strokeWidth="0.85" />
          <ellipse cx="90" cy="14" rx="6" ry="2.8" transform="rotate(-22 90 14)" stroke={color} strokeWidth="0.85" />
        </svg>
      );
    case 'floral-corner':
      return (
        <svg viewBox="0 0 120 26" fill="none" className={className} aria-hidden="true">
          <path d="M16 13H48M72 13H104" stroke={color} strokeWidth="0.7" opacity="0.6" />
          <path d="M60 4L64 13L60 22L56 13L60 4Z" stroke={color} strokeWidth="0.85" />
          <circle cx="51" cy="13" r="1.4" fill={color} opacity="0.7" />
          <circle cx="69" cy="13" r="1.4" fill={color} opacity="0.7" />
        </svg>
      );
    case 'lattice':
      return (
        <svg viewBox="0 0 100 22" fill="none" className={className} aria-hidden="true">
          <path d="M20 11L32 5L44 11L32 17L20 11Z" stroke={color} strokeWidth="0.75" opacity="0.75" />
          <path d="M44 11L56 5L68 11L56 17L44 11Z" stroke={color} strokeWidth="0.75" opacity="0.75" />
          <path d="M56 11L68 5L80 11L68 17L56 11Z" stroke={color} strokeWidth="0.75" opacity="0.45" />
        </svg>
      );
    case 'minimal-rule':
      return (
        <svg viewBox="0 0 100 12" fill="none" className={className} aria-hidden="true">
          <path d="M24 6H76" stroke={color} strokeWidth="0.85" opacity="0.7" />
          <circle cx="50" cy="6" r="1.8" fill={color} opacity="0.8" />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 80 28" fill="none" className={className} aria-hidden="true">
          <path d="M22 24V15C22 8.9 29.8 4 40 4C50.2 4 58 8.9 58 15V24" stroke={color} strokeWidth="0.85" opacity="0.75" />
          <path d="M30 24V17C30 13.1 34.5 10 40 10C45.5 10 50 13.1 50 17V24" stroke={color} strokeWidth="0.65" opacity="0.55" />
        </svg>
      );
    case 'monogram':
    default:
      return (
        <svg viewBox="0 0 100 14" fill="none" className={className} aria-hidden="true">
          <path d="M18 7H82" stroke={color} strokeWidth="0.65" opacity="0.45" />
          <path d="M46 7L50 3L54 7L50 11L46 7Z" stroke={color} strokeWidth="0.75" opacity="0.65" />
        </svg>
      );
  }
}

export function CardFaceContent({
  suite,
  foilFinish,
  coupleNames,
  weddingDate,
  weddingTime,
  venueName,
  venueLocation,
  waxSeal,
  showRibbon,
  showVellum,
  compact = false,
  mini = false,
}: {
  suite: InvitationSuite;
  foilFinish: FoilFinishId;
  coupleNames?: string;
  weddingDate?: string;
  weddingTime?: string;
  venueName?: string;
  venueLocation?: string;
  waxSeal?: WaxSealId;
  showRibbon?: boolean;
  showVellum?: boolean;
  compact?: boolean;
  mini?: boolean;
}) {
  const { artwork } = suite;
  const darkCard = isDarkHex(artwork.cardBackground);
  const foil = getFoilStyle(foilFinish, darkCard);
  const names = coupleNames?.trim() || suite.sampleCouple;
  // Require word boundaries around "and" so names like "Alexander" stay intact.
  const nameParts = names.split(/\s*(?:&|\+|\band\b)\s*/i).filter(Boolean);
  const firstName = nameParts[0]?.trim() ?? names;
  const secondName = nameParts[1]?.trim() ?? '';
  const monogram = deriveMonogram(names, suite.sampleMonogram);
  const isArch = suite.foldFormat === 'Arch';

  const outerBorderClass =
    artwork.borderStyle === 'double'
      ? 'border border-current/25 p-1'
      : artwork.borderStyle === 'ornate'
        ? 'border border-current/45 p-1'
        : artwork.borderStyle === 'single'
          ? 'border border-current/25'
          : artwork.borderStyle === 'arch-frame'
            ? 'border border-current/35'
            : '';

  // Dedicated miniature composition for small OrderPage thumbnails
  if (mini) {
    return (
      <div
        style={{ backgroundColor: artwork.cardBackground, color: artwork.inkColor }}
        className={`paper-grain relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none p-2 ${
          isArch ? 'arch-card' : 'rounded-[3px]'
        }`}
      >
        {artwork.borderStyle !== 'none' && (
          <div
            style={{ borderColor: foil.stroke }}
            className={`pointer-events-none absolute inset-1.5 ${
              isArch ? 'arch-card' : 'rounded-[2px]'
            } ${outerBorderClass}`}
          />
        )}
        <StationeryMotifSvg motif={artwork.motif} color={foil.stroke} className="mb-1.5 h-3.5 w-12" />
        <p className={`font-serif text-base font-medium tracking-[0.06em] ${foil.textClass}`}>
          {monogram}
        </p>
        {showRibbon && (
          <div
            aria-hidden="true"
            style={{ backgroundColor: artwork.ribbonColor ?? '#E6DDD0' }}
            className="absolute inset-x-0 bottom-4 h-2.5 shadow-sm"
          />
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: artwork.cardBackground,
        color: artwork.inkColor,
      }}
      className={`paper-grain relative flex h-full w-full flex-col justify-between overflow-hidden select-none ${
        isArch ? 'arch-card' : artwork.hasDeckle ? 'rounded-[3px]' : 'rounded-[4px]'
      } ${compact ? 'px-3 py-3.5' : 'px-5 py-5 sm:px-6 sm:py-6'}`}
    >
      {/* Subtle decorative inner frame */}
      {artwork.borderStyle !== 'none' && (
        <div
          style={{ borderColor: foil.stroke }}
          className={`pointer-events-none absolute ${
            compact ? 'inset-2' : 'inset-2.5 sm:inset-3.5'
          } ${isArch ? 'arch-card' : 'rounded-[2px]'} ${outerBorderClass}`}
        >
          {(artwork.borderStyle === 'double' || artwork.borderStyle === 'ornate') && (
            <div
              style={{ borderColor: foil.stroke }}
              className="h-full w-full border opacity-60"
            />
          )}
        </div>
      )}

      {/* Top section */}
      <div className={`relative z-10 flex flex-col items-center text-center ${compact ? (isArch ? 'pt-3.5' : 'pt-1.5') : isArch ? 'pt-6 sm:pt-7' : 'pt-4 sm:pt-6'}`}>
        {artwork.motif === 'monogram' ? (
          <span
            className={`font-serif tracking-[0.14em] opacity-35 ${
              compact ? 'mb-1 text-lg' : 'mb-2.5 text-4xl sm:text-5xl'
            }`}
            style={{
              textShadow: darkCard
                ? '0 1px 0 rgba(255,255,255,0.22)'
                : '0 1px 0 rgba(255,255,255,0.9), 0 -1px 0 rgba(28,25,23,0.18)',
              color: darkCard ? 'rgba(255,255,255,0.25)' : 'rgba(28,25,23,0.2)',
            }}
          >
            {monogram}
          </span>
        ) : (
          <StationeryMotifSvg
            motif={artwork.motif}
            color={foil.stroke}
            className={compact ? 'mb-1.5 h-4 w-16' : 'mb-2.5 h-7 w-28'}
          />
        )}

        <p
          style={{ color: artwork.mutedInkColor }}
          className={`font-sans uppercase whitespace-nowrap ${
            compact ? 'text-[5.5px] tracking-[0.1em]' : 'text-[8.5px] tracking-[0.16em] sm:text-[9px]'
          }`}
        >
          Together with their families
        </p>
      </div>

      {/* Center couple names — kept clear above the silk ribbon & vellum wrap */}
      <div className={`relative z-10 flex flex-col items-center text-center ${showRibbon || showVellum ? 'mb-5' : 'my-auto'}`}>
        <h4
          className={`font-serif leading-[1.03] font-medium tracking-[0.03em] ${foil.textClass} ${
            compact ? 'text-[19px]' : 'text-[28px] sm:text-[33px]'
          }`}
        >
          <span className="block">{firstName}</span>
          {secondName && (
            <>
              <span
                className={`my-0.5 block font-serif italic font-normal opacity-80 ${
                  compact ? 'text-xs' : 'text-lg sm:text-xl'
                }`}
              >
                &amp;
              </span>
              <span className="block">{secondName}</span>
            </>
          )}
        </h4>

        <p
          style={{ color: artwork.mutedInkColor }}
          className={`font-serif italic ${
            compact ? 'mt-1 text-[8px] leading-tight' : 'mt-2.5 text-[11px] sm:text-xs'
          }`}
        >
          invite you to celebrate their marriage
        </p>
      </div>

      {/* Bottom wedding details */}
      <div className={`relative z-10 flex flex-col items-center text-center ${compact ? 'pb-1.5' : 'pb-2.5 sm:pb-3.5'}`}>
        <div
          style={{ backgroundColor: foil.stroke }}
          className={`mb-1.5 h-px opacity-50 ${compact ? 'w-7' : 'w-12'}`}
        />
        <p
          className={`font-sans font-medium uppercase ${
            compact ? 'text-[6px] tracking-[0.06em]' : 'text-[8.5px] tracking-[0.1em] sm:text-[9.5px]'
          }`}
          style={{ color: artwork.inkColor }}
        >
          {weddingDate || suite.sampleDate}
        </p>
        {!compact && (
          <p style={{ color: artwork.mutedInkColor }} className="mt-1 font-serif text-[11px]">
            {weddingTime || suite.sampleTime}
          </p>
        )}
        <p
          style={{ color: artwork.mutedInkColor }}
          className={`font-serif ${compact ? 'mt-0.5 text-[7.5px]' : 'mt-1.5 text-[11px] sm:text-xs'}`}
        >
          {venueName || suite.sampleVenue}
        </p>
        {!compact && (
          <p style={{ color: artwork.mutedInkColor }} className="mt-0.5 font-sans text-[7.8px] tracking-[0.14em] uppercase opacity-80">
            {venueLocation || suite.sampleLocation}
          </p>
        )}
      </div>

      {/* Optional frosted vellum belly wrap — positioned below couple names */}
      {showVellum && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[63%] z-20 -translate-y-1/2 border-y border-white/55 bg-white/30 backdrop-blur-[1.5px]"
          style={{ height: compact ? '16%' : '15%' }}
        />
      )}

      {/* Optional silk ribbon + centered wax seal — cleanly positioned under couple names */}
      {showRibbon && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[63%] z-20 flex -translate-y-1/2 items-center justify-center"
        >
          <div
            style={{
              background: `linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(0,0,0,0.06) 50%, rgba(0,0,0,0.16) 100%), ${
                artwork.ribbonColor ?? '#E6DDD0'
              }`,
              height: compact ? 11 : 18,
              boxShadow: '0 3px 8px rgba(0,0,0,0.16)',
            }}
            className="w-full"
          />
          {waxSeal && waxSeal !== 'none' && (
            <div className="absolute">
              <WaxSealEmblem sealId={waxSeal} monogram={monogram} size={compact ? 22 : 34} />
            </div>
          )}
        </div>
      )}

      {/* Corner wax seal alone when no ribbon */}
      {!showRibbon && waxSeal && waxSeal !== 'none' && !compact && (
        <div className="pointer-events-none absolute right-5 bottom-4 z-20">
          <WaxSealEmblem sealId={waxSeal} monogram={monogram} size={28} />
        </div>
      )}
    </div>
  );
}
