import type { EstateIdentity } from '../types/estate/estate-identity';

const estateSections = {
  complexes: 'complexes',
  towns: 'cottage-settlements',
};

export type EstateType = keyof typeof estateSections;

export function getEstatePath(type: EstateType, estate: EstateIdentity) {
  return `/${estateSections[type]}/${encodeURIComponent(estate.slug || estate.id)}`;
}

export function getEstatePathIdentifier(type: EstateType, pathname: string) {
  const [, section, identifier, ...rest] = pathname.replace(/\/+$/, '').split('/');
  if (section !== estateSections[type] || !identifier || rest.length) return undefined;

  try {
    return decodeURIComponent(identifier);
  } catch {
    return undefined;
  }
}
