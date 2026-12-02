import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkServerReachable } from '../services/api.client';
import {
  getPendingOperationsCount,
  synchronizeWithServer
} from '../services/sync.service';

const NetworkContext = createContext(null);

export function NetworkProvider({ children }) {
  const [isOnline, setIsOnline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncMessage, setLastSyncMessage] = useState('');

  const refreshQueueCount = useCallback(() => {
    setPendingCount(getPendingOperationsCount());
  }, []);

  const checkConnectivity = useCallback(async () => {
    const reachable = await checkServerReachable();
    setIsOnline(reachable);
    refreshQueueCount();
    return reachable;
  }, [refreshQueueCount]);

  const syncNow = useCallback(async () => {
    setSyncing(true);
    try {
      const result = await synchronizeWithServer();
      setIsOnline(true);
      setPendingCount(result.remainingPending);
      setLastSyncMessage(
        result.pushedCount > 0
          ? `Sincronizado (${result.pushedCount} registros)`
          : 'Todo al día'
      );
      return result;
    } catch {
      setIsOnline(false);
      refreshQueueCount();
      setLastSyncMessage('Sin conexión · Guardado localmente');
      return null;
    } finally {
      setSyncing(false);
    }
  }, [refreshQueueCount]);

  useEffect(() => {
    checkConnectivity();
    const timer = setInterval(checkConnectivity, 20000);
    return () => clearInterval(timer);
  }, [checkConnectivity]);

  return (
    <NetworkContext.Provider
      value={{
        isOnline,
        pendingCount,
        syncing,
        lastSyncMessage,
        refreshQueueCount,
        checkConnectivity,
        syncNow
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useNetwork debe usarse dentro de NetworkProvider');
  }
  return ctx;
}
