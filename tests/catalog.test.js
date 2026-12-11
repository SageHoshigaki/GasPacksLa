import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStrain, filterStrains } from '../src/haus/catalog.js';
const strains = [
 { id: 1, name: 'Sample A', brand: 'LAF', type: 'hybrid', description: 'Floral profile' },
 { id: 2, strain_name: 'Sample B', brand: 'Members Only', type: 'indica' },
 { id: 3, name: 'Sample C', brand: 'LAF', type: 'sativa' },
].map(normalizeStrain);
test('catalog maps existing field variants without inventing strain claims', () => {
 assert.equal(strains[1].name, 'Sample B');
 assert.equal(strains[0].type, 'Hybrid');
 assert.equal(normalizeStrain({ id: 4 }), null);
 assert.equal(normalizeStrain({ name:'Test', image_url:'javascript:alert(1)' }).image, '');
});
test('search and brand/type filters combine and are case insensitive where applicable', () => {
 assert.equal(filterStrains(strains, { query:'  floral ',brand:'laf',type:'Hybrid' }).length, 1);
 assert.equal(filterStrains(strains, { brand:'Members Only' })[0].name, 'Sample B');
 assert.equal(filterStrains(strains, { brand:'LAF',type:'Indica' }).length, 0);
 assert.equal(filterStrains(strains, {}).length, 3);
});
