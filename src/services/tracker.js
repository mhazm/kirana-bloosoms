const REQUEST_TIMEOUT_MS = 8_000;

/**
 * Mengambil jumlah driver yang sedang aktif mengemudi dari Nismara Tracker Server
 * (endpoint publik /api/tracker/telemetry/live-map yang di-cache 1 detik di memori).
 *
 * @param {string} baseUrl
 * @returns {Promise<{ count: number, mapCounts: Record<string, number> }>}
 */
export async function fetchOnlineDrivers(baseUrl) {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!cleanBase) {
    throw new Error('TRACKER_API_URL kosong.');
  }

  let response;
  try {
    response = await fetch(`${cleanBase}/api/tracker/telemetry/live-map`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'KiranaBot/0.1 (Nismara Transport Discord bot)',
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error.name === 'TimeoutError' ? 'timeout' : error.message;
    throw new Error(`Gagal menghubungi Tracker API (${reason}).`);
  }

  if (!response.ok) {
    throw new Error(`Tracker API merespons HTTP ${response.status}.`);
  }

  const body = await response.json().catch(() => null);
  if (!body || body.success !== true) {
    throw new Error('Respons Tracker API tidak valid.');
  }

  const count = Number.isFinite(Number(body.count))
    ? Math.max(0, Math.trunc(Number(body.count)))
    : Array.isArray(body.data)
      ? body.data.length
      : 0;

  return {
    count,
    mapCounts: body.mapCounts && typeof body.mapCounts === 'object' ? body.mapCounts : {},
  };
}
