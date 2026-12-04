/* Envia uma notificação de teste para os aparelhos de quem está logado. */
const { rest, vapid, sendTo, userFromReq, configured } = require('./_lib');
module.exports = async (req, res) => {
  if (!configured()) return res.status(503).json({ error: 'servidor sem configuração' });
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const uid = await userFromReq(req);
    if (!uid) return res.status(401).json({ error: 'sem login' });
    await vapid();
    const subs = await rest(`prumo_push?user_id=eq.${uid}&select=endpoint,sub`);
    let ok = 0;
    for (const s of subs) if (await sendTo(s, { title: 'Teste do Prumo', body: 'Notificações funcionando, mesmo com o app fechado.', tag: 'teste', tab: 'hoje' })) ok++;
    res.json({ aparelhos: subs.length, enviados: ok });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
};
