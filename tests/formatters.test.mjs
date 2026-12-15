import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products.js';
import { formatWeight, getVolumeCm3, sortProducts } from '../utils/formatters.js';

test('sortProducts sorts by weight, then size, then price', () => {
  const sorted = sortProducts(PRODUCTS, [
    { key: 'weight', dir: 'asc' },
    { key: 'size', dir: 'asc' },
    { key: 'price', dir: 'asc' }
  ]);

  assert.equal(sorted[0].id, 'floradrop-micro-tonic');
  assert.equal(sorted[sorted.length - 1].id, 'homestead-compost-sack');

  // Verify 1000 g tie-break by smaller package volume first
  const oneKgItems = sorted.filter((p) => p.weightGrams === 1000);
  assert.equal(oneKgItems.length, 2);
  assert.ok(getVolumeCm3(oneKgItems[0]) < getVolumeCm3(oneKgItems[1]));
  assert.equal(oneKgItems[0].id, 'neem-mustard-soil-cake');
  assert.equal(oneKgItems[1].id, 'alfalfa-soybean-granules');
});

test('sortProducts sorts by price descending', () => {
  const sorted = sortProducts(PRODUCTS, [{ key: 'price', dir: 'desc' }]);
  assert.equal(sorted[0].id, 'homestead-compost-sack');
  assert.equal(sorted[sorted.length - 1].id, 'floradrop-micro-tonic');
});

test('formatWeight formats metric and imperial values cleanly', () => {
  assert.equal(formatWeight(500, 'metric'), '500 g');
  assert.equal(formatWeight(1000, 'metric'), '1.0 kg');
  assert.equal(formatWeight(1250, 'metric'), '1.25 kg');
  assert.equal(formatWeight(1000, 'imperial'), '2.20 lb');
});
