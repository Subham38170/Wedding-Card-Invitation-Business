import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  FlipHorizontal2,
  MailOpen,
  Maximize2,
  Minimize2,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { EnvelopeLinerId, FoilFinishId, InvitationSuite, PaperStockId, WaxSealId } from '../types';
import { BUSINESS_CONFIG } from '../config/business';
import { deriveMonogram, getPresentationStageClass } from '../utils/catalogue';
import { getOptionLabel } from '../utils/pricing';
import { CardFaceContent, getFoilStyle, isDarkHex, StationeryMotifSvg, WaxSealEmblem } from './StationeryCardArtwork';

type ViewPreset = 'front' | 'angle' | 'back' | 'envelope';

export interface CardPreview3DProps {
  suite: InvitationSuite;
  foilFinish: FoilFinishId;
  paperStock: PaperStockId;
  envelopeLiner: EnvelopeLinerId;
  waxSeal: WaxSealId;
  silkRibbon: boolean;
  coupleNames?: string;
  weddingDate?: string;
  weddingTime?: string;
  venueName?: string;
  venueLocation?: string;
  rsvpDeadline?: string;
  /** Optional custom height class for homepage showroom or modal */
  stageHeightClass?: string;
  /** Renders slightly larger dark-espresso immersive gallery mode */
  fullscreenMode?: boolean;
  onToggleFullscreen?: () => void;
}

const PRESET_ANGLES: Record<ViewPreset, { rx: number; ry: number }> = {
  front: { rx: 3, ry: -6 },
  angle: { rx: 13, ry: -24 },
  back: { rx: 3, ry: 180 },
  envelope: { rx: 10, ry: 16 },
};

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.6;
const ZOOM_STEP = 0.15;

