import { adjustProductStockLocal } from '../repositories/product.repository';
import {
  getProductionsByDateLocal,
  insertProductionLocal
} from '../repositories/production.repository';
import { enqueueSyncOperation } from '../repositories/sync.repository';
import { createLocalId, getTodayISO } from '../utils/format';

export function getTodayProductions(producerId = null) {
  return getProductionsByDateLocal(getTodayISO(), producerId);
}

export function reportProductionLocal({ user, pacaPeq = 0, pacaGra = 0, shiftNote = '' }) {
  const qPeq = Math.max(0, Number(pacaPeq) || 0);
  const qGra = Math.max(0, Number(pacaGra) || 0);

  if (qPeq + qGra === 0) {
    throw new Error('Ingresa al menos una paca pequeña o grande fabricada.');
  }

  const now = new Date().toISOString();
  const item = {
    id: createLocalId('prod'),
    producer_id: user.id,
    producer_name: user.full_name,
    paca_peq: qPeq,
    paca_gra: qGra,
    shift_note: String(shiftNote || '').trim(),
    recorded_at: now,
    synced: 0
  };

  insertProductionLocal(item);
  if (qPeq > 0) adjustProductStockLocal('paca_peq', qPeq);
  if (qGra > 0) adjustProductStockLocal('paca_gra', qGra);

  enqueueSyncOperation({
    entityType: 'production',
    entityId: item.id,
    action: 'create',
    payload: item
  });

  return item;
}
