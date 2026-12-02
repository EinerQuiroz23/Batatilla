import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Duplex } from 'node:stream';
import { createApp } from '../src/app.js';
import { closeDatabase, createDatabase } from '../src/config/database.js';
import { seedDatabase } from '../src/config/seed.js';

let app;

class MockSocket extends Duplex {
  constructor() {
    super();
    this.chunks = [];
    this.remoteAddress = '127.0.0.1';
  }
  _read() {}
  _write(chunk, _encoding, callback) {
    this.chunks.push(Buffer.from(chunk));
    callback();
  }
}

async function request(path, { method = 'GET', token, body } = {}) {
  const socket = new MockSocket();
  const req = new http.IncomingMessage(socket);
  req.method = method;
  req.url = `/api/v1${path}`;
  req.headers = {
    host: 'localhost',
    ...(token ? { authorization: `Bearer ${token}` } : {})
  };

  if (body !== undefined) {
    const raw = JSON.stringify(body);
    req.headers['content-type'] = 'application/json';
    req.headers['content-length'] = String(Buffer.byteLength(raw));
    req.push(raw);
  }
  req.push(null);

  const res = new http.ServerResponse(req);
  res.assignSocket(socket);

  await new Promise((resolve, reject) => {
    res.on('finish', resolve);
    res.on('error', reject);
    app(req, res);
  });

  const rawOutput = Buffer.concat(socket.chunks).toString('utf8');
  const separatorIdx = rawOutput.indexOf('\r\n\r\n');
  const jsonBody = separatorIdx >= 0 ? rawOutput.slice(separatorIdx + 4) : rawOutput;

  return {
    status: res.statusCode,
    json: JSON.parse(jsonBody)
  };
}

test.before(() => {
  createDatabase(':memory:');
  seedDatabase();
  app = createApp();
});

test.after(() => {
  closeDatabase();
});

test('Flujo completo AGUA BATATILLA: auth, roles, producción, rutas sin cruce, ventas y sync', async () => {
  const health = await request('/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.ok, true);

  // 1. Login admin, vendedor y productor
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { username: 'admin', password: '123456' }
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.json.data.token;

  const vendorLogin = await request('/auth/login', {
    method: 'POST',
    body: { username: 'vendedor1', password: '123456' }
  });
  assert.equal(vendorLogin.status, 200);
  const vendorToken = vendorLogin.json.data.token;

  const producerLogin = await request('/auth/login', {
    method: 'POST',
    body: { username: 'productor1', password: '123456' }
  });
  assert.equal(producerLogin.status, 200);
  const producerToken = producerLogin.json.data.token;

  // 2. Productor NO puede ver dashboard admin
  const forbiddenDashboard = await request('/reports/dashboard', { token: producerToken });
  assert.equal(forbiddenDashboard.status, 403);

  // 3. Productor reporta producción y aumenta stock
  const invBefore = await request('/inventory', { token: adminToken });
  const peqBefore = invBefore.json.data.find((p) => p.code === 'paca_peq').stock_available;

  const prodRes = await request('/productions', {
    method: 'POST',
    token: producerToken,
    body: { pacaPeq: 30, pacaGra: 10, shiftNote: 'Corte mañana' }
  });
  assert.equal(prodRes.status, 201);

  const invAfter = await request('/inventory', { token: adminToken });
  const peqAfter = invAfter.json.data.find((p) => p.code === 'paca_peq').stock_available;
  assert.equal(peqAfter, peqBefore + 30);

  // 4. Admin asigna ruta sin permitir cruce del mismo sector en la misma fecha
  const today = new Date().toISOString().slice(0, 10);
  const routeAssign = await request('/routes', {
    method: 'POST',
    token: adminToken,
    body: { routeDate: today, vendorId: 'usr-vend-2', sectorId: 'sec-playona' }
  });
  assert.equal(routeAssign.status, 201);

  const routeDuplicate = await request('/routes', {
    method: 'POST',
    token: adminToken,
    body: { routeDate: today, vendorId: 'usr-vend-1', sectorId: 'sec-playona' }
  });
  assert.equal(routeDuplicate.status, 409);

  // 5. Vendedor1 carga inventario inicial en su ruta asignada (sec-centro del seed)
  const vendorRoutes = await request(`/routes?date=${today}`, { token: vendorToken });
  assert.equal(vendorRoutes.status, 200);
  const myRoute = vendorRoutes.json.data[0];

  const startRes = await request(`/routes/${myRoute.id}/start`, {
    method: 'POST',
    token: vendorToken,
    body: { pacaPeq: 20, pacaGra: 10, balde: 5 }
  });
  assert.equal(startRes.status, 200);
  assert.equal(startRes.json.data.status, 'en_ruta');
  assert.equal(startRes.json.data.remaining_paca_peq, 20);

  // 6. Vendedor1 registra venta y descuenta automáticamente de su ruta
  const saleRes = await request('/sales', {
    method: 'POST',
    token: vendorToken,
    body: {
      routeId: myRoute.id,
      placeName: 'Barrio Centro - Tienda La Palma',
      pacaPeq: 4,
      pacaGra: 2,
      balde: 1
    }
  });
  assert.equal(saleRes.status, 201);
  assert.equal(saleRes.json.data.total_amount, 4 * 5000 + 2 * 9000 + 1 * 12000);

  const routesAfterSale = await request(`/routes?date=${today}`, { token: vendorToken });
  const updatedRoute = routesAfterSale.json.data.find((r) => r.id === myRoute.id);
  assert.equal(updatedRoute.remaining_paca_peq, 16);
  assert.equal(updatedRoute.remaining_paca_gra, 8);
  assert.equal(updatedRoute.remaining_balde, 4);

  // 7. Sincronización offline-first (push idempotente + pull)
  const syncPush = await request('/sync/push', {
    method: 'POST',
    token: vendorToken,
    body: {
      deviceId: 'moto-g-test',
      operations: [
        {
          queueId: 'q-1',
          entityType: 'sale',
          entityId: 'sal-offline-1',
          payload: {
            id: 'sal-offline-1',
            route_id: myRoute.id,
            place_name: 'Muelle Turístico',
            paca_peq: 2,
            paca_gra: 0,
            balde: 0
          }
        }
      ]
    }
  });
  assert.equal(syncPush.status, 200);
  assert.equal(syncPush.json.data.results[0].status, 'synced');

  const syncPull = await request(`/sync/pull?date=${today}`, { token: adminToken });
  assert.equal(syncPull.status, 200);
  assert.ok(syncPull.json.data.snapshot.sectors.length >= 6);
});
