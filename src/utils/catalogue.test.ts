import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATALOGUE,
  deriveMonogram,
  filterAndSortSuites,
  getFeaturedSuites,
  getPopularSuites,
  getPresentationStageClass,
} from './catalogue';

test('catalogue loads 8 curated suites with 4 featured and popular helper works', () => {
  assert.equal(CATALOGUE.length, 8);
  assert.equal(getFeaturedSuites(CATALOGUE).length, 4);
  const popular = getPopularSuites(CATALOGUE, 3);
  assert.equal(popular.length, 3);
  assert.ok(popular.every((s) => s.popular));
  assert.equal(getPresentationStageClass('blush-linen'), 'stage-blush-linen');
  assert.equal(getPresentationStageClass(undefined), 'stage-travertine');
});

test('filterAndSortSuites filters by category, fold format, and search keyword', () => {
  const archOnly = filterAndSortSuites(CATALOGUE, {
    search: '',
    category: 'All',
    foldFormat: 'Arch',
    foilFinish: 'All',
    sort: 'featured',
  });
  assert.equal(archOnly.length, 2);

  const botanicalSearch = filterAndSortSuites(CATALOGUE, {
    search: 'vellum',
    category: 'Botanical',
    foldFormat: 'All',
    foilFinish: 'All',
    sort: 'featured',
  });
  assert.equal(botanicalSearch.length, 1);
  assert.equal(botanicalSearch[0].slug, 'eliza-botanical');
});

test('filterAndSortSuites sorts by ascending and descending price', () => {
  const asc = filterAndSortSuites(CATALOGUE, {
    search: '',
    category: 'All',
    foldFormat: 'All',
    foilFinish: 'All',
    sort: 'price-asc',
  });
  const desc = filterAndSortSuites(CATALOGUE, {
    search: '',
    category: 'All',
    foldFormat: 'All',
    foilFinish: 'All',
    sort: 'price-desc',
  });
  assert.ok(asc[0].baseUnitPrice <= asc[asc.length - 1].baseUnitPrice);
  assert.equal(asc[0].id, desc[desc.length - 1].id);
});

test('deriveMonogram extracts clean initials from couple names', () => {
  assert.equal(deriveMonogram('Celine & Alexander'), 'C & A');
  assert.equal(deriveMonogram('Maya and Rohan'), 'M & R');
  assert.equal(deriveMonogram('Elena + Marcus'), 'E & M');
  assert.equal(deriveMonogram('Alexander & Beatrice'), 'A & B');
});
