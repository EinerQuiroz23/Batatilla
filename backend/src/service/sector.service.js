import { findAllSectors } from '../repository/sector.repository.js';

export function listSectors() {
  return findAllSectors();
}
