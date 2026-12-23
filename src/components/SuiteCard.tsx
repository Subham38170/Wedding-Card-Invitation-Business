import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Move3d } from 'lucide-react';
import type { InvitationSuite } from '../types';
import { getPresentationStageClass } from '../utils/catalogue';
import { formatCurrency } from '../utils/pricing';
import { CardFaceContent } from './StationeryCardArtwork';

export function SuiteCard({
  suite,
  index = 0,
  onPreview3D,
  large = false,
}: {
  suite: InvitationSuite;
  index?: number;
  onPreview3D?: (suite: InvitationSuite) => void;
  large?: boolean;
}) {
  const [imgError, setImgError] = useState(false);
  const stageClass = getPresentationStageClass(suite.presentationStyle);
  const hasFrontImage = Boolean(suite.frontImage && !imgError);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col"
    >
      {/* Large showroom pedestal stage */}
      <div
        className={`${stageClass} relative flex w-full items-center justify-center overflow-hidden rounded-[8px] border border-[#E2D7C9] p-6 transition-colors duration-300 group-hover:border-[#C7B396] ${
          large ? 'aspect-[4/3] sm:p-10' : 'aspect-[4/3] sm:p-7'
        }`}
      >
        <Link
          to={`/design/${suite.slug}`}
          aria-label={`Explore ${suite.name}`}
          className="relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08D57]"
        >
          {/* Ambient soft spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 38%, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0) 62%)',
            }}
          />

          {/* Offset matching envelope behind the card */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: suite.artwork.envelopeColor }}
            className="absolute right-[13%] bottom-[11%] h-[68%] w-[54%] rotate-[7deg] rounded-[3px] border border-black/8 opacity-90 shadow-md transition-transform duration-500 ease-out group-hover:translate-x-2.5 group-hover:rotate-[10deg]"
          />

          {/* Card specimen */}
          <div
            className={`deckle-edge relative z-10 -rotate-[2deg] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:rotate-0 ${
              large ? 'h-[90%] w-[50%] max-w-[230px]' : 'h-[88%] w-[50%] max-w-[172px]'
            }`}
          >
            {hasFrontImage ? (
              <div
                style={{ backgroundColor: suite.artwork.cardBackground }}
                className="flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] p-1"
              >
                <img
                  src={suite.frontImage}
                  alt={suite.name}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <CardFaceContent
                suite={suite}
                foilFinish={suite.artwork.defaultFoil}
                waxSeal={suite.artwork.defaultSeal}
                showRibbon={suite.artwork.ribbonColor !== null}
                showVellum={suite.artwork.hasVellumWrap}
                compact={!large}
              />
            )}
          </div>
        </Link>

        {/* Quiet Quick-3D Launch Button */}
        {onPreview3D && (
          <button
            type="button"
            onClick={() => onPreview3D(suite)}
            aria-label={`View ${suite.name} in 3D`}
            className="absolute right-3.5 bottom-3.5 z-20 inline-flex items-center gap-1.5 rounded-[4px] border border-[#D4C5AF] bg-[#FCFBF8]/92 px-3 py-1.5 text-[11.5px] font-medium text-[#2B1E17] shadow-sm backdrop-blur-sm transition-colors hover:border-[#2B1E17] hover:bg-[#2B1E17] hover:text-[#FAF7F2]"
          >
            <Move3d className="h-3.5 w-3.5 text-[#B08D57] transition-colors group-hover:text-current" />
            <span>View in 3D</span>
          </button>
        )}
      </div>

      {/* Editorial unboxed metadata & action */}
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 text-[11.5px] text-[#7C685C]">
          <div className="flex items-center gap-1.5 truncate">
            <span>{suite.category}</span>
            <span aria-hidden="true">·</span>
            <span>{suite.foldFormat}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#876634]">{suite.collectionCode}</span>
          </div>
          <span className="font-mono text-[12px] text-[#5D4A3F] tabular-nums whitespace-nowrap shrink-0">
            from {formatCurrency(suite.baseUnitPrice)}
          </span>
        </div>

        <h3 className={`mt-1.5 font-serif leading-tight font-medium text-[#2B1E17] ${large ? 'text-[28px]' : 'text-[23px]'}`}>
          <Link to={`/design/${suite.slug}`} className="transition-colors hover:text-[#876634]">
            {suite.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#5D4A3F]">
          {suite.shortDescription}
        </p>

        <div className="mt-auto pt-3.5">
          <Link
            to={`/design/${suite.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B1E17] underline decoration-[#CEBFA9] underline-offset-4 transition-colors hover:text-[#876634] hover:decoration-[#B08D57]"
          >
            <span>Explore Design</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
