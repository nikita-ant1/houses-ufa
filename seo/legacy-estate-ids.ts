import type { EstateType } from '../utils/estate-paths';

const legacyEstateIds: Record<EstateType, Map<string, number>> = {
  complexes: new Map([
    ['mihajlovka-green-place', 2],
  ]),
  towns: new Map([
    ['zubovo-life-3', 2],
    ['mihajlovka-green-2', 3],
  ]),
};

export function resolveEstateIdentifier(type: EstateType, identifier: string) {
  return legacyEstateIds[type].get(identifier) ?? identifier;
}
