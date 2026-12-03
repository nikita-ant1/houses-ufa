import type { MenuItem } from '../../types';
import type { EstateIdentity } from '@/types/estate/estate-identity';
import { getEstatePath, type EstateType } from '@/utils/estate-paths';

export function estateToLink(item: EstateIdentity & { name: string }, type: EstateType): MenuItem {
  return {
    label: item.name,
    to: getEstatePath(type, item),
  }
}
