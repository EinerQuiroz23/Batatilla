import crypto from 'node:crypto';
import {
  findAllProductions,
  findProductionById,
  insertProduction
} from '../repository/production.repository.js';
import { incrementProductStock } from '../repository/product.repository.js';
import { BadRequestError } from '../utils/errors.js';

export function listProductions({ date, user }) {
  if (user.role === 'productor') {
    return findAllProductions({ date, producerId: user.id });
  }
  return findAllProductions({ date });
}

export function registerProduction({ id, producerId, pacaPeq = 0, pacaGra = 0, shiftNote = '', recordedAt }) {
  const qtyPeq = Math.max(0, Number(pacaPeq) || 0);
  const qtyGra = Math.max(0, Number(pacaGra) || 0);

  if (qtyPeq + qtyGra === 0) {
    throw new BadRequestError('Debes reportar al menos una paca pequeña o grande.');
  }

  if (id) {
    const existing = findProductionById(id);
    if (existing) return existing;
  }

  const now = new Date().toISOString();
  const production = insertProduction({
    id: id || `prd-log-${crypto.randomUUID().slice(0, 8)}`,
    producerId,
    pacaPeq: qtyPeq,
    pacaGra: qtyGra,
    shiftNote: String(shiftNote).trim(),
    recordedAt: recordedAt || now,
    now
  });

  if (qtyPeq > 0) incrementProductStock('paca_peq', qtyPeq, now);
  if (qtyGra > 0) incrementProductStock('paca_gra', qtyGra, now);

  return production;
}
