import { getAllProductsLocal } from '../repositories/product.repository';
import { getAllSectorsLocal } from '../repositories/sector.repository';

export function getInventoryLocal() {
  return getAllProductsLocal();
}

export function getSectorsLocal() {
  return getAllSectorsLocal();
}
