import catalogueData from '../data/catalogue.json';
import type { CardCategory, FoilFinishId, FoldFormat, InvitationSuite } from '../types';

export const CATALOGUE: InvitationSuite[] = catalogueData as InvitationSuite[];

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface CatalogueFilterCriteria {
  search: string;
  category: CardCategory | 'All';
  foldFormat: FoldFormat | 'All';
  foilFinish: FoilFinishId | 'All';
  sort: SortOption;
}

export const CATEGORIES: Array<CardCategory | 'All'> = [
  'All',
  'Architectural',
  'Botanical',
  'Heirloom',
  'Editorial',
  'Archival',
];

export const FOLD_FORMATS: Array<FoldFormat | 'All'> = ['All', 'Flat', 'Arch', 'Gatefold', 'Trifold'];

export function getSuiteBySlug(slug: string | undefined, suites: InvitationSuite[] = CATALOGUE): InvitationSuite | undefined {
  if (!slug) return undefined;
  return suites.find((s) => s.slug === slug);
}

export function getSuiteById(id: string | undefined, suites: InvitationSuite[] = CATALOGUE): InvitationSuite | undefined {
  if (!id) return undefined;
  return suites.find((s) => s.id === id);
}

export function getFeaturedSuites(suites: InvitationSuite[] = CATALOGUE): InvitationSuite[] {
  return suites.filter((s) => s.featured);
}

export function getPopularSuites(suites: InvitationSuite[] = CATALOGUE, limit = 3): InvitationSuite[] {
  const flagged = suites.filter((s) => s.popular);
  return (flagged.length > 0 ? flagged : suites).slice(0, limit);
}

export function getPresentationStageClass(style?: InvitationSuite['presentationStyle']): string {
  switch (style) {
    case 'velvet-cream':
      return 'stage-velvet-cream';
    case 'blush-linen':
      return 'stage-blush-linen';
    case 'walnut-shadow':
      return 'stage-walnut-shadow';
    case 'pearl-arch':
      return 'stage-pearl-arch';
    case 'travertine':
    default:
      return 'stage-travertine';
  }
}

export function getRelatedSuites(current: InvitationSuite, limit = 3, suites: InvitationSuite[] = CATALOGUE): InvitationSuite[] {
  return suites
    .filter((s) => s.id !== current.id)
    .sort((a, b) => {
      const aMatch = (a.category === current.category ? 2 : 0) + (a.foldFormat === current.foldFormat ? 1 : 0);
      const bMatch = (b.category === current.category ? 2 : 0) + (b.foldFormat === current.foldFormat ? 1 : 0);
      return bMatch - aMatch;
    })
    .slice(0, limit);
}

export function filterAndSortSuites(
  suites: InvitationSuite[],
  criteria: CatalogueFilterCriteria
): InvitationSuite[] {
  const query = criteria.search.trim().toLowerCase();

  const filtered = suites.filter((suite) => {
    if (criteria.category !== 'All' && suite.category !== criteria.category) {
      return false;
    }
    if (criteria.foldFormat !== 'All' && suite.foldFormat !== criteria.foldFormat) {
      return false;
    }
    if (criteria.foilFinish !== 'All' && suite.artwork.defaultFoil !== criteria.foilFinish) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        suite.name,
        suite.collectionCode,
        suite.category,
        suite.foldFormat,
        suite.shortDescription,
        suite.description,
        ...suite.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sort) {
      case 'price-asc':
        return a.baseUnitPrice - b.baseUnitPrice;
      case 'price-desc':
        return b.baseUnitPrice - a.baseUnitPrice;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'featured':
      default:
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return a.collectionCode.localeCompare(b.collectionCode);
    }
  });
}

export function deriveMonogram(coupleNames: string, fallback = 'V & A'): string {
  const cleaned = coupleNames.trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s*(?:&|\+|\/|\band\b)\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0].trim().charAt(0).toUpperCase();
    const second = parts[1].trim().charAt(0).toUpperCase();
    if (first && second) {
      return `${first} & ${second}`;
    }
  }
  return cleaned.slice(0, 2).toUpperCase();
}
