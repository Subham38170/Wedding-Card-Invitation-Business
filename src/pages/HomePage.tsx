import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Mail, MessageCircle, Move3d } from 'lucide-react';
import type { InvitationSuite } from '../types';
import { BUSINESS_CONFIG } from '../config/business';
import { CATALOGUE, getFeaturedSuites, getPopularSuites } from '../utils/catalogue';
import { formatCurrency } from '../utils/pricing';
import { buildMailtoUrl, buildSupportWhatsAppUrl } from '../utils/whatsapp';
import { SuiteCard } from '../components/SuiteCard';
import { CardFaceContent, WaxSealEmblem } from '../components/StationeryCardArtwork';
import { CardPreview3D } from '../components/CardPreview3D';
import { ShowroomLightbox } from '../components/ShowroomLightbox';

export function HomePage() {
  const featured = getFeaturedSuites(CATALOGUE);
  const popular = getPopularSuites(CATALOGUE, 3);
  const showroomSuites = [CATALOGUE[0], CATALOGUE[1], CATALOGUE[4], CATALOGUE[2]]; // Arch, Botanical Vellum, Gatefold, Oxblood

  const flagship = CATALOGUE[0];
  const botanical = CATALOGUE[1];
  const burgundy = CATALOGUE[2];

  const [tilt, setTilt] = useState({ rx: 6, ry: -10 });
  const [activeShowroomId, setActiveShowroomId] = useState(showroomSuites[0].id);
  const [lightboxSuite, setLightboxSuite] = useState<InvitationSuite | null>(null);

  const activeShowroomSuite =
    showroomSuites.find((s) => s.id === activeShowroomId) ?? showroomSuites[0];

  const handleHeroMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 12, ry: px * 16 });
  };

  return (
    <div>
      {/* 1. Luxury Boutique Hero Section */}
      <section className="mx-auto max-w-[1260px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#876634]">
              Private Digital Showroom
            </p>
            <h1
              className="mt-4 font-serif text-[clamp(2.75rem,4.6vw,4.25rem)] leading-[1.03] font-medium tracking-[-0.015em] text-[#2B1E17]"
              style={{ textWrap: 'balance' }}
            >
              Timeless wedding invitations, experienced in 3D
            </h1>
            <p className="mt-5 max-w-md text-[15.5px] leading-[1.68] text-[#5D4A3F]">
              Step inside the VOWELLE showroom to hold heirloom cotton suites, metallic champagne foil, wax seals, and folding folios from every angle—then receive an instant quotation straight to WhatsApp.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 rounded-[4px] bg-[#2B1E17] px-6 py-3 text-sm font-medium text-[#FAF7F2] whitespace-nowrap transition-colors hover:bg-[#412F25]"
              >
                <span>Explore Showroom</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#interactive-3d"
                className="inline-flex items-center gap-1.5 border-b border-[#B08D57] pb-0.5 text-sm font-medium text-[#2B1E17] whitespace-nowrap transition-colors hover:text-[#876634]"
              >
                <Move3d className="h-4 w-4 text-[#B08D57]" />
                <span>Live 3D Preview</span>
              </a>
            </div>
          </div>

          {/* Right Layered Physical Showroom Composition */}
          <div className="lg:col-span-7">
            <div
              onMouseMove={handleHeroMove}
              onMouseLeave={() => setTilt({ rx: 6, ry: -10 })}
              className="stage-blush-linen scene-3d relative flex h-[410px] w-full items-center justify-center overflow-hidden rounded-[10px] border border-[#E2D7C9] sm:h-[500px] lg:h-full lg:min-h-[490px]"
            >
              {/* Soft boutique spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 48% 36%, rgba(255,253,249,0.75) 0%, rgba(241,229,227,0) 60%)',
                }}
              />

              <motion.div
                animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
                transition={{ type: 'spring', stiffness: 85, damping: 18, mass: 0.8 }}
                className="preserve-3d relative flex h-full w-full items-center justify-center"
              >
                {/* Left botanical sample */}
                <div
                  style={{ transform: 'translate3d(-120px, 28px, -32px) rotate(-11deg)' }}
                  className="deckle-edge absolute hidden h-[270px] w-[192px] overflow-hidden rounded-[4px] sm:block lg:h-[300px] lg:w-[214px]"
                >
                  <CardFaceContent
                    suite={botanical}
                    foilFinish={botanical.artwork.defaultFoil}
                    waxSeal={botanical.artwork.defaultSeal}
                    showRibbon
                    showVellum
                    compact
                  />
                </div>

                {/* Right burgundy sample */}
                <div
                  style={{ transform: 'translate3d(130px, 20px, -20px) rotate(9deg)' }}
                  className="deckle-edge absolute hidden h-[270px] w-[192px] overflow-hidden rounded-[4px] sm:block lg:h-[300px] lg:w-[214px]"
                >
                  <CardFaceContent
                    suite={burgundy}
                    foilFinish={burgundy.artwork.defaultFoil}
                    waxSeal={burgundy.artwork.defaultSeal}
                    showRibbon={false}
                    compact
                  />
                </div>

                {/* Open pearl envelope behind flagship card */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: 'translate3d(42px, -18px, -10px) rotate(6deg)',
                    backgroundColor: flagship.artwork.envelopeColor,
                  }}
                  className="paper-grain absolute h-[240px] w-[296px] rounded-[4px] border border-black/8 shadow-lg sm:h-[268px] sm:w-[330px]"
                >
                  <div
                    className="h-[52%] w-full border-b border-black/8"
                    style={{
                      backgroundColor: '#E8D9BF',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    }}
                  />
                </div>

                {/* Center Flagship Arch Invitation */}
                <div
                  style={{ transform: 'translate3d(-10px, 6px, 34px) rotate(-2deg)' }}
                  className="deckle-edge arch-card relative z-20 h-[318px] w-[228px] overflow-hidden sm:h-[364px] sm:w-[260px]"
                >
                  <CardFaceContent suite={flagship} foilFinish="antique-gold" waxSeal="none" />
                </div>

                {/* Loose brass wax seal accent beside card corner */}
                <div
                  style={{ transform: 'translate3d(118px, 142px, 50px) rotate(12deg)' }}
                  className="absolute z-30 hidden sm:block"
                >
                  <WaxSealEmblem sealId="antique-bronze" monogram="C & A" size={46} />
                </div>
              </motion.div>

              <button
                type="button"
                onClick={() => setLightboxSuite(flagship)}
                className="absolute right-4 bottom-4 z-30 inline-flex items-center gap-1.5 rounded-[4px] border border-[#CEBFA9] bg-[#FCFBF8]/92 px-3.5 py-2 text-xs font-medium text-[#2B1E17] backdrop-blur-sm transition-colors hover:bg-[#2B1E17] hover:text-[#FAF7F2]"
              >
                <Move3d className="h-3.5 w-3.5 text-[#B08D57]" />
                <span>Inspect {flagship.name} in 3D</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quiet atelier assurance strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#E2D7C9] py-6 sm:grid-cols-4">
          <div>
            <p className="font-mono text-lg font-medium text-[#2B1E17] tabular-nums">600 gsm</p>
            <p className="mt-1 text-xs text-[#7C685C]">Double-thick archival cotton</p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-[#2B1E17] tabular-nums">360° 3D</p>
            <p className="mt-1 text-xs text-[#7C685C]">Rotate, flip, zoom &amp; unfold</p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-[#2B1E17] tabular-nums">{CATALOGUE.length} Samples</p>
            <p className="mt-1 text-xs text-[#7C685C]">Flat, arch, gatefold &amp; trifold</p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-[#2B1E17] tabular-nums">Instant PDF</p>
            <p className="mt-1 text-xs text-[#7C685C]">Transparent quote &amp; WhatsApp order</p>
          </div>
        </div>
      </section>

      {/* 2. Large Featured Invitation Showcase (2x2 Gallery Rhythm) */}
      <section className="mx-auto max-w-[1260px] px-5 py-8 sm:px-8 sm:py-14">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2D7C9] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#876634]">
              Curated Showcase
            </p>
            <h2 className="mt-1 font-serif text-[clamp(2rem,3.2vw,2.75rem)] leading-tight font-medium text-[#2B1E17]">
              Featured Invitation Collection
            </h2>
          </div>
          <Link
            to="/collection"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2B1E17] whitespace-nowrap transition-colors hover:text-[#876634]"
          >
            <span>Browse all {CATALOGUE.length} samples</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {featured.map((suite, idx) => (
            <SuiteCard
              key={suite.id}
              suite={suite}
              index={idx}
              large
              onPreview3D={setLightboxSuite}
            />
          ))}
        </div>
      </section>

      {/* 3. Dedicated Interactive 3D Preview Showroom Section */}
      <section
        id="interactive-3d"
        className="mt-16 border-y border-[#E2D7C9] bg-[#F3ECE2]/65"
      >
        <div className="mx-auto max-w-[1260px] px-5 py-16 sm:px-8 sm:py-22">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left copy + interactive sample switcher */}
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#876634]">
                Interactive Experience
              </p>
              <h2 className="mt-2 font-serif text-[clamp(2rem,3vw,2.65rem)] leading-[1.08] font-medium text-[#2B1E17]">
                Hold every sample in 3D before you print
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#5D4A3F]">
                Drag to orbit 360°, inspect real card thickness and metallic foil sheen, flip to the reverse face, open gatefold doors or envelopes, zoom in, or step into full-screen gallery view.
              </p>

              {/* Sample Switcher List */}
              <div className="mt-7 divide-y divide-[#DFD3C2] border-y border-[#DFD3C2]">
                {showroomSuites.map((item) => {
                  const active = item.id === activeShowroomSuite.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveShowroomId(item.id)}
                      className={`flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors ${
                        active ? 'text-[#2B1E17]' : 'text-[#7C685C] hover:text-[#2B1E17]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className={`font-serif text-xl ${active ? 'font-semibold' : 'font-medium'}`}>
                          {item.name}
                        </p>
                        <p className="text-[11.5px] text-[#7C685C]">
                          {item.collectionCode} · {item.foldFormat} · {item.category}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs tabular-nums whitespace-nowrap ${
                          active ? 'font-medium text-[#876634]' : 'text-[#8C786C]'
                        }`}
                      >
                        {formatCurrency(item.baseUnitPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={`/design/${activeShowroomSuite.slug}`}
                  className="inline-flex items-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] whitespace-nowrap transition-colors hover:bg-[#412F25]"
                >
                  <span>Customize &amp; Calculate Price</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Live 3D Stage */}
            <div className="lg:col-span-8">
              <CardPreview3D
                suite={activeShowroomSuite}
                foilFinish={activeShowroomSuite.artwork.defaultFoil}
                paperStock={activeShowroomSuite.defaultPaper}
                envelopeLiner={activeShowroomSuite.artwork.defaultLiner}
                waxSeal={activeShowroomSuite.artwork.defaultSeal}
                silkRibbon={activeShowroomSuite.artwork.ribbonColor !== null}
                stageHeightClass="h-[430px] sm:h-[520px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Popular Designs Row */}
      <section className="mx-auto max-w-[1260px] px-5 pt-16 pb-6 sm:px-8 sm:pt-20">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2D7C9] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#9E6B67]">
              Most Requested
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.9rem,3vw,2.5rem)] leading-tight font-medium text-[#2B1E17]">
              Popular Designs
            </h2>
          </div>
          <Link
            to="/order"
            className="text-sm font-medium text-[#2B1E17] underline decoration-[#CEBFA9] underline-offset-4 transition-colors hover:text-[#876634]"
          >
            Calculate a quote
          </Link>
        </div>

        <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((suite, idx) => (
            <SuiteCard
              key={suite.id}
              suite={suite}
              index={idx}
              onPreview3D={setLightboxSuite}
            />
          ))}
        </div>
      </section>

      {/* 5. Simple Concierge Support Section */}
      <section className="mx-auto max-w-[1260px] px-5 pt-16 sm:px-8 sm:pt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[8px] border border-[#E2D7C9] bg-[#FCFBF8] p-8 sm:flex-row sm:items-center sm:p-11">
          <div className="max-w-lg">
            <h2 className="font-serif text-3xl font-medium text-[#2B1E17]">
              Would you like to see a sample in person?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5D4A3F]">
              Message our concierge on WhatsApp or by email for physical cotton paper swatches, custom wording advice, or tailored suite quotes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildSupportWhatsAppUrl('wedding invitation showroom sample inquiry')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] whitespace-nowrap transition-colors hover:bg-[#412F25]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={buildMailtoUrl(`${BUSINESS_CONFIG.brandName} — Sample Inquiry`)}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#CEBFA9] bg-white px-5 py-2.5 text-sm font-medium text-[#2B1E17] whitespace-nowrap transition-colors hover:border-[#2B1E17]"
            >
              <Mail className="h-4 w-4" />
              <span>Email Studio</span>
            </a>
          </div>
        </div>
      </section>

      {/* Fullscreen Showroom Lightbox Modal */}
      <ShowroomLightbox suite={lightboxSuite} onClose={() => setLightboxSuite(null)} />
    </div>
  );
}
