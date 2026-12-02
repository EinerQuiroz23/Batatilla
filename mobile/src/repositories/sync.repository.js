import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';
import { createLocalId } from '../utils/format';

export function enqueueSyncOperation({ entityType, entityId, action = 'upsert', payload }) {
  const item = {
    queue_id: createLocalId('q'),
    entity_type: entityType,
    entity_id: entityId,
    action,
    payload_json: JSON.stringify(payload),
    status: 'pending',
    created_at: new Date().toISOString()
  };

  if (isWebFallback()) {
    const state = readWebState();
    state.sync_queue.push(item);
    writeWebState(state);
    return item;
  }

  getNativeDb().runSync(
    `INSERT INTO sync_queue (queue_id, entity_type, entity_id, action, payload_json, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [item.queue_id, item.entity_type, item.entity_id, item.action, item.payload_json, 'pending', item.created_at]
  );
  return item;
}

export function getPendingSyncQueue() {
  if (isWebFallback()) {
    return readWebState().sync_queue.filter((q) => q.status === 'pending');
  }
  return getNativeDb().getAllSync(
    "SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY created_at ASC"
  );
}

export function markSyncQueueCompleted(queueIds) {
  if (!queueIds || queueIds.length === 0) return;

  if (isWebFallback()) {
    const state = readWebState();
    state.sync_queue = state.sync_queue.filter((q) => !queueIds.includes(q.queue_id));
    writeWebState(state);
    return;
  }

  const db = getNativeDb();
  for (const id of queueIds) {
    db.runSync('DELETE FROM sync_queue WHERE queue_id = ?', [id]);
  }
}
