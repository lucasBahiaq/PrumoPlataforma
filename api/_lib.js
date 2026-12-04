/* Funções do servidor do Prumo: acesso ao Supabase e envio de notificações push. */
const webpush = require('web-push');

const SB_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SITE = process.env.SITE_URL || 'https://prumo-xi-one.vercel.app';

function configured() { return !!(SB_URL && SB_KEY); }

async function rest(path, opt = {}) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, {
    ...opt,
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) }
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

/* Chaves VAPID: criadas uma vez e guardadas no banco (tabela prumo_server, só o servidor lê). */
let vapidCache = null;
async function vapid() {
  if (vapidCache) return vapidCache;
  const read = async () => {
    const rows = await rest('prumo_server?k=in.(vapid_public,vapid_private)&select=k,v');
    const o = {}; rows.forEach(r => { o[r.k] = r.v; }); return o;
  };
  let o = await read();
  if (!o.vapid_public || !o.vapid_private) {
    const k = webpush.generateVAPIDKeys();
    await rest('prumo_server', {
      method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' },
      body: JSON.stringify([{ k: 'vapid_public', v: k.publicKey }, { k: 'vapid_private', v: k.privateKey }])
    });
    o = await read();
  }
  webpush.setVapidDetails(SITE, o.vapid_public, o.vapid_private);
  vapidCache = { pub: o.vapid_public };
  return vapidCache;
}

/* Envia para uma inscrição; apaga a inscrição se o aparelho não existir mais. */
async function sendTo(s, payload) {
  try {
    await webpush.sendNotification(s.sub, JSON.stringify(payload), { TTL: 3600, urgency: 'high' });
    return true;
  } catch (e) {
    if (e && (e.statusCode === 404 || e.statusCode === 410)) {
      await rest('prumo_push?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE' }).catch(() => { });
    }
    return false;
  }
}

/* Confere o token de login de quem chamou e devolve o id do usuário. */
async function userFromReq(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: h } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? u.id : null;
}

module.exports = { rest, vapid, sendTo, userFromReq, configured };
