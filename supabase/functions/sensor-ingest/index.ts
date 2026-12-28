// Receives readings from ESP32 devices. Each device authenticates with its own key; the database checks the hash.
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return out({ error: 'method' }, 405);
  if (Number(req.headers.get('content-length') ?? 0) > 20000) return out({ error: 'too_large' }, 413);
  let b: { device_id?: string; key?: string; readings?: unknown };
  try { b = await req.json(); } catch { return out({ error: 'bad_request' }, 400); }
  if (!/^[0-9a-f-]{36}$/.test(b.device_id ?? '') || !/^[0-9a-f]{64}$/.test(b.key ?? '') || !Array.isArray(b.readings)) return out({ error: 'bad_request' }, 400);
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/ingest_sensor`, { method: 'POST', headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_device: b.device_id, p_key: b.key, p_readings: b.readings }) });
  if (r.ok) return out({ inserted: await r.json() });
  const m = (await r.json().catch(() => ({}))).message;
  if (m === 'unauthorized') return out({ error: m }, 401);
  if (m === 'too fast') return out({ error: m }, 429);
  console.error(r.status, m);
  return out({ error: 'failed' }, 500);
});
