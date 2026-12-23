const text = value => typeof value === 'string' ? value.trim() : '';
export function normalizeStrain(product) {
  const name = text(product.strain_name) || text(product.strain) || text(product.name) || text(product.title);
  if (!name) return null;
  const brand = text(product.brand) || 'GasPacks';
  const rawType = text(product.strain_type) || text(product.type);
  const type = /hybrid/i.test(rawType) ? 'Hybrid' : /sativa/i.test(rawType) ? 'Sativa' : /indica/i.test(rawType) ? 'Indica' : 'Other';
  const image = text(product.image_url);
  return { id: String(product.id ?? name), name, brand, type, image: /^(https?:\/\/|\/(?!\/))/.test(image) ? image : '', description: text(product.description) };
}
export function filterStrains(strains, { query = '', brand = 'all', type = 'all' }) {
  const term = query.trim().toLowerCase();
  return strains.filter(strain => (brand === 'all' || strain.brand.toLowerCase() === brand.toLowerCase()) && (type === 'all' || strain.type === type) && `${strain.name} ${strain.brand} ${strain.description}`.toLowerCase().includes(term));
}

const collaboration = 'Gas Packs × Pharoahs Stash';
const lineup = [
  ['Triple OG', 'Kushco OG'],
  ['Hells Angels OG'],
  ['Couch Loc', 'Ghost OG'],
  ['Pure Pressure', 'Toad Venom · Peer Pressure Poison'],
  ['Boof Beater', 'G33'],
  ['O Face', 'Galactic Warheads'],
  ['New Jack City', 'Jack Herer'],
  ['Camel OG', collaboration],
  ['Godzilla Glue', collaboration],
  ['MOB', collaboration],
  ['Rocket Fuel', 'Gas Power'],
  ['LCG'], ['Runtz'], ['ICC'], ['Gumbo'], ['LCG 4.0'],
  ['Rainbow Belts Runtz'], ['Ora #54'], ['Obama Runtz'], ['Blue Sierraz'],
  ['Pinyatti'], ['Master Kush'], ['Skywalker OG'], ['SFV OG'], ['Durban Poison'],
];

export const collection = lineup.map(([name, description = ''], index) => ({
  id: 'haus-' + name, name, description, image: '',
  brand: index < 11 ? 'Gas Packs' : 'LAF',
  type: ['New Jack City', 'Durban Poison'].includes(name) ? 'Sativa' : 'Other',
  // Rocket Fuel is the last cell of the 5 × 5 photo sheet.
  cell: index === 10 ? 24 : index > 10 ? index - 1 : index,
}));

export function mergeCatalog(products) {
  const key = item => (item.brand + ':' + item.name).toLowerCase().replace(/\s/g, '');
  const entries = new Map(collection.map(item => [key(item), item]));
  for (const product of products) {
    const item = normalizeStrain(product);
    if (!item) continue;
    if (/^gas\s*packs$/i.test(item.brand)) item.brand = 'Gas Packs';
    if (/^laf$/i.test(item.brand)) item.brand = 'LAF';
    const existing = entries.get(key(item));
    entries.set(key(item), existing ? {
      ...existing, image: item.image || existing.image,
      description: [...new Set([existing.description, item.description].filter(Boolean))].join(' · '),
      type: item.type === 'Other' ? existing.type : item.type,
    } : item);
  }
  return [...entries.values()];
}
