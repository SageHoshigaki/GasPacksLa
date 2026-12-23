import test from 'node:test';
import assert from 'node:assert/strict';
import { collection, filterStrains, mergeCatalog } from '../src/haus/catalog.js';

test('house drops have separate illustrations and searchable aliases', () => {
  assert.equal(filterStrains(collection, {brand:'Gas Packs'}).length, 11);
  assert.equal(filterStrains(collection, {brand:'LAF'}).length, 14);
  assert.equal(new Set(collection.map(item => item.cell)).size, 25);
  assert.equal(filterStrains(collection, {query:'ghost og'})[0].name, 'Couch Loc');
  assert.equal(filterStrains(collection, {brand:'LAF',type:'Sativa'})[0].name, 'Durban Poison');
});
test('live catalog enriches house entries and keeps other products', () => {
  const merged = mergeCatalog([{name:'Triple OG',brand:'GasPacks',image_url:'/real.jpg'}, {name:'Extra',brand:'Members Only'}]);
  assert.equal(merged.length, 26);
  assert.equal(filterStrains(merged, {query:'Kushco'})[0].image, '/real.jpg');
});
