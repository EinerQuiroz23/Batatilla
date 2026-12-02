import { processSyncPush, pullSyncSnapshot } from '../service/sync.service.js';
import { sendSuccess } from '../utils/response.js';

export function postSyncPush(req, res, next) {
  try {
    const result = processSyncPush(req.body, req.user);
    return sendSuccess(res, result, 'Sincronización procesada.');
  } catch (error) {
    return next(error);
  }
}

export function getSyncPull(req, res, next) {
  try {
    const result = pullSyncSnapshot(req.query.date);
    return sendSuccess(res, result, 'Snapshot descargado para modo offline.');
  } catch (error) {
    return next(error);
  }
}
