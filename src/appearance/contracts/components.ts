import type { ComponentContract, ComponentId } from './componentContractsTypes';
import { COMPONENT_CONTRACTS } from './componentContractsData';

export type {
  ComponentContract,
  ComponentId,
  VariantSpec,
} from './componentContractsTypes';
export { COMPONENT_CONTRACTS } from './componentContractsData';

export function componentContract(id: ComponentId): ComponentContract {
  return COMPONENT_CONTRACTS[id];
}
