import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { AcandiOfflineMap } from "../../components/AcandiOfflineMap";
import { useAuth } from "../../context/AuthContext";
import { getSectorsLocal } from "../../services/inventory.service";
import { getTodayRoutes } from "../../services/route.service";
import { getVendorSalesToday } from "../../services/sale.service";
import { useNetwork } from "../../context/NetworkContext";
import { COLORS, RADIUS, SPACING } from "../../theme/colors";

export function VendorMapScreen({ refreshTrigger }) {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const [sectors, setSectors] = useState([]);
  const [allRoutes, setAllRoutes] = useState([]);
  const [myRoutes, setMyRoutes] = useState([]);
  const [focusSectorId, setFocusSectorId] = useState(null);
  const [sales, setSales] = useState([]);

  useEffect(() => {
    setSectors(getSectorsLocal());
    const routesToday = getTodayRoutes();
    setAllRoutes(routesToday);
    const mine = routesToday.filter((r) => r.vendor_id === user.id);
    setMyRoutes(mine);
    if (mine.length > 0) {
      setFocusSectorId((prev) => prev || mine[0].sector_id);
      setSales(getVendorSalesToday(user.id, mine[0].id));
    } else {
      setFocusSectorId(null);
      setSales([]);
    }
  }, [user.id, refreshTrigger]);

  const focusedRoute =
    myRoutes.find((r) => r.sector_id === focusSectorId) || myRoutes[0];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {myRoutes.length > 1 ? (
        <View style={styles.selectorCard}>
          <Text style={styles.selectorTitle}>Elige zona para hacer zoom</Text>
          <View style={styles.chips}>
            {myRoutes.map((r) => {
              const active = r.sector_id === focusSectorId;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setFocusSectorId(r.sector_id);
                    setSales(getVendorSalesToday(user.id, r.id));
                  }}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {r.sector_name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      <AcandiOfflineMap
        sectors={sectors}
        assignedSectorId={focusedRoute?.sector_id}
        focusSectorId={focusSectorId}
        allRoutes={allRoutes}
        sales={sales}
        isOnline={isOnline}
        tracking={Boolean(focusedRoute)}
        onSelectSector={(sec) => setFocusSectorId(sec.id)}
      />

      <View style={styles.card}>
        <Text style={styles.title}>Cómo usar el mapa</Text>
        <Text style={styles.desc}>
          • Toca un sector en el mapa para hacer zoom.{"\n"}• Usa “Todo Acandí”
          o “Zoom a mi zona”.{"\n"}• Los números 1→2→3→4 son el orden de la
          ruta.{"\n"}• El punto verde es tu GPS.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 32 },
  selectorCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  selectorTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.gray700 },
  chipTextActive: { color: "#fff" },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
});
