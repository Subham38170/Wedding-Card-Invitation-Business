import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import type { InvitationSuite } from '../types';
import { formatCurrency } from '../utils/pricing';
import { CardPreview3D } from './CardPreview3D';

export function ShowroomLightbox({
  suite,
  onClose,
}: {
  suite: InvitationSuite | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!suite) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [suite, onClose]);

  if (!suite) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Showroom preview of ${suite.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18100C]/92 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="w-full max-w-5xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-[#FAF7F2]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#C9A86A]">
              {suite.collectionCode} · {suite.category} · {suite.foldFormat}
            </p>
            <h2 className="font-serif text-2xl font-medium sm:text-3xl">{suite.name}</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/design/${suite.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#B08D57] px-4 py-2 text-xs font-medium text-[#1C130E] whitespace-nowrap transition-colors hover:bg-[#C6A46D]"
            >
              <span>Customize &amp; Price ({formatCurrency(suite.baseUnitPrice)}/set)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close 3D showroom preview"
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#5C4638] bg-[#2D2018] text-[#FAF7F2] transition-colors hover:border-[#B08D57]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <CardPreview3D
          suite={suite}
          foilFinish={suite.artwork.defaultFoil}
          paperStock={suite.defaultPaper}
          envelopeLiner={suite.artwork.defaultLiner}
          waxSeal={suite.artwork.defaultSeal}
          silkRibbon={suite.artwork.ribbonColor !== null}
          fullscreenMode
          onToggleFullscreen={onClose}
          stageHeightClass="h-[62vh] min-h-[390px] sm:h-[70vh]"
        />
      </div>
    </div>
  );
}
