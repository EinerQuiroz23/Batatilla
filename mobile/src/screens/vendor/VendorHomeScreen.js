import React, { useCallback, useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { StatCard } from "../../components/StatCard";
import { StockCounterRow } from "../../components/StockCounterRow";
import { ROUTE_STATUS, ROUTE_STATUS_LABELS } from "../../config/constants";
import { useAuth } from "../../context/AuthContext";
import { useNetwork } from "../../context/NetworkContext";
import { getInventoryLocal } from "../../services/inventory.service";
import {
  getTodayRoutes,
  startVendorRouteLocal,
} from "../../services/route.service";
import { COLORS, RADIUS, SPACING } from "../../theme/colors";
import { formatCOP } from "../../utils/format";

export function VendorHomeScreen({ onRouteUpdated, onGoToMap, onGoToSale }) {
  const { user } = useAuth();
  const { refreshQueueCount } = useNetwork();
  const [myRoutes, setMyRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [products, setProducts] = useState([]);
  const [pacaPeq, setPacaPeq] = useState(15);
  const [pacaGra, setPacaGra] = useState(8);
  const [balde, setBalde] = useState(4);
  const [message, setMessage] = useState("");

  const loadData = useCallback(() => {
    const routes = getTodayRoutes(user.id);
    setMyRoutes(routes);
    setProducts(getInventoryLocal());
    setSelectedRouteId((prev) => {
      if (prev && routes.some((r) => r.id === prev)) return prev;
      return routes[0]?.id || null;
    });
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const route = myRoutes.find((r) => r.id === selectedRouteId) || null;

  function handleStartRoute() {
    setMessage("");
    if (!route) return;
    try {
      const updated = startVendorRouteLocal(route.id, {
        pacaPeq,
        pacaGra,
        balde,
      });
      setMyRoutes((list) =>
        list.map((r) => (r.id === updated.id ? updated : r)),
      );
      refreshQueueCount();
      if (onRouteUpdated) onRouteUpdated();
      setMessage("¡Carga registrada! Ya estás en ruta en este sector.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  const stockOf = (code) =>
    products.find((p) => p.code === code)?.stock_available ?? 0;

  if (myRoutes.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.card}>
          <Text style={styles.title}>Sin ruta asignada hoy</Text>
          <Text style={styles.sub}>
            Pídele a la Cajera que te asigne uno o más sectores de Acandí antes
            de salir.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>
        Tus rutas de hoy ({myRoutes.length})
      </Text>
      <Text style={styles.helper}>
        Puedes tener varios sectores. Cada uno tiene su propia base de dinero
        para vueltas. Elige la ruta con la que vas a trabajar ahora.
      </Text>

      <View style={styles.routeList}>
        {myRoutes.map((r) => {
          const active = r.id === selectedRouteId;
          return (
            <TouchableOpacity
              key={r.id}
              style={[styles.routeChip, active && styles.routeChipActive]}
              onPress={() => {
                setSelectedRouteId(r.id);
                setMessage("");
              }}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.routeChipTitle,
                  active && styles.routeChipTitleActive,
                ]}
              >
                {r.sector_name}
              </Text>
              <Text
                style={[
                  styles.routeChipMeta,
                  active && styles.routeChipMetaActive,
                ]}
              >
                {ROUTE_STATUS_LABELS[r.status] || r.status} · Base{" "}
                {formatCOP(r.initial_cash || 0)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {route ? (
        <>
          <View style={styles.zoneCard}>
            <Text style={styles.zoneTag}>RUTA SELECCIONADA</Text>
            <Text style={styles.zoneName}>{route.sector_name}</Text>
            <Text style={styles.zoneStatus}>
              Estado: {ROUTE_STATUS_LABELS[route.status] || route.status}
            </Text>
          </View>

          <View style={styles.cashBaseCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cashBaseTag}>
                BASE PARA DEVUELTAS (solo esta ruta)
              </Text>
              <Text style={styles.cashBaseSub}>
                Dinero en efectivo entregado para esta vuelta / sector
              </Text>
            </View>
            <Text style={styles.cashBaseValue}>
              {formatCOP(route.initial_cash || 0)}
            </Text>
          </View>

          {route.status === ROUTE_STATUS.ASSIGNED ? (
            <View>
              <Text style={styles.sectionTitle}>
                Carga inicial de esta ruta
              </Text>
              <Text style={styles.helper}>
                Indica cuántos productos llevas para este sector. Se descontarán
                del inventario.
              </Text>

              <StockCounterRow
                label="Pacas Pequeñas"
                sublabel={`Disponible en planta: ${stockOf("paca_peq")}`}
                value={pacaPeq}
                max={stockOf("paca_peq")}
                onChange={setPacaPeq}
              />
              <StockCounterRow
                label="Pacas Grandes"
                sublabel={`Disponible en planta: ${stockOf("paca_gra")}`}
                value={pacaGra}
                max={stockOf("paca_gra")}
                onChange={setPacaGra}
              />
              <StockCounterRow
                label="Baldes de Agua"
                sublabel={`Disponible en planta: ${stockOf("balde")}`}
                value={balde}
                max={stockOf("balde")}
                onChange={setBalde}
              />

              {message ? <Text style={styles.feedback}>{message}</Text> : null}
              <PrimaryButton
                title="Cargar e Iniciar esta Ruta"
                onPress={handleStartRoute}
              />
            </View>
          ) : (
            <View>
              <Text style={styles.sectionTitle}>Inventario de esta ruta</Text>
              <View style={styles.statsRow}>
                <StatCard
                  label="Pacas Peq."
                  value={`${route.remaining_paca_peq}`}
                  hint={`Inicial: ${route.initial_paca_peq}`}
                  highlight
                />
                <StatCard
                  label="Pacas Gra."
                  value={`${route.remaining_paca_gra}`}
                  hint={`Inicial: ${route.initial_paca_gra}`}
                  highlight
                />
              </View>
              <View style={[styles.statsRow, { marginTop: 10 }]}>
                <StatCard
                  label="Baldes"
                  value={`${route.remaining_balde}`}
                  hint={`Inicial: ${route.initial_balde}`}
                  highlight
                />
              </View>

              {message ? <Text style={styles.feedback}>{message}</Text> : null}

              <View style={styles.actionsRow}>
                {onGoToMap ? (
                  <PrimaryButton
                    title="Ver mapa de esta zona"
                    onPress={onGoToMap}
                  />
                ) : null}
                {onGoToSale ? (
                  <PrimaryButton title="Registrar venta" onPress={onGoToSale} />
                ) : null}
              </View>
            </View>
          )}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 40 },
  emptyWrap: { flex: 1, justifyContent: "center", padding: SPACING.md },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  sub: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 6,
    marginTop: 4,
  },
  helper: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 10,
    lineHeight: 17,
  },
  routeList: { gap: 8, marginBottom: 14 },
  routeChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  routeChipActive: { borderColor: COLORS.primary, backgroundColor: "#E0F2FE" },
  routeChipTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  routeChipTitleActive: { color: COLORS.primary },
  routeChipMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  routeChipMetaActive: { color: "#0369A1" },
  zoneCard: {
    backgroundColor: "#E0F2FE",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#7DD3FC",
  },
  zoneTag: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  zoneName: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  zoneStatus: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  cashBaseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: 14,
    gap: 10,
  },
  cashBaseTag: { fontSize: 11, fontWeight: "700", color: COLORS.primary },
  cashBaseSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  cashBaseValue: { fontSize: 18, fontWeight: "800", color: COLORS.textPrimary },
  statsRow: { flexDirection: "row", gap: 10 },
  feedback: {
    marginVertical: 8,
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },
  actionsRow: { marginTop: 14, gap: 10 },
});
