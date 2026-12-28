// Teacher-only garden assistant. The Gemini key is a server secret.
// Auth: the caller's token is checked by PostgREST when use_garden_ai runs.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const auth = req.headers.get('Authorization') ?? '';
  const apikey = req.headers.get('apikey') ?? '';
  const base = Deno.env.get('SUPABASE_URL')!;
  let b: { garden_id?: string; question?: string; context?: string; image?: string };
  try { b = await req.json(); } catch { return out({ error: 'bad_request' }, 400); }
  if (!b.garden_id || !b.question || b.question.length > 2000 || (b.context?.length ?? 0) > 8000 || (b.image?.length ?? 0) > 2_000_000) return out({ error: 'bad_request' }, 400);
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return out({ error: 'no_key' }, 503);
  const h = { Authorization: auth, apikey, 'Content-Type': 'application/json' };
  const quota = await fetch(`${base}/rest/v1/rpc/use_garden_ai`, { method: 'POST', headers: h, body: JSON.stringify({ p_garden: b.garden_id }) });
  if (!quota.ok) return out({ error: 'unauthorized' }, 401);
  if ((await quota.json()) !== true) return out({ error: 'limit_or_not_teacher' }, 429);
  const res = await fetch(`${base}/rest/v1/garden_plants?garden_id=eq.${encodeURIComponent(b.garden_id)}&select=name,species,status,water_every,last_watered&limit=100`, { headers: h });
  const plants = res.ok ? await res.json() : [];
  const system = `You are the HAYAT school garden assistant for a teacher in Iraq. Reply in the language of the question, plain text, concise. Use the HAYAT data below first and say when something is general knowledge. Advice is guidance only: never state a diagnosis as certain, give likely causes with confidence levels and what to check. Recommend only plants safe around children and warn about toxic or thorny ones. No pesticide handling by students.\nGarden plants: ${JSON.stringify(plants)}\nHAYAT database: ${b.context ?? ''}`;
  const parts: unknown[] = [{ text: b.question }];
  if (b.image) parts.push({ inline_data: { mime_type: 'image/jpeg', data: b.image } });
  for (const model of ['gemini-3.8-flash', 'gemini-3.5-flash-lite']) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }] }) });
    if (r.ok) {
      const j = await r.json();
      const text = (j.candidates?.[0]?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('');
      if (text) return out({ text });
    } else console.error(model, r.status);
  }
  return out({ error: 'ai_failed' }, 502);
});
