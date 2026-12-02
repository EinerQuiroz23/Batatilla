import { upsertRouteFromSync } from '../repository/route.repository.js';
import { getSyncSnapshot, logSyncOperation } from '../repository/sync.repository.js';
import { registerProduction } from './production.service.js';
import { registerSale } from './sale.service.js';
import { registerExpense } from './expense.service.js';

export function processSyncPush({ deviceId = 'unknown-device', operations = [] }, user) {
  const now = new Date().toISOString();
  const results = [];

  for (const op of operations) {
    try {
      if (op.entityType === 'route' && op.payload) {
        upsertRouteFromSync(op.payload, now);
      } else if (op.entityType === 'production' && op.payload) {
        registerProduction({
          id: op.payload.id,
          producerId: op.payload.producer_id || user.id,
          pacaPeq: op.payload.paca_peq,
          pacaGra: op.payload.paca_gra,
          shiftNote: op.payload.shift_note,
          recordedAt: op.payload.recorded_at
        });
      } else if (op.entityType === 'sale' && op.payload) {
        registerSale(
          {
            id: op.payload.id,
            routeId: op.payload.route_id,
            placeName: op.payload.place_name,
            customerNote: op.payload.customer_note,
            pacaPeq: op.payload.paca_peq,
            pacaGra: op.payload.paca_gra,
            balde: op.payload.balde,
            latitude: op.payload.latitude,
            longitude: op.payload.longitude,
            soldAt: op.payload.sold_at
          },
          user
        );
      } else if (op.entityType === 'expense' && op.payload) {
        registerExpense(
          {
            id: op.payload.id,
            routeId: op.payload.route_id,
            description: op.payload.description,
            category: op.payload.category,
            amount: op.payload.amount,
            reportedAt: op.payload.reported_at
          },
          user
        );
      }

      logSyncOperation({
        deviceId,
        userId: user.id,
        entityType: op.entityType,
        entityId: op.entityId || op.payload?.id || 'unknown',
        action: op.action || 'upsert',
        now
      });

      results.push({ queueId: op.queueId, status: 'synced' });
    } catch (error) {
      results.push({
        queueId: op.queueId,
        status: 'error',
        message: error.message
      });
    }
  }

  return {
    syncedAt: now,
    processed: results.length,
    results
  };
}

export function pullSyncSnapshot(date = new Date().toISOString().slice(0, 10)) {
  return {
    serverTime: new Date().toISOString(),
    date,
    snapshot: getSyncSnapshot(date)
  };
}
