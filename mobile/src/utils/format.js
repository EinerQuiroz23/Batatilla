export function formatCOP(value) {
  const num = Number(value) || 0;
  return `$${num.toLocaleString('es-CO')}`;
}

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function formatShortTime(isoString) {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoString.slice(11, 16);
  }
}

export function createLocalId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36).slice(-4);
  return `${prefix}-${ts}${rand}`;
}

/**
 * Hash ligero determinístico compatible 100% con JS puro (sin dependencias nativas)
 * para validar credenciales locales cuando la app opera sin internet.
 */
export function simpleLocalHash(text) {
  let hash = 2166136261;
  const input = `agua-batatilla:${String(text)}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}
