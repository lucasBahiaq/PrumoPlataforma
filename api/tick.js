/* Chamado a cada minuto pelo agendador do Supabase (pg_cron).
   Lê os dados de quem ativou notificações e envia os avisos do momento,
   mesmo com o app fechado. Cada aviso sai uma vez só (tabela prumo_notif_log). */
const { rest, vapid, sendTo, configured } = require('./_lib');

const pad = n => String(n).padStart(2, '0');
const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmtHM = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };
const dowOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const lastDay = m => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo, 0)).getUTCDate(); };
const dueOf = (c, m) => m + '-' + pad(Math.min(c.dia, lastDay(m)));
const money = n => (n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;

function localNow(tz) {
  let f;
  try { f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); }
  catch (e) { f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); }
  const p = {}; f.formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  return { d: `${p.year}-${p.month}-${p.day}`, nm: Number(p.hour) * 60 + Number(p.minute) };
}

/* Tolerância de alguns minutos caso o agendador atrase um pouco. */
const isTime = (nm, t) => t != null && nm >= t && nm <= t + 4;

function avisos(D, now) {
  const out = [];
  const c = D.config; if (!c || !c.notif || !c.notif.on) return out;
  const n = c.notif, d = now.d, nm = now.nm, dw = dowOf(d), mes = d.slice(0, 7);
  const R = D.rotina || { blocos: [], habitos: [], tarefas: [], hab: {}, feito: {} };
  const bl = (R.blocos || []).filter(b => (b.dias || []).includes(dw)).sort((a, b) => toMin(a.ini) - toMin(b.ini));
  const hab = (R.habitos || []).filter(h => (h.dias || []).includes(dw));
  const habFeitos = (R.hab || {})[d] || [];
  const habPend = hab.filter(h => !habFeitos.includes(h.id));
  const tarefas = (R.tarefas || []).filter(t => !t.done && t.data && t.data <= d);
  const dia = ((D.saude || {}).dias || {})[d] || {};
  const add = (key, title, body, tab) => out.push({ key, title, body, tab: tab || 'hoje' });
  const on = k => n[k] !== false;

  // rotina: início de cada bloco
  if (on('blocos')) {
    const antes = Number(n.antes) || 0;
    bl.forEach(b => {
      const s = toMin(b.ini);
      if (isTime(nm, s - antes)) add(`b:${d}:${b.id}:${b.ini}`, b.cat === 'sono' ? 'Hora de desligar' : (antes ? `Às ${b.ini}` : 'Agora'), b.t + (b.fim ? ` (até ${b.fim})` : ''));
    });
  }
  // resumo da manhã: no primeiro bloco do dia
  if (on('manha')) {
    const first = bl.find(b => b.cat !== 'sono');
    const t = first ? toMin(first.ini) : 7 * 60;
    if (isTime(nm, t)) {
      const contas = ['pessoal', 'empresa'].reduce((a, w) => a + (((D.fin || {})[w] || {}).contas || []).filter(x => !(x.pagos || {})[mes] && dueOf(x, mes) <= addDays(d, 1)).length, 0);
      const partes = [plural(hab.length, 'hábito'), plural(bl.filter(b => b.cat !== 'sono').length, 'bloco')];
      if (tarefas.length) partes.push(plural(tarefas.length, 'afazer', 'afazeres'));
      if (contas) partes.push(plural(contas, 'conta') + ' vencendo');
      add(`m:${d}`, `Bom dia, ${c.nome || ''}`.trim(), `Hoje: ${partes.join(', ')}. Bora com prumo.`);
    }
  }
  // afazeres do dia
  if (on('tarefas') && tarefas.length) {
    [12 * 60, 18 * 60].forEach(t => { if (isTime(nm, t)) add(`t:${d}:${t}`, plural(tarefas.length, 'afazer pendente', 'afazeres pendentes'), tarefas.slice(0, 4).map(x => x.t).join(', ') + (tarefas.length > 4 ? '…' : '')); });
  }
  // afazeres com horário marcado
  if (on('tarefas')) {
    const antes = Number(n.antes) || 0;
    (R.tarefas || []).filter(t => !t.done && t.data === d && t.hora).forEach(t => { if (isTime(nm, toMin(t.hora) - antes)) add(`tk:${d}:${t.id}:${t.hora}`, antes ? `Às ${t.hora}` : 'Hora do afazer', t.t + (t.nota ? ' · ' + t.nota : '')); });
  }
  // registro de sono
  if (on('manha') && dia.sonoH == null && isTime(nm, 9 * 60)) add(`s:${d}`, 'Como foi o sono?', 'Anote quantas horas você dormiu na última noite.');
  // água
  if (on('agua')) {
    const meta = c.metaAgua || 8, ag = dia.agua || 0;
    [[10, .3], [13, .5], [16, .75], [19, .9]].forEach(([h, f]) => { if (isTime(nm, h * 60) && ag < Math.floor(meta * f)) add(`w:${d}:${h}`, 'Hora de beber água', `Você está em ${ag} de ${meta} copos hoje.`); });
  }
  // hábitos pendentes à noite
  if (on('habitos') && habPend.length && isTime(nm, 20 * 60 + 30)) add(`h:${d}`, plural(habPend.length, 'hábito pendente', 'hábitos pendentes'), habPend.map(h => h.t).join(', '));
  // contas
  if (on('contas') && isTime(nm, 9 * 60)) ['pessoal', 'empresa'].forEach(w => ((((D.fin || {})[w] || {}).contas) || []).forEach(x => {
    if ((x.pagos || {})[mes]) return;
    const due = dueOf(x, mes);
    if (due === d || due === addDays(d, 1)) add(`c:${d}:${x.id}`, due === d ? 'Conta vence hoje' : 'Conta vence amanhã', `${x.t} (${w}): ${money(x.v)}`, 'fin');
    else if (due < d) add(`c:${d}:${x.id}`, 'Conta atrasada', `${x.t} (${w}) venceu dia ${due.slice(8)}: ${money(x.v)}`, 'fin');
  }));
  // pessoas
  if (on('pessoas')) {
    const L = (D.pessoas || {}).lista || [];
    if (isTime(nm, 8 * 60)) L.forEach(p => { if (p.aniv && p.aniv.slice(5) === d.slice(5)) add(`a:${d}:${p.id}`, 'Aniversário hoje', `Mande uma mensagem para ${p.nome}.`, 'pessoas'); });
    if (dw === 6 && isTime(nm, 10 * 60)) {
      const atr = L.filter(p => p.ultimo && (Date.parse(d) - Date.parse(p.ultimo)) / 864e5 > (p.cada || 14));
      if (atr.length) add(`p:${d}`, 'Fale com quem importa', atr.slice(0, 3).map(p => p.nome).join(', ') + (atr.length > 3 ? ` e mais ${atr.length - 3}` : '') + ' estão esperando notícias suas.', 'pessoas');
    }
  }
  // Palavra
  if (on('palavra')) {
    const P = D.palavra || {};
    const vd = (P.versiculos || []).filter(v => v.next <= d);
    if (vd.length && isTime(nm, 19 * 60 + 30)) add(`v:${d}`, 'Versículos para revisar', plural(vd.length, 'versículo') + ' esperando revisão hoje.', 'palavra');
    const leuHoje = Object.values(P.lidos || {}).some(o => Object.values(o).includes(d));
    if (P.atual && !leuHoje && isTime(nm, 21 * 60)) add(`l:${d}`, 'Leitura da Palavra', `Ainda dá tempo de ler um capítulo de ${P.atual} hoje.`, 'palavra');
  }
  // metas e revisão semanal
  if (on('metas')) {
    const amanha = addDays(d, 1);
    (((D.metas || {}).metas) || []).filter(m => !m.done && m.prazo === amanha).forEach(m => { if (isTime(nm, 9 * 60 + 5)) add(`g:${d}:${m.id}`, 'Meta vence amanhã', m.t, 'metas'); });
    if (dw === 0 && isTime(nm, 17 * 60 + 45)) {
      const ws = addDays(d, -6);
      if (!(((D.diario || {}).revisoes) || {})[ws]) add(`r:${d}`, 'Revisão da semana', 'Separe 15 minutos para olhar a semana e planejar a próxima.', 'revisao');
    }
  }
  return out;
}

