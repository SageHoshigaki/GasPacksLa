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
