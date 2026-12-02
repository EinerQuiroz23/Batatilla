import { replaceProductsLocal } from '../repositories/product.repository';
import { saveRouteLocal } from '../repositories/route.repository';
import { replaceSectorsLocal } from '../repositories/sector.repository';
import { insertExpenseLocal } from '../repositories/expense.repository';
import {
  getPendingSyncQueue,
  markSyncQueueCompleted
} from '../repositories/sync.repository';
import { getTodayISO } from '../utils/format';
import { apiRequest } from './api.client';

export function getPendingOperationsCount() {
  return getPendingSyncQueue().length;
}

export async function synchronizeWithServer() {
  const pending = getPendingSyncQueue();
  let pushedCount = 0;

  if (pending.length > 0) {
    const operations = pending.map((q) => ({
      queueId: q.queue_id,
      entityType: q.entity_type,
      entityId: q.entity_id,
      action: q.action,
      payload: JSON.parse(q.payload_json)
    }));

    const pushRes = await apiRequest('/sync/push', {
      method: 'POST',
      body: { deviceId: 'expo-app-batatilla', operations }
    });

    const syncedIds = (pushRes.data?.results || [])
      .filter((r) => r.status === 'synced')
      .map((r) => r.queueId);

    markSyncQueueCompleted(syncedIds);
    pushedCount = syncedIds.length;
  }

  // Descargar estado actualizado del servidor si no quedan pendientes
  const pullRes = await apiRequest(`/sync/pull?date=${getTodayISO()}`);
  const snapshot = pullRes.data?.snapshot;
  if (snapshot) {
    if (snapshot.products?.length) replaceProductsLocal(snapshot.products);
    if (snapshot.sectors?.length) replaceSectorsLocal(snapshot.sectors);
    if (snapshot.routes?.length) {
      for (const route of snapshot.routes) {
        saveRouteLocal(route);
      }
    }
    if (snapshot.expenses?.length) {
      for (const exp of snapshot.expenses) {
        insertExpenseLocal({ ...exp, synced: 1 });
      }
    }
  }

  return {
    pushedCount,
    remainingPending: getPendingSyncQueue().length,
    syncedAt: new Date().toISOString()
  };
}