module.exports = async (req, res) => {
  if (!configured()) return res.status(503).json({ error: 'servidor sem configuração' });
  try {
    const sec = await rest('prumo_server?k=eq.cron_secret&select=v');
    if (!sec[0] || req.headers['x-cron-secret'] !== sec[0].v) return res.status(401).json({ error: 'não autorizado' });
    await vapid();
    const subs = await rest('prumo_push?select=user_id,endpoint,sub');
    const users = [...new Set(subs.map(s => s.user_id))];
    let enviados = 0;
    if (users.length) {
      const docs = await rest(`prumo_docs?user_id=in.(${users.join(',')})&k=in.(config,rotina,fin,pessoas,saude,palavra,metas,diario)&select=user_id,k,data`);
      const byUser = {}; docs.forEach(r => { (byUser[r.user_id] = byUser[r.user_id] || {})[r.k] = r.data; });
      for (const uid of users) {
        const D = byUser[uid]; if (!D || !D.config) continue;
        const list = avisos(D, localNow(D.config.tz));
        for (const a of list) {
          const ins = await rest('prumo_notif_log', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=representation' }, body: JSON.stringify({ user_id: uid, key: a.key }) });
          if (!ins || !ins.length) continue;
          for (const s of subs.filter(x => x.user_id === uid)) if (await sendTo(s, { title: a.title, body: a.body, tag: a.key, tab: a.tab })) enviados++;
        }
      }
    }
    if (new Date().getUTCMinutes() === 7) await rest('prumo_notif_log?sent_at=lt.' + new Date(Date.now() - 4 * 864e5).toISOString(), { method: 'DELETE' }).catch(() => { });
    res.json({ ok: true, usuarios: users.length, enviados });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
};
module.exports.avisos = avisos;
