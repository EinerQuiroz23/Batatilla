import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, {
  Circle,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { COLORS, RADIUS, SPACING } from "../theme/colors";

const SECTOR_POLYGONS = {
  "sec-floresta": "30,30 140,30 145,105 45,115",
  "sec-playona": "145,25 275,20 265,92 145,100",
  "sec-centro": "105,108 215,102 220,175 100,180",
  "sec-muelle": "220,98 295,95 290,170 222,174",
  "sec-aeropuerto": "25,120 100,120 112,215 30,210",
  "sec-progreso": "118,184 255,178 265,225 125,225",
};

const SECTOR_GUIDANCE = {
  "sec-centro": {
    text: "1. Calle Alcaldía → 2. Parque Principal → 3. Calle del Comercio → 4. Barrio Central",
    points: [
      { x: 130, y: 130, label: "1" },
      { x: 160, y: 145, label: "2" },
      { x: 190, y: 155, label: "3" },
      { x: 155, y: 168, label: "4" },
    ],
  },
  "sec-playona": {
    text: "1. Vía Playona → 2. Sector Hotelero → 3. Franja Playera → 4. Retorno vía principal",
    points: [
      { x: 180, y: 45, label: "1" },
      { x: 220, y: 50, label: "2" },
      { x: 250, y: 55, label: "3" },
      { x: 200, y: 80, label: "4" },
    ],
  },
  "sec-progreso": {
    text: "1. Vía Estadio → 2. Entrada Progreso → 3. Manzanas 1-4 → 4. Calle Sur",
    points: [
      { x: 150, y: 190, label: "1" },
      { x: 180, y: 195, label: "2" },
      { x: 210, y: 200, label: "3" },
      { x: 175, y: 215, label: "4" },
    ],
  },
  "sec-floresta": {
    text: "1. Carrera al Río → 2. Residencial Floresta → 3. Calle Norte → 4. Salida",
    points: [
      { x: 60, y: 50, label: "1" },
      { x: 90, y: 55, label: "2" },
      { x: 110, y: 70, label: "3" },
      { x: 80, y: 90, label: "4" },
    ],
  },
  "sec-aeropuerto": {
    text: "1. Vía Alcides Fernández → 2. Hangares → 3. Cruce Rural → 4. Retorno",
    points: [
      { x: 45, y: 140, label: "1" },
      { x: 70, y: 155, label: "2" },
      { x: 85, y: 180, label: "3" },
      { x: 55, y: 195, label: "4" },
    ],
  },
  "sec-muelle": {
    text: "1. Vía Puerto → 2. Bodegas del Muelle → 3. Maleconcito → 4. Retorno",
    points: [
      { x: 240, y: 120, label: "1" },
      { x: 265, y: 130, label: "2" },
      { x: 275, y: 150, label: "3" },
      { x: 245, y: 160, label: "4" },
    ],
  },
};

const ACANDI_BOUNDS = {
  minLat: 8.5,
  maxLat: 8.525,
  minLng: -77.295,
  maxLng: -77.265,
};

const SECTOR_ZOOM = {
  "sec-floresta": { x: 20, y: 20, w: 140, h: 110 },
  "sec-playona": { x: 135, y: 10, w: 155, h: 100 },
  "sec-centro": { x: 95, y: 95, w: 135, h: 95 },
  "sec-muelle": { x: 210, y: 90, w: 100, h: 95 },
  "sec-aeropuerto": { x: 15, y: 110, w: 110, h: 115 },
  "sec-progreso": { x: 110, y: 170, w: 165, h: 70 },
};

function latLngToSvg(lat, lng) {
  const x =
    ((lng - ACANDI_BOUNDS.minLng) /
      (ACANDI_BOUNDS.maxLng - ACANDI_BOUNDS.minLng)) *
    320;
  const y =
    ((ACANDI_BOUNDS.maxLat - lat) /
      (ACANDI_BOUNDS.maxLat - ACANDI_BOUNDS.minLat)) *
    245;
  return {
    x: Math.max(8, Math.min(312, x)),
    y: Math.max(8, Math.min(237, y)),
  };
}

export function AcandiOfflineMap({
  sectors = [],
  assignedSectorId = null,
  focusSectorId = null,
  allRoutes = [],
  sales = [],
  onSelectSector,
  isOnline = false,
  tracking = true,
}) {
  const [currentCoords, setCurrentCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [zoomedSectorId, setZoomedSectorId] = useState(null);

  useEffect(() => {
    if (focusSectorId) setZoomedSectorId(focusSectorId);
    else if (assignedSectorId) setZoomedSectorId(assignedSectorId);
  }, [focusSectorId, assignedSectorId]);

  const assignedSector = useMemo(
    () => sectors.find((s) => s.id === assignedSectorId),
    [sectors, assignedSectorId],
  );

  const activeFocusId = zoomedSectorId || focusSectorId || assignedSectorId;
  const guidance = activeFocusId ? SECTOR_GUIDANCE[activeFocusId] : null;

  const viewBox = useMemo(() => {
    const z = activeFocusId ? SECTOR_ZOOM[activeFocusId] : null;
    if (!z) return "0 0 320 245";
    const pad = 12;
    return `${Math.max(0, z.x - pad)} ${Math.max(0, z.y - pad)} ${z.w + pad * 2} ${
      z.h + pad * 2
    }`;
  }, [activeFocusId]);

  const fetchLiveGPS = () => {
    setLocating(true);
    setGpsError(null);

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
          setLocating(false);
        },
        (err) => {
          setGpsError(err?.message || "No se pudo obtener GPS");
          setCurrentCoords({ lat: 8.5119, lng: -77.2784, accuracy: null });
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
      );
    } else {
      setCurrentCoords({ lat: 8.5119, lng: -77.2784, accuracy: null });
      setLocating(false);
      setGpsError("GPS no disponible en este dispositivo");
    }
  };

  useEffect(() => {
    fetchLiveGPS();
    if (!tracking) return undefined;

    const interval = setInterval(() => {
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setCurrentCoords({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            });
          },
          () => {},
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 3000 },
        );
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [tracking]);

  const gpsSvg = currentCoords
    ? latLngToSvg(currentCoords.lat, currentCoords.lng)
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Mapa Offline · Acandí</Text>
          <Text style={styles.subtitle}>
            {assignedSector
              ? `Tu zona: ${assignedSector.name}`
              : "Acandí, Chocó"}
          </Text>
        </View>
        <TouchableOpacity
          onPress={fetchLiveGPS}
          style={styles.refreshBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.refreshBtnText}>{locating ? "…" : "↻ GPS"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.guidanceBox}>
        <Text style={styles.guidanceIcon}>📍</Text>
        <Text style={styles.guidanceText}>
          {guidance
            ? guidance.text
            : "Sigue la vía principal hacia tu sector asignado. No te cruces con otros compañeros."}
        </Text>
      </View>

      <View style={styles.zoomBar}>
        <TouchableOpacity
          style={[styles.zoomBtn, !activeFocusId && styles.zoomBtnActive]}
          onPress={() => setZoomedSectorId(null)}
        >
          <Text
            style={[
              styles.zoomBtnText,
              !activeFocusId && styles.zoomBtnTextActive,
            ]}
          >
            Todo Acandí
          </Text>
        </TouchableOpacity>
        {(assignedSectorId || focusSectorId) && (
          <TouchableOpacity
            style={[styles.zoomBtn, !!activeFocusId && styles.zoomBtnActive]}
            onPress={() => setZoomedSectorId(assignedSectorId || focusSectorId)}
          >
            <Text
              style={[
                styles.zoomBtnText,
                !!activeFocusId && styles.zoomBtnTextActive,
              ]}
            >
              Zoom a mi zona
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.svgBox}>
        <Svg viewBox={viewBox} width="100%" height={250}>
          <Rect x="0" y="0" width="320" height="245" rx="12" fill="#F8FAFC" />

          <Path
            d="M 245,0 L 320,0 L 320,170 Q 285,115 275,55 Q 260,25 245,0 Z"
            fill="#BAE6FD"
          />
          <SvgText x="268" y="34" fontSize="9" fontWeight="bold" fill="#0369A1">
            Mar Caribe
          </SvgText>

          <Path
            d="M 15,75 Q 90,88 155,70 T 275,52"
            stroke="#38BDF8"
            strokeWidth="4"
            fill="none"
          />
          <SvgText x="50" y="68" fontSize="8" fill="#0284C7">
            Río Acandí
          </SvgText>

          <Line
            x1="40"
            y1="145"
            x2="285"
            y2="140"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <Line
            x1="160"
            y1="35"
            x2="165"
            y2="225"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <Line
            x1="105"
            y1="108"
            x2="160"
            y2="145"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeDasharray="4,3"
          />
          <Line
            x1="160"
            y1="145"
            x2="220"
            y2="175"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeDasharray="4,3"
          />

          {sectors.map((sector) => {
            const points = SECTOR_POLYGONS[sector.id];
            if (!points) return null;

            const isMine = sector.id === assignedSectorId;
            const isFocused = sector.id === activeFocusId;
            const assignedRoute = allRoutes.find(
              (r) => r.sector_id === sector.id,
            );
            const fillColor =
              isMine || isFocused
                ? "#BAE6FD"
                : assignedRoute
                  ? "#E2E8F0"
                  : "#FFFFFF";
            const strokeColor = isMine || isFocused ? "#0284C7" : "#94A3B8";
            const cx = (sector.map_x / 100) * 320;
            const cy = (sector.map_y / 100) * 245;

            return (
              <React.Fragment key={sector.id}>
                <Polygon
                  points={points}
                  fill={fillColor}
                  fillOpacity={isMine || isFocused ? 0.9 : 0.7}
                  stroke={strokeColor}
                  strokeWidth={isMine || isFocused ? 3 : 1.2}
                  onPress={() => {
                    setZoomedSectorId(sector.id);
                    if (onSelectSector) onSelectSector(sector);
                  }}
                />
                <SvgText
                  x={cx}
                  y={cy}
                  fontSize="9.5"
                  fontWeight={isMine ? "bold" : "normal"}
                  fill={isMine ? "#0C4A6E" : "#334155"}
                  textAnchor="middle"
                >
                  {sector.name}
                </SvgText>
                {assignedRoute ? (
                  <SvgText
                    x={cx}
                    y={cy + 12}
                    fontSize="7.5"
                    fill={isMine ? "#0284C7" : "#64748B"}
                    textAnchor="middle"
                  >
                    {isMine
                      ? "★ TU ZONA"
                      : (assignedRoute.vendor_name || "").split(" ")[0]}
                  </SvgText>
                ) : null}
              </React.Fragment>
            );
          })}

          {guidance?.points?.length > 0 && (
            <>
              {guidance.points.slice(0, -1).map((p, i) => {
                const next = guidance.points[i + 1];
                return (
                  <Line
                    key={`path-${i}`}
                    x1={p.x}
                    y1={p.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeDasharray="6,4"
                    opacity={0.85}
                  />
                );
              })}
              {guidance.points.map((p) => (
                <React.Fragment key={`wp-${p.label}`}>
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r="11"
                    fill="#0284C7"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <SvgText
                    x={p.x}
                    y={p.y + 3.5}
                    fontSize="10"
                    fontWeight="bold"
                    fill="#FFFFFF"
                    textAnchor="middle"
                  >
                    {p.label}
                  </SvgText>
                </React.Fragment>
              ))}
            </>
          )}

          {sales.slice(0, 12).map((sale, index) => {
            const sector = sectors.find((s) => s.id === sale.sector_id);
            const baseX = sector ? (sector.map_x / 100) * 320 : 160;
            const baseY = sector ? (sector.map_y / 100) * 245 : 120;
            const offsetX = ((index % 4) - 1.5) * 12;
            const offsetY = (Math.floor(index / 4) - 1) * 12 + 16;

            return (
              <Circle
                key={sale.id || index}
                cx={baseX + offsetX}
                cy={baseY + offsetY}
                r="4"
                fill="#0369A1"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
            );
          })}

          {gpsSvg ? (
            <>
              <Circle
                cx={gpsSvg.x}
                cy={gpsSvg.y}
                r="14"
                fill="#22C55E"
                opacity={0.25}
              />
              <Circle
                cx={gpsSvg.x}
                cy={gpsSvg.y}
                r="7"
                fill="#22C55E"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <SvgText
                x={gpsSvg.x}
                y={gpsSvg.y - 16}
                fontSize="8"
                fontWeight="bold"
                fill="#15803D"
                textAnchor="middle"
              >
                TÚ
              </SvgText>
            </>
          ) : null}
        </Svg>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusText}>
          {locating
            ? "Obteniendo ubicación…"
            : currentCoords
              ? `GPS: ${currentCoords.lat.toFixed(5)}, ${currentCoords.lng.toFixed(5)}`
              : "GPS no disponible"}
        </Text>
        {gpsError ? <Text style={styles.errorText}>{gpsError}</Text> : null}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.swatch,
              { backgroundColor: "#BAE6FD", borderColor: "#0284C7" },
            ]}
          />
          <Text style={styles.legendText}>Tu zona</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.numBadge}>
            <Text style={styles.numBadgeText}>1</Text>
          </View>
          <Text style={styles.legendText}>Orden ruta</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.gpsDot} />
          <Text style={styles.legendText}>Tu posición</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.pinDot} />
          <Text style={styles.legendText}>Ventas</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  refreshBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  refreshBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  guidanceBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#E0F2FE",
    borderWidth: 1,
    borderColor: "#7DD3FC",
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 10,
    gap: 8,
  },
  guidanceIcon: {
    fontSize: 14,
    marginTop: 1,
  },
  guidanceText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#0369A1",
    lineHeight: 17,
  },
  zoomBar: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  zoomBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.white,
  },
  zoomBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  zoomBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.gray700,
  },
  zoomBtnTextActive: {
    color: "#fff",
  },
  svgBox: {
    borderRadius: RADIUS.sm,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statusRow: {
    marginTop: 8,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  errorText: {
    fontSize: 10,
    color: "#DC2626",
    marginTop: 2,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    flexWrap: "wrap",
    gap: 6,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
  },
  numBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#0284C7",
    alignItems: "center",
    justifyContent: "center",
  },
  numBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
  },
  pinDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: "#0369A1",
  },
  gpsDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: "#22C55E",
  },
  legendText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
});
