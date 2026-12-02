import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getProductionsByDateLocal(date, producerId = null) {
  if (isWebFallback()) {
    return readWebState()
      .productions.filter((p) => {
        const matchDate = !date || p.recorded_at.slice(0, 10) === date;
        const matchProducer = !producerId || p.producer_id === producerId;
        return matchDate && matchProducer;
      })
      .sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
  }

  const db = getNativeDb();
  if (producerId && date) {
    return db.getAllSync(
      "SELECT * FROM productions WHERE substr(recorded_at, 1, 10) = ? AND producer_id = ? ORDER BY recorded_at DESC",
      [date, producerId]
    );
  }
  if (date) {
    return db.getAllSync(
      "SELECT * FROM productions WHERE substr(recorded_at, 1, 10) = ? ORDER BY recorded_at DESC",
      [date]
    );
  }
  return db.getAllSync('SELECT * FROM productions ORDER BY recorded_at DESC');
}

export function insertProductionLocal(item) {
  if (isWebFallback()) {
    const state = readWebState();
    state.productions.unshift(item);
    writeWebState(state);
    return item;
  }

  getNativeDb().runSync(
    `INSERT OR REPLACE INTO productions (
      id, producer_id, producer_name, paca_peq, paca_gra, shift_note, recorded_at, synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.producer_id,
      item.producer_name || '',
      item.paca_peq,
      item.paca_gra,
      item.shift_note || '',
      item.recorded_at,
      item.synced ? 1 : 0
    ]
  );
  return item;
}
