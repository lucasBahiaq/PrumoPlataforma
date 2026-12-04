const { vapid, configured } = require('./_lib');
module.exports = async (req, res) => {
  if (!configured()) return res.status(503).json({ error: 'servidor sem configuração' });
  try { const v = await vapid(); res.setHeader('Cache-Control', 'no-store'); res.json({ key: v.pub }); }
  catch (e) { res.status(500).json({ error: String(e.message || e) }); }
};
