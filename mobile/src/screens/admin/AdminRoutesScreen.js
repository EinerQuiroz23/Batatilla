import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AcandiOfflineMap } from '../../components/AcandiOfflineMap';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ROLES, ROUTE_STATUS_LABELS } from '../../config/constants';
import { useNetwork } from '../../context/NetworkContext';
import { listUsersOffline } from '../../services/auth.service';
import { getSectorsLocal } from '../../services/inventory.service';
import { assignRouteLocal, getTodayRoutes } from '../../services/route.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { formatCOP } from '../../utils/format';

export function AdminRoutesScreen({ onDataChanged }) {
  const { refreshQueueCount, isOnline } = useNetwork();
  const [vendors, setVendors] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedSector, setSelectedSector] = useState(null);
  const [initialCash, setInitialCash] = useState('50000');
  const [message, setMessage] = useState('');

  const loadAll = useCallback(() => {
    const allUsers = listUsersOffline().filter((u) => u.role === ROLES.VENDOR && u.active);
    setVendors(allUsers);
    setSectors(getSectorsLocal());
    setRoutes(getTodayRoutes());
    if (allUsers.length > 0 && !selectedVendor) {
      setSelectedVendor(allUsers[0].id);
    }
  }, [selectedVendor]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function handleAssign() {
    setMessage('');
    if (!selectedVendor || !selectedSector) {
      setMessage('Selecciona un vendedor y un sector de Acandí.');
      return;
    }

    try {
      assignRouteLocal({
        vendorId: selectedVendor,
        sectorId: selectedSector,
        initialCash: Number(initialCash) || 50000
      });
      refreshQueueCount();
      loadAll();
      if (onDataChanged) onDataChanged();
      setSelectedSector(null);
      setMessage('Ruta asignada correctamente sin cruce de sectores.');
    } catch (err) {
      Alert.alert('Sector ocupado', err.message);
      setMessage(err.message);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <AcandiOfflineMap
        sectors={sectors}
        allRoutes={routes}
        assignedSectorId={selectedSector}
        onSelectSector={(sec) => setSelectedSector(sec.id)}
        isOnline={isOnline}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Asignar ruta del día</Text>
        <Text style={styles.helper}>
          Cada sector solo puede tener un vendedor por día para evitar que se crucen.
        </Text>

        <Text style={styles.label}>1. Elige vendedor</Text>
        <View style={styles.chipsWrap}>
          {vendors.map((v) => {
            const active = selectedVendor === v.id;
            return (
              <TouchableOpacity
                key={v.id}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedVendor(v.id)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {v.full_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>2. Elige sector de Acandí</Text>
        <View style={styles.chipsWrap}>
          {sectors.map((s) => {
            const occupied = routes.find((r) => r.sector_id === s.id);
            const active = selectedSector === s.id;
            return (
              <TouchableOpacity
                key={s.id}
                disabled={Boolean(occupied)}
                style={[
                  styles.chip,
                  active && styles.chipActive,
                  occupied && styles.chipOccupied
                ]}
                onPress={() => setSelectedSector(s.id)}
              >
                <Text
                  style={[
                    styles.chipText,
                    active && styles.chipTextActive,
                    occupied && styles.chipTextOccupied
                  ]}
                >
                  {s.name} {occupied ? `(${occupied.vendor_name.split(' ')[0]})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>3. Base en efectivo para devueltas ($ COP)</Text>
        <TextInput
          style={styles.cashInput}
          placeholder="Ej: 50000"
          placeholderTextColor={COLORS.gray500}
          keyboardType="numeric"
          value={initialCash}
          onChangeText={setInitialCash}
        />

        {message ? <Text style={styles.feedback}>{message}</Text> : null}

        <PrimaryButton title="Asignar ruta" onPress={handleAssign} style={{ marginTop: 10 }} />
      </View>

      <Text style={styles.sectionTitle}>Rutas asignadas hoy</Text>
      <View style={styles.card}>
        {routes.length === 0 ? (
          <Text style={styles.helper}>No hay rutas creadas hoy.</Text>
        ) : (
          routes.map((r) => (
            <View key={r.id} style={styles.routeRow}>
              <View>
                <Text style={styles.routeSector}>{r.sector_name}</Text>
                <Text style={styles.routeVendor}>{r.vendor_name}</Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{ROUTE_STATUS_LABELS[r.status]}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 32
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  helper: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 12
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 8,
    marginTop: 4
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  chip: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full
  },
  chipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary
  },
  chipOccupied: {
    opacity: 0.55
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray700
  },
  chipTextActive: {
    color: COLORS.primary
  },
  chipTextOccupied: {
    color: COLORS.gray500
  },
  feedback: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 6
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  routeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  routeSector: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  routeVendor: {
    fontSize: 12,
    color: COLORS.textSecondary
  },
  cashInput: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 10
  },
  statusPill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary
  }
});
