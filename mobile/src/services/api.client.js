import { ENV } from '../config/env';
import { getSessionValue } from '../database/sqlite';

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ENV.REQUEST_TIMEOUT_MS);

  const authToken = token || getSessionValue('auth_token');

  try {
    const response = await fetch(`${ENV.API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal
    });

    const json = await response.json();
    if (!response.ok || !json.ok) {
      throw new Error(json?.message || `Error HTTP ${response.status}`);
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkServerReachable() {
  try {
    const res = await apiRequest('/health');
    return Boolean(res?.ok);
  } catch {
    return false;
  }
}