export function CardPreview3D({
  suite,
  foilFinish,
  paperStock,
  envelopeLiner,
  waxSeal,
  silkRibbon,
  coupleNames,
  weddingDate,
  weddingTime,
  venueName,
  venueLocation,
  rsvpDeadline,
  stageHeightClass,
  fullscreenMode = false,
  onToggleFullscreen,
}: CardPreview3DProps) {
  const [preset, setPreset] = useState<ViewPreset>('angle');
  const [rotation, setRotation] = useState(PRESET_ANGLES.angle);
  const [zoom, setZoom] = useState(1);
  const [autoSpin, setAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [frontImgError, setFrontImgError] = useState(false);
  const [backImgError, setBackImgError] = useState(false);
  const [localFullscreen, setLocalFullscreen] = useState(false);

  const dragStart = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const spinFrameRef = useRef<number | null>(null);

  // Reset per-suite state when user switches suite inside homepage showroom
  useEffect(() => {
    setFrontImgError(false);
    setBackImgError(false);
    setIsOpen(false);
    setPreset('angle');
    setRotation(PRESET_ANGLES.angle);
    setZoom(1);
  }, [suite.id]);

  // Gentle 360° turntable auto-rotation when enabled
  useEffect(() => {
    if (!autoSpin || isDragging) {
      if (spinFrameRef.current) cancelAnimationFrame(spinFrameRef.current);
      return;
    }
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      setRotation((prev) => ({ rx: prev.rx, ry: (prev.ry + dt * 0.028) % 360 }));
      spinFrameRef.current = requestAnimationFrame(tick);
    };
    spinFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (spinFrameRef.current) cancelAnimationFrame(spinFrameRef.current);
    };
  }, [autoSpin, isDragging]);

  // Escape closes built-in fullscreen lightbox
  useEffect(() => {
    if (!localFullscreen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setLocalFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [localFullscreen]);

  const { artwork } = suite;
  const darkCard = isDarkHex(artwork.cardBackground);
  const foil = getFoilStyle(foilFinish, darkCard);
  const linerSpec = BUSINESS_CONFIG.envelopeLiners.find((l) => l.id === envelopeLiner);
  const linerColor =
    linerSpec?.swatch && envelopeLiner !== 'none' ? linerSpec.swatch : artwork.envelopeFlapColor;
  const monogram = deriveMonogram(coupleNames || suite.sampleCouple, suite.sampleMonogram);
  const isArch = suite.foldFormat === 'Arch';
  const isFoldable = suite.foldFormat === 'Gatefold' || suite.foldFormat === 'Trifold';
  const hasBackArtwork = suite.hasBackArtwork !== false;
  const isGildedEdge = foilFinish === 'antique-gold' && !isArch;

  const useFrontImage = Boolean(suite.frontImage && !frontImgError);
  const useBackImage = Boolean(suite.backImage && !backImgError);

  const stageClass = fullscreenMode
    ? 'bg-[radial-gradient(circle_at_50%_30%,#3D2C22_0%,#211610_72%,#170F0B_100%)] border-[#4D3A2E]'
    : `${getPresentationStageClass(suite.presentationStyle)} border-[#E2D7C9]`;

  const applyPreset = (next: ViewPreset) => {
    setAutoSpin(false);
    setPreset(next);
    setRotation(PRESET_ANGLES[next]);
    if (next === 'envelope') {
      setIsOpen(true);
    }
  };

  const handleFlipToggle = () => {
    setAutoSpin(false);
    const normalized = ((rotation.ry % 360) + 360) % 360;
    const showingBack = normalized > 90 && normalized < 270;
    applyPreset(showingBack ? 'front' : 'back');
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round((prev + delta) * 100) / 100)));
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      handleZoom(e.deltaY < 0 ? 0.1 : -0.1);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // Allow clicking buttons inside the stage
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setAutoSpin(false);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      rx: rotation.rx,
      ry: rotation.ry,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setRotation({
      rx: Math.max(-45, Math.min(45, dragStart.current.rx - dy * 0.35)),
      ry: dragStart.current.ry + dx * 0.5,
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStart.current = null;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      setAutoSpin(false);
      setRotation((r) => ({ ...r, ry: r.ry - 16 }));
    }
    if (e.key === 'ArrowRight') {
      setAutoSpin(false);
      setRotation((r) => ({ ...r, ry: r.ry + 16 }));
    }
    if (e.key === 'ArrowUp') {
      setAutoSpin(false);
      setRotation((r) => ({ ...r, rx: Math.max(-40, r.rx + 10) }));
    }
    if (e.key === 'ArrowDown') {
      setAutoSpin(false);
      setRotation((r) => ({ ...r, rx: Math.min(40, r.rx - 10) }));
    }
    if (e.key === '+' || e.key === '=') handleZoom(ZOOM_STEP);
    if (e.key === '-') handleZoom(-ZOOM_STEP);
  };

  const handleFullscreenAction = () => {
    if (onToggleFullscreen) {
      onToggleFullscreen();
    } else {
      setLocalFullscreen((v) => !v);
    }
  };

  // Specular studio light & cast floor shadow track tilt angle
  const normY = ((rotation.ry % 360) + 360) % 360;
  const sinY = Math.sin((normY * Math.PI) / 180);
  const glintX = 50 + sinY * 42;
  const glintY = 48 + Math.max(-36, Math.min(36, rotation.rx * 1.1));
  const shadowOffsetX = -sinY * 26;

  // Slab edge color reflecting real 600gsm cotton or dark dyed stock
  const edgeBaseColor = darkCard ? '#262120' : '#E2D7C6';

  const stageMarkup = (inModal: boolean) => (
    <div className="flex flex-col">
      {/* Interactive 3D Showroom Stage */}
      <div
        role="region"
        tabIndex={0}
        aria-label={`Interactive 3D showroom preview of ${suite.name}. Drag or use arrow keys to rotate 360 degrees.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onWheel={handleWheel}
        data-testid={inModal ? 'card-3d-stage-fullscreen' : 'card-3d-stage'}
        className={`scene-3d relative flex w-full touch-none items-center justify-center overflow-hidden rounded-[8px] border transition-colors ${stageClass} ${
          inModal
            ? 'h-[68vh] min-h-[420px] sm:h-[74vh]'
            : stageHeightClass ?? 'h-[440px] sm:h-[530px]'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {/* Soft studio spotlight halo behind the floating invitation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: fullscreenMode || inModal
              ? 'radial-gradient(circle at 50% 44%, rgba(235, 206, 152, 0.16) 0%, rgba(0, 0, 0, 0) 58%)'
              : 'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 58%)',
          }}
        />

        {/* Top-left unobtrusive drag hint */}
        <div
          className={`pointer-events-none absolute top-4 left-4 z-30 flex items-center gap-1.5 text-[11px] font-medium ${
            fullscreenMode || inModal ? 'text-[#E7D8C3]' : 'text-[#5D4A3F]'
          }`}
        >
          <Move3d className="h-3.5 w-3.5 text-[#B08D57]" />
          <span>Drag 360°</span>
        </div>

        {/* Top-right compact stage utility controls (Zoom, Auto-Spin, Reset, Fullscreen) */}
        <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(-ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#D7C9B5] bg-[#FCFBF8]/88 text-[#2B1E17] backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#D7C9B5] bg-[#FCFBF8]/88 text-[#2B1E17] backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            aria-label={autoSpin ? 'Pause 360 degree rotation' : 'Start 360 degree rotation'}
            className={`flex h-8 items-center gap-1 rounded-[4px] border px-2.5 text-[11px] font-medium backdrop-blur-sm transition-colors ${
              autoSpin
                ? 'border-[#2B1E17] bg-[#2B1E17] text-[#FAF7F2]'
                : 'border-[#D7C9B5] bg-[#FCFBF8]/88 text-[#2B1E17] hover:bg-white'
            }`}
          >
            {autoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span className="hidden sm:inline">{autoSpin ? 'Pause' : 'Spin'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setZoom(1);
              applyPreset('angle');
              setIsOpen(false);
            }}
            aria-label="Reset 3D view"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#D7C9B5] bg-[#FCFBF8]/88 text-[#2B1E17] backdrop-blur-sm transition-colors hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={inModal ? () => setLocalFullscreen(false) : handleFullscreenAction}
            aria-label={inModal || fullscreenMode ? 'Exit fullscreen preview' : 'Open fullscreen 3D preview'}
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#D7C9B5] bg-[#FCFBF8]/88 text-[#2B1E17] backdrop-blur-sm transition-colors hover:bg-white"
          >
            {inModal || fullscreenMode ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Realistic Grounded Cast Shadow beneath floating card */}
        <motion.div
          aria-hidden="true"
          animate={{
            x: shadowOffsetX,
            scaleX: Math.max(0.45, Math.abs(Math.cos((normY * Math.PI) / 180)) * zoom),
            opacity: fullscreenMode || inModal ? 0.52 : 0.28,
          }}
          transition={isDragging ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20 }}
          className="pointer-events-none absolute bottom-12 h-7 w-[250px] rounded-full bg-[#2B1E17] blur-xl sm:bottom-14 sm:w-[290px]"
        />

        {/* Zoom + Gentle Floating wrapper */}
        <motion.div
          animate={{ scale: zoom }}
          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
          className={`preserve-3d ${!isDragging && !autoSpin ? 'animate-showroom-float' : ''}`}
        >
          {/* 3D Rotatable Card or Envelope Assembly */}
          <motion.div
            animate={{
              rotateX: rotation.rx,
              rotateY: rotation.ry,
            }}
            transition={
              isDragging || autoSpin
                ? { duration: 0 }
                : { type: 'spring', stiffness: 125, damping: 18, mass: 0.72 }
            }
            className="preserve-3d relative flex items-center justify-center"
          >
            {preset === 'envelope' ? (
              /* 3D Envelope Reveal View */
              <div className="preserve-3d relative h-[230px] w-[320px] sm:h-[260px] sm:w-[362px]">
                {/* Back body of envelope */}
                <div
                  style={{
                    backgroundColor: artwork.envelopeColor,
                    boxShadow: '0 28px 54px -18px rgba(43,30,23,0.32)',
                  }}
                  className="paper-grain absolute inset-0 rounded-[4px] border border-black/10"
                />

                {/* Inner Envelope Liner (revealed when flap opens) */}
                <div
                  style={{
                    background:
                      envelopeLiner === 'botanical-engraved'
                        ? 'linear-gradient(145deg, #F6F4EE 0%, #EAE5D9 100%)'
                        : linerColor,
                  }}
                  className="absolute inset-x-3 top-2 bottom-4 overflow-hidden rounded-[2px]"
                >
                  {envelopeLiner === 'botanical-engraved' && (
                    <div className="flex h-full items-start justify-center pt-5 opacity-60">
                      <StationeryMotifSvg motif="olive" color="#52604D" className="h-12 w-40" />
                    </div>
                  )}
                </div>

                {/* Sliding Invitation Card inside envelope */}
                <motion.div
                  animate={{
                    y: isOpen ? -108 : -6,
                    z: isOpen ? 22 : 2,
                  }}
                  transition={{ type: 'spring', stiffness: 90, damping: 17 }}
                  className="absolute top-4 left-1/2 h-[292px] w-[224px] -translate-x-1/2 sm:h-[322px] sm:w-[248px]"
                  style={{
                    boxShadow: '0 18px 34px -12px rgba(43,30,23,0.28)',
                  }}
                >
                  {useFrontImage ? (
                    <img
                      src={suite.frontImage}
                      alt={suite.name}
                      onError={() => setFrontImgError(true)}
                      className="h-full w-full rounded-[3px] object-contain bg-white"
                    />
                  ) : (
                    <CardFaceContent
                      suite={suite}
                      foilFinish={foilFinish}
                      coupleNames={coupleNames}
                      weddingDate={weddingDate}
                      weddingTime={weddingTime}
                      venueName={venueName}
                      venueLocation={venueLocation}
                      compact
                    />
                  )}
                </motion.div>

                {/* Lower envelope pocket */}
                <div
                  style={{
                    background: `linear-gradient(180deg, ${artwork.envelopeColor} 0%, ${artwork.envelopeFlapColor} 100%)`,
                    clipPath: 'polygon(0 0, 50% 42%, 100% 0, 100% 100%, 0 100%)',
                  }}
                  className="absolute inset-0 z-10 rounded-b-[4px] border-t border-black/5"
                />

                {/* Envelope calligraphy label */}
                <div className="pointer-events-none absolute inset-x-0 bottom-7 z-20 text-center">
                  <p className="font-serif text-base italic tracking-[0.02em] text-[#3B2C22]">
                    {coupleNames || suite.sampleCouple}
                  </p>
                  <p className="mt-0.5 font-sans text-[9px] tracking-[0.16em] uppercase text-[#7C685C]">
                    {venueLocation || suite.sampleLocation}
                  </p>
                </div>

                {/* Hinged Top Flap */}
                <motion.div
                  animate={{ rotateX: isOpen ? 168 : 0 }}
                  transition={{ type: 'spring', stiffness: 82, damping: 15 }}
                  style={{
                    transformOrigin: 'top center',
                    backgroundColor: isOpen ? linerColor : artwork.envelopeFlapColor,
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    zIndex: isOpen ? 1 : 25,
                  }}
                  className="absolute inset-x-0 top-0 h-[56%] shadow-sm"
                />

                {/* Center Wax Seal on closed envelope */}
                {!isOpen && waxSeal !== 'none' && (
                  <div className="absolute top-[52%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
                    <WaxSealEmblem sealId={waxSeal} monogram={monogram} size={42} />
                  </div>
                )}
              </div>
            ) : (
              /* Main Physical 3D Card Slab (with realistic thickness on all sides) */
              <div
                className={`preserve-3d relative ${
                  inModal
                    ? 'h-[395px] w-[285px] sm:h-[468px] sm:w-[338px]'
                    : 'h-[348px] w-[252px] sm:h-[404px] sm:w-[292px]'
                } ${isArch ? 'arch-card' : ''}`}
              >
                {/* FRONT FACE */}
                <div
                  style={{ transform: 'translateZ(4px)' }}
                  className={`backface-hidden deckle-edge absolute inset-0 overflow-hidden ${
                    isArch ? 'arch-card' : 'rounded-[4px]'
                  }`}
                >
                  {useFrontImage ? (
                    <div
                      style={{ backgroundColor: artwork.cardBackground }}
                      className="flex h-full w-full items-center justify-center p-2"
                    >
                      <img
                        src={suite.frontImage}
                        alt={`${suite.name} front`}
                        onError={() => setFrontImgError(true)}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <CardFaceContent
                      suite={suite}
                      foilFinish={foilFinish}
                      coupleNames={coupleNames}
                      weddingDate={weddingDate}
                      weddingTime={weddingTime}
                      venueName={venueName}
                      venueLocation={venueLocation}
                      waxSeal={waxSeal}
                      showRibbon={silkRibbon}
                      showVellum={paperStock === 'vellum-layered' || artwork.hasVellumWrap}
                    />
                  )}

                  {/* Dynamic metallic light sheen responding to tilt angle */}
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(circle at ${glintX}% ${glintY}%, rgba(255,249,232,0.32) 0%, rgba(255,255,255,0) 56%)`,
                      mixBlendMode: darkCard ? 'screen' : 'soft-light',
                    }}
                    className="pointer-events-none absolute inset-0 z-30"
                  />

                  {/* Gatefold hinged double-doors */}
                  {suite.foldFormat === 'Gatefold' && (
                    <>
                      <motion.div
                        animate={{ rotateY: isOpen ? -148 : 0 }}
                        transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                        style={{
                          transformOrigin: 'left center',
                          backgroundColor: artwork.cardSecondaryBg,
                        }}
                        className="paper-grain absolute inset-y-0 left-0 z-30 flex w-1/2 items-center justify-end border-r border-black/10 pr-2.5 shadow-md"
                      >
                        <span
                          className="font-serif text-3xl tracking-wide opacity-50"
                          style={{ color: foil.stroke }}
                        >
                          {monogram.split('&')[0]?.trim()}
                        </span>
                      </motion.div>
                      <motion.div
                        animate={{ rotateY: isOpen ? 148 : 0 }}
                        transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                        style={{
                          transformOrigin: 'right center',
                          backgroundColor: artwork.cardSecondaryBg,
                        }}
                        className="paper-grain absolute inset-y-0 right-0 z-30 flex w-1/2 items-center justify-start border-l border-black/10 pl-2.5 shadow-md"
                      >
                        <span
                          className="font-serif text-3xl tracking-wide opacity-50"
                          style={{ color: foil.stroke }}
                        >
                          {monogram.split('&')[1]?.trim()}
                        </span>
                      </motion.div>
                    </>
                  )}

                  {/* Trifold front wing */}
                  {suite.foldFormat === 'Trifold' && (
                    <motion.div
                      animate={{ rotateY: isOpen ? -136 : 0 }}
                      transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                      style={{
                        transformOrigin: 'left center',
                        backgroundColor: artwork.cardSecondaryBg,
                      }}
                      className="paper-grain absolute inset-y-0 left-0 z-30 flex w-[92%] flex-col items-center justify-center border-r border-black/10 px-6 text-center shadow-lg"
                    >
                      <p className="font-sans text-[8.5px] tracking-[0.2em] uppercase text-[#7C685C]">
                        Weekend Celebration
                      </p>
                      <p className="mt-3 font-serif text-3xl text-[#2B1E17]">{monogram}</p>
                      <div className="my-3 h-px w-10 bg-[#B08D57]/60" />
                      <p className="font-serif text-xs italic text-[#5D4A3F]">
                        Open panel to reveal ceremony, itinerary &amp; reply details
                      </p>
                    </motion.div>
                  )}
                </div>

                {/* Physical Multi-Layer Slab Edges (600gsm cotton or gilded gold bevel) */}
                {!isArch && (
                  <>
                    {/* Right Edge */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundColor: edgeBaseColor,
                        width: '8px',
                        right: '-4px',
                        transform: 'rotateY(90deg)',
                      }}
                      className={`absolute inset-y-0 ${isGildedEdge ? 'gilded-edge-gold' : ''}`}
                    />
                    {/* Left Edge */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundColor: edgeBaseColor,
                        width: '8px',
                        left: '-4px',
                        transform: 'rotateY(-90deg)',
                      }}
                      className={`absolute inset-y-0 ${isGildedEdge ? 'gilded-edge-gold' : ''}`}
                    />
                    {/* Top Edge */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundColor: edgeBaseColor,
                        height: '8px',
                        top: '-4px',
                        transform: 'rotateX(90deg)',
                      }}
                      className={`absolute inset-x-0 ${isGildedEdge ? 'gilded-edge-gold' : ''}`}
                    />
                    {/* Bottom Edge */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundColor: edgeBaseColor,
                        height: '8px',
                        bottom: '-4px',
                        transform: 'rotateX(-90deg)',
                      }}
                      className={`absolute inset-x-0 ${isGildedEdge ? 'gilded-edge-gold' : ''}`}
                    />
                  </>
                )}

                {/* BACK FACE (Supports uploaded backImage, crafted two-sided back, OR authentic unprinted back) */}
                <div
                  style={{
                    transform: 'rotateY(180deg) translateZ(4px)',
                    backgroundColor: hasBackArtwork ? artwork.cardSecondaryBg : artwork.cardBackground,
                  }}
                  className={`backface-hidden deckle-edge paper-grain absolute inset-0 flex flex-col items-center justify-between overflow-hidden p-7 text-center ${
                    isArch ? 'arch-card' : 'rounded-[4px]'
                  }`}
                >
                  {useBackImage ? (
                    <img
                      src={suite.backImage}
                      alt={`${suite.name} back`}
                      onError={() => setBackImgError(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : hasBackArtwork ? (
                    <>
                      <div className="flex flex-col items-center pt-6">
                        <StationeryMotifSvg motif={artwork.motif} color="#B08D57" className="mb-3 h-6 w-24" />
                        <p className="font-sans text-[9px] tracking-[0.18em] uppercase text-[#7C685C]">
                          Kindly Respond
                        </p>
                      </div>

                      <div className="my-auto flex flex-col items-center">
                        <p className="font-serif text-4xl font-medium tracking-[0.08em] text-[#2B1E17]">
                          {monogram}
                        </p>
                        <div className="my-4 h-px w-12 bg-[#B08D57]/45" />
                        <p className="font-serif text-sm italic text-[#5D4A3F]">
                          Reply by {rsvpDeadline || suite.sampleRsvpDate}
                        </p>
                        <p className="mt-2 font-sans text-[10px] tracking-[0.1em] uppercase text-[#7C685C]">
                          {venueLocation || suite.sampleLocation}
                        </p>
                      </div>

                      <div className="flex flex-col items-center gap-2 pb-2">
                        {waxSeal !== 'none' && (
                          <WaxSealEmblem sealId={waxSeal} monogram={monogram} size={32} />
                        )}
                        <p className="font-sans text-[8px] tracking-[0.2em] uppercase text-[#7C685C]">
                          {BUSINESS_CONFIG.brandName} · {suite.collectionCode}
                        </p>
                      </div>
                    </>
                  ) : (
                    /* Authentic single-sided cotton reverse face — zero invented artwork */
                    <div className="flex h-full w-full flex-col items-center justify-center px-6">
                      <p
                        className="font-serif text-lg italic"
                        style={{ color: darkCard ? 'rgba(244,238,228,0.68)' : '#7C685C' }}
                      >
                        Single-sided sample
                      </p>
                      <div
                        className="my-3 h-px w-10"
                        style={{
                          backgroundColor: darkCard ? 'rgba(244,238,228,0.25)' : 'rgba(176,141,87,0.4)',
                        }}
                      />
                      <p
                        className="max-w-[180px] text-[11px] leading-relaxed"
                        style={{ color: darkCard ? 'rgba(244,238,228,0.52)' : '#8A7568' }}
                      >
                        Unprinted {getOptionLabel('paper', paperStock)} reverse finish
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Quiet inline material & zoom caption at bottom of stage */}
        <div
          className={`pointer-events-none absolute inset-x-4 bottom-3.5 z-30 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] ${
            fullscreenMode || inModal ? 'text-[#E7D8C3]/85' : 'text-[#5D4A3F]'
          }`}
        >
          <span>{getOptionLabel('paper', paperStock)}</span>
          <span aria-hidden="true">·</span>
          <span>{getOptionLabel('foil', foilFinish)}</span>
          <span aria-hidden="true">·</span>
          <span>{suite.dimensionsMm}</span>
          {zoom !== 1 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
            </>
          )}
        </div>
      </div>

      {/* View Controls Row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className={`flex flex-wrap items-center gap-1 rounded-[5px] border p-1 ${
            fullscreenMode || inModal
              ? 'border-[#4D3A2E] bg-[#2D2018]'
              : 'border-[#E2D7C9] bg-[#F3ECE2]'
          }`}
        >
          {(
            [
              { id: 'front', label: 'Front' },
              { id: 'angle', label: '3D Angle' },
              { id: 'back', label: hasBackArtwork ? 'Back' : 'Reverse' },
              { id: 'envelope', label: 'Envelope' },
            ] as const
          ).map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => applyPreset(item.id)}
                className={`rounded-[4px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-[#2B1E17] shadow-sm'
                    : fullscreenMode || inModal
                      ? 'text-[#D7C4AE] hover:text-white'
                      : 'text-[#5D4A3F] hover:text-[#2B1E17]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFlipToggle}
            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              fullscreenMode || inModal
                ? 'border-[#B08D57] text-[#F4ECE0] hover:bg-[#B08D57] hover:text-[#1F150F]'
                : 'border-[#CEBFA9] bg-white text-[#2B1E17] hover:border-[#2B1E17]'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Flip</span>
          </button>

          {(isFoldable || preset === 'envelope') && (
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#2B1E17] bg-[#2B1E17] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] whitespace-nowrap transition-colors hover:bg-[#3F2E24]"
            >
              {preset === 'envelope' ? (
                <MailOpen className="h-3.5 w-3.5" />
              ) : (
                <BookOpen className="h-3.5 w-3.5" />
              )}
              <span>
                {preset === 'envelope'
                  ? isOpen
                    ? 'Tuck Card In'
                    : 'Open Envelope'
                  : isOpen
                    ? 'Close Panels'
                    : 'Open Panels'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {stageMarkup(false)}

      {/* Built-in Fullscreen Showroom Lightbox Modal */}
      {localFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen 3D showroom preview for ${suite.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18100C]/92 p-4 backdrop-blur-md sm:p-8"
        >
          <div className="w-full max-w-5xl">
            <div className="mb-3 flex items-center justify-between gap-4 text-[#F3ECE2]">
              <div>
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#C9A86A]">
                  {suite.collectionCode} · {suite.category}
                </p>
                <h2 className="font-serif text-2xl font-medium sm:text-3xl">{suite.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setLocalFullscreen(false)}
                className="rounded-[4px] border border-[#5C4638] bg-[#2D2018] px-4 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-[#B08D57]"
              >
                Close (Esc)
              </button>
            </div>
            {stageMarkup(true)}
          </div>
        </div>
      )}
    </>
  );
}
