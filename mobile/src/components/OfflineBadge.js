import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNetwork } from '../context/NetworkContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

export function OfflineBadge() {
  const { isOnline, pendingCount, syncing, syncNow } = useNetwork();

  return (
    <View style={styles.wrapper}>
      <View style={[styles.badge, isOnline ? styles.onlineBadge : styles.offlineBadge]}>
        <View style={[styles.dot, isOnline ? styles.dotOnline : styles.dotOffline]} />
        <Text style={styles.badgeText}>
          {isOnline ? 'En línea · Respaldo SQLite' : 'Modo Offline'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.syncChip}
        onPress={syncNow}
        disabled={syncing}
        activeOpacity={0.75}
      >
        <Text style={styles.syncText}>
          {syncing
            ? 'Sincronizando...'
            : pendingCount > 0
              ? `Pendientes: ${pendingCount} · Sincronizar`
              : 'Sincronizado'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full
  },
  offlineBadge: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray300
  },
  onlineBadge: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  dotOffline: {
    backgroundColor: COLORS.gray500
  },
  dotOnline: {
    backgroundColor: COLORS.primary
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary
  },
  syncChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft
  },
  syncText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary
  }
});
