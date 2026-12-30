// One-tap plant check. The Gemini key is a server secret; use_plant_ai() checks the caller and the daily limits.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let b: { image?: string; lang?: string };
  try { b = await req.json(); } catch { return out({ error: 'bad_request' }, 400); }
  if (!b.image || b.image.length > 2_000_000 || !/^[A-Za-z0-9+/=]+$/.test(b.image)) return out({ error: 'bad_request' }, 400);
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return out({ error: 'no_key' }, 503);
  const quota = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/use_plant_ai`, { method: 'POST', headers: { Authorization: req.headers.get('Authorization') ?? '', apikey: req.headers.get('apikey') ?? '', 'Content-Type': 'application/json' }, body: '{}' });
  if (!quota.ok) return out({ error: 'unauthorized' }, 401);
  if ((await quota.json()) !== true) return out({ error: 'limit' }, 429);
  const system = `You are HAYAT's plant helper in Iraq. Reply in ${b.lang === 'en' ? 'English' : 'Arabic'}, plain short text. Look at the photo: say what plant it seems to be, then up to three possible problems with a confidence level for each, what to check, and safe first steps. Never state a diagnosis as certain. Never give pesticide or chemical doses; refer to an agricultural specialist for treatment. If the photo is not a plant or is unclear, say so.`;
  for (const model of ['gemini-3.8-flash', 'gemini-3.5-flash-lite']) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ inline_data: { mime_type: 'image/jpeg', data: b.image } }] }] }) });
    if (r.ok) {
      const j = await r.json();
      const text = (j.candidates?.[0]?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('');
      if (text) return out({ text });
    } else console.error(model, r.status);
  }
  return out({ error: 'ai_failed' }, 502);
});
