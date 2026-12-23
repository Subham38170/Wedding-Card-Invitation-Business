import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import type { CardCategory, FoilFinishId, FoldFormat, InvitationSuite } from '../types';
import {
  CATALOGUE,
  CATEGORIES,
  FOLD_FORMATS,
  filterAndSortSuites,
  type SortOption,
} from '../utils/catalogue';
import { SuiteCard } from '../components/SuiteCard';
import { ShowroomLightbox } from '../components/ShowroomLightbox';

export function CollectionPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CardCategory | 'All'>('All');
  const [foldFormat, setFoldFormat] = useState<FoldFormat | 'All'>('All');
  const [foilFinish, setFoilFinish] = useState<FoilFinishId | 'All'>('All');
  const [sort, setSort] = useState<SortOption>('featured');
  const [lightboxSuite, setLightboxSuite] = useState<InvitationSuite | null>(null);

  const results = useMemo(
    () => filterAndSortSuites(CATALOGUE, { search, category, foldFormat, foilFinish, sort }),
    [search, category, foldFormat, foilFinish, sort]
  );

  const hasActiveFilters =
    search.trim() !== '' || category !== 'All' || foldFormat !== 'All' || foilFinish !== 'All';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setFoldFormat('All');
    setFoilFinish('All');
    setSort('featured');
  };

  return (
    <div className="mx-auto max-w-[1260px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14">
      {/* Header */}
      <div className="border-b border-[#E2D7C9] pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#876634]">
          Sample Showroom Collection
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.3rem,3.8vw,3.35rem)] leading-tight font-medium text-[#2B1E17]">
          Invitation Collection
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#5D4A3F]">
          Select any sample to inspect it instantly in 3D, or open its design studio to adjust paper stock, metallic foil finish, quantities, and download your quotation.
        </p>
      </div>

      {/* Interactive Search & Filter Controls */}
      <div className="mt-7 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C685C]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sample name, code, or style..."
              aria-label="Search wedding invitation samples"
              className="h-10 w-full rounded-[4px] border border-[#D8CBB8] bg-[#FCFBF8] pr-9 pl-10 text-sm text-[#2B1E17] placeholder:text-[#8E7A6E] focus:border-[#B08D57] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#7C685C] hover:text-[#2B1E17]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[#5D4A3F]">
              <span className="whitespace-nowrap">Format</span>
              <select
                value={foldFormat}
                onChange={(e) => setFoldFormat(e.target.value as FoldFormat | 'All')}
                className="h-10 rounded-[4px] border border-[#D8CBB8] bg-[#FCFBF8] px-3 text-sm text-[#2B1E17] focus:border-[#B08D57] focus:outline-none"
              >
                {FOLD_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt === 'All' ? 'All formats' : fmt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#5D4A3F]">
              <span className="whitespace-nowrap">Finish</span>
              <select
                value={foilFinish}
                onChange={(e) => setFoilFinish(e.target.value as FoilFinishId | 'All')}
                className="h-10 rounded-[4px] border border-[#D8CBB8] bg-[#FCFBF8] px-3 text-sm text-[#2B1E17] focus:border-[#B08D57] focus:outline-none"
              >
                <option value="All">All finishes</option>
                {BUSINESS_CONFIG.foilFinishes.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#5D4A3F]">
              <span className="whitespace-nowrap">Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-10 rounded-[4px] border border-[#D8CBB8] bg-[#FCFBF8] px-3 text-sm text-[#2B1E17] focus:border-[#B08D57] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Starting rate: Low to High</option>
                <option value="price-desc">Starting rate: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2D7C9] pb-4">
          <div className="flex flex-wrap items-center gap-1 rounded-[5px] bg-[#F3ECE2] p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-[4px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-white text-[#2B1E17] shadow-sm'
                    : 'text-[#5D4A3F] hover:text-[#2B1E17]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#7C685C]">
            <span className="tabular-nums">
              Showing {results.length} of {CATALOGUE.length} samples
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#2B1E17] underline decoration-[#B08D57] underline-offset-4 hover:text-[#876634]"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {results.length > 0 ? (
        <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((suite, idx) => (
            <SuiteCard
              key={suite.id}
              suite={suite}
              index={idx}
              onPreview3D={setLightboxSuite}
            />
          ))}
        </div>
      ) : (
        <div className="mt-14 rounded-[8px] border border-[#E2D7C9] bg-[#FCFBF8] px-6 py-16 text-center">
          <p className="font-serif text-2xl text-[#2B1E17]">No samples match your selection</p>
          <p className="mt-2 text-sm text-[#5D4A3F]">
            Try broadening your search keyword or clearing one of the filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-[4px] bg-[#2B1E17] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#412F25]"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Owner local catalogue management hint (concise, honest) */}
      <p className="mt-14 border-t border-[#E2D7C9] pt-6 text-xs text-[#7C685C]">
        Showroom samples are managed locally through <span className="font-mono text-[#5D4A3F]">src/data/catalogue.json</span> (add front/back image paths, update names, codes, categories, or featured flags).
      </p>

      <ShowroomLightbox suite={lightboxSuite} onClose={() => setLightboxSuite(null)} />
    </div>
  );
}
