# AGUA BATATILLA — Sistema Offline-First de Distribución de Agua (Acandí, Chocó)

Proyecto profesional por capas con **Backend API + Sincronización** (`backend/`) y **App Móvil Expo React Native 100% Offline-First** (`mobile/`).

## Arquitectura por capas

### 1. Backend (`backend/src/`)
- `config/`: variables de entorno (`env.js`), conexión y esquema SQLite (`database.js`), datos semilla (`seed.js`).
- `middleware/`: autenticación JWT (`auth.middleware.js`), control por roles (`role.middleware.js`), validación (`validate.middleware.js`) y manejo centralizado de errores (`error.middleware.js`).
- `repository/`: acceso puro a SQLite (`user`, `product`, `sector`, `route`, `production`, `sale`, `sync`).
- `service/`: reglas de negocio (no cruce de rutas por sector, aumento de stock por producción, descuento automático por venta, sincronización idempotente).
- `controller/`: traducción HTTP request/response hacia los servicios.
- `routes/`: definición de endpoints REST bajo `/api/v1`.

### 2. Frontend Móvil Expo (`mobile/src/`)
- `config/` y `theme/`: constantes y paleta **azul claro, blanco y gris**.
- `database/`: SQLite local (`expo-sqlite` en móvil + almacenamiento estructurado offline en web) y datos iniciales de Acandí.
- `repositories/` y `services/`: persistencia offline inmediata y cola de sincronización (`sync_queue`).
- `context/`: sesión offline-first (`AuthContext`) y estado de red/sincronización (`NetworkContext`).
- `components/`: badge permanente de `Modo Offline`, contadores rápidos `+/-`, tarjetas limpias y mapa vectorial offline de Acandí (`AcandiOfflineMap.js`).
- `screens/`: vistas simples organizadas por rol (`admin`, `vendor`, `producer`).

## Usuarios iniciales (contraseña: `123456`)
- `admin` / `cajera` → **Administrador / Cajera**
- `vendedor1` / `vendedor2` → **Vendedor (Ruta)**
- `productor1` → **Productor / Empacador**

## Cómo ejecutar

### Backend
```bash
cd backend
npm install
npm test
npm start
```

### App Móvil (Expo)
```bash
cd mobile
npm install
npx expo start
```
