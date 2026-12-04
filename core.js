'use strict';
/* ============ utilidades ============ */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const dow = s => parse(s).getDay();
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const fmtD = (s, o) => parse(s).toLocaleDateString('pt-BR', o || { day: '2-digit', month: 'short' });
const fmtLong = s => parse(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const money = n => (n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num1 = n => (Math.round(n * 10) / 10).toLocaleString('pt-BR');
const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const mesOf = s => s.slice(0, 7);
const addMonth = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const fmtMes = m => { const [y, mo] = m.split('-').map(Number); const t = new Date(y, mo - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); };
const lastDay = m => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DOWL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const hashStr = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
function weekStart(d) { const w = dow(d); return addDays(d, w === 0 ? -6 : 1 - w); }

const CATS = { escola: 'Escola', estudo: 'Estudo', treino: 'Treino', deus: 'Deus', empresa: 'Empresa', casa: 'Casa', plan: 'Planejamento', lazer: 'Família e lazer', sono: 'Sono', outro: 'Outro' };
const AREAS = ['Rotina', 'Saúde', 'Dinheiro', 'Escola', 'Empresa', 'Espiritual', 'Estudos', 'Pessoal'];
const CATFIN = {
  pessoal: { s: ['Alimentação', 'Transporte', 'Lazer', 'Escola e estudos', 'Saúde', 'Compras', 'Assinaturas', 'Dízimo e ofertas', 'Contas fixas', 'Outros'], e: ['Mesada ou presente', 'Empresa (retirada)', 'Freelas e serviços', 'Outros'] },
  empresa: { s: ['Ferramentas e assinaturas', 'Marketing', 'Impostos', 'Serviços de terceiros', 'Contas fixas', 'Outros'], e: ['Clientes e vendas', 'Outros'] }
};
const LIVROS = [['Gênesis', 50], ['Êxodo', 40], ['Levítico', 27], ['Números', 36], ['Deuteronômio', 34], ['Josué', 24], ['Juízes', 21], ['Rute', 4], ['1 Samuel', 31], ['2 Samuel', 24], ['1 Reis', 22], ['2 Reis', 25], ['1 Crônicas', 29], ['2 Crônicas', 36], ['Esdras', 10], ['Neemias', 13], ['Ester', 10], ['Jó', 42], ['Salmos', 150], ['Provérbios', 31], ['Eclesiastes', 12], ['Cantares', 8], ['Isaías', 66], ['Jeremias', 52], ['Lamentações', 5], ['Ezequiel', 48], ['Daniel', 12], ['Oseias', 14], ['Joel', 3], ['Amós', 9], ['Obadias', 1], ['Jonas', 4], ['Miqueias', 7], ['Naum', 3], ['Habacuque', 3], ['Sofonias', 3], ['Ageu', 2], ['Zacarias', 14], ['Malaquias', 4],
  ['Mateus', 28], ['Marcos', 16], ['Lucas', 24], ['João', 21], ['Atos', 28], ['Romanos', 16], ['1 Coríntios', 16], ['2 Coríntios', 13], ['Gálatas', 6], ['Efésios', 6], ['Filipenses', 4], ['Colossenses', 4], ['1 Tessalonicenses', 5], ['2 Tessalonicenses', 3], ['1 Timóteo', 6], ['2 Timóteo', 4], ['Tito', 3], ['Filemom', 1], ['Hebreus', 13], ['Tiago', 5], ['1 Pedro', 5], ['2 Pedro', 3], ['1 João', 5], ['2 João', 1], ['3 João', 1], ['Judas', 1], ['Apocalipse', 22]];
const AT_N = 39;
const TOTAL_CAPS = LIVROS.reduce((s, l) => s + l[1], 0);
const INTERVALOS = [1, 3, 7, 14, 30];

const ICONS = {
  hoje: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  rotina: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  saude: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z"/>',
  fin: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',
  mais: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  metas: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  proj: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v12"/>',
  ideias: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  estudos: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
  palavra: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  diario: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13 7l4 4"/>',
  revisao: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  ajustes: '<path d="M4 6h10M20 6h0M4 12h4M14 12h6M4 18h12M20 18h0"/><circle cx="17" cy="6" r="2"/><circle cx="11" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>'
};
const icon = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const LOGO = `<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><line x1="12" y1="62.5" x2="52" y2="62.5" stroke="currentColor" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="7" r="4" fill="currentColor"/><line x1="32" y1="11" x2="32" y2="33" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M32 31 L44 46 L32 61 L20 46 Z" fill="var(--accent)"/><path d="M32 36 L39 46 L32 55 Z" fill="#fff" fill-opacity=".28"/></svg>`;

const NAV = [
  { id: 'hoje', l: 'Hoje' }, { id: 'rotina', l: 'Rotina' }, { id: 'saude', l: 'Saúde' }, { id: 'fin', l: 'Dinheiro' },
  { id: 'palavra', l: 'Palavra' }, { id: 'metas', l: 'Metas' }, { id: 'proj', l: 'Projetos' }, { id: 'ideias', l: 'Ideias' },
  { id: 'estudos', l: 'Estudos' }, { id: 'pessoas', l: 'Pessoas' }, { id: 'diario', l: 'Diário' }, { id: 'revisao', l: 'Revisão' }, { id: 'ajustes', l: 'Ajustes' }
];
const MAIS = ['palavra', 'metas', 'proj', 'ideias', 'estudos', 'pessoas', 'diario', 'revisao', 'ajustes'];

/* ============ modelo inicial (semana de Lucas) ============ */
function tplBlocos() {
  const B = [], all = [0, 1, 2, 3, 4, 5, 6], wk = [1, 2, 3, 4, 5];
  const add = (t, ini, fim, dias, cat) => B.push({ id: nid(), t, ini, fim, dias, cat });
  add('Acordar, oração e Palavra', '05:30', '06:00', wk, 'deus');
  add('Arrumar e café da manhã', '06:00', '06:30', wk, 'casa');
  add('Ir para a escola', '06:30', '07:00', wk, 'escola');
  add('Escola (integral)', '07:00', '16:00', [1, 2, 4], 'escola');
  add('Escola', '07:00', '12:30', [3, 5], 'escola');
  add('Voltar para casa e descansar', '16:00', '16:30', [1, 2, 4], 'casa');
  add('Estudos da escola', '16:30', '17:15', [1, 2, 4], 'estudo');
  add('Almoço e descanso', '13:00', '13:45', [3, 5], 'casa');
  add('Estudos da escola', '13:45', '14:30', [3, 5], 'estudo');
  add('Empresa e projetos', '14:30', '16:30', [3, 5], 'empresa');
  add('Treino', '17:00', '18:00', [3, 5], 'treino');
  add('Treino', '18:00', '19:00', [1], 'treino');
  add('Empresa e projetos (bloco curto)', '17:30', '18:15', [2, 4], 'empresa');
  add('Acordar, oração e Palavra', '07:30', '08:00', [0, 6], 'deus');
  add('Empresa e projetos', '09:00', '11:00', [6], 'empresa');
  add('Trabalhos da escola', '11:00', '12:00', [6], 'estudo');
  add('Família e amigos', '15:00', '17:00', [6], 'lazer');
  add('Família e amigos', '10:00', '12:00', [0], 'lazer');
  add('Revisão semanal', '18:00', '18:30', [0], 'plan');
  add('Planejar a semana', '18:30', '19:00', [0], 'plan');
  add('Jantar e família', '19:00', '19:45', all, 'casa');
  add('Leitura e trilhas de estudo', '20:00', '20:45', all, 'estudo');
  add('Planejar o amanhã', '21:00', '21:15', [0, 1, 2, 3, 4], 'plan');
  add('Oração à noite, sem celular', '21:30', '22:00', all, 'deus');
  add('Dormir', '22:00', '', [0, 1, 2, 3, 4], 'sono');
  add('Dormir', '23:00', '', [5, 6], 'sono');
  return B;
}
function tplHabitos() {
  const all = [0, 1, 2, 3, 4, 5, 6];
  return [
    { id: nid(), t: 'Acordar às 5:30', dias: [1, 2, 3, 4, 5] },
    { id: nid(), t: 'Oração e Palavra pela manhã', dias: all },
    { id: nid(), t: 'Estudar ou ler 30 a 45 min', dias: all },
    { id: nid(), t: 'Treino', dias: [1, 3, 5] },
    { id: nid(), t: 'Sem celular depois das 21:30', dias: all },
    { id: nid(), t: 'Oração à noite', dias: all },
    { id: nid(), t: 'Dormir às 22h', dias: [0, 1, 2, 3, 4] }
  ];
}
function tplMetas(d) {
  const p = addDays(d, 30);
  return [
    ['Seguir a rotina por 5 dias seguidos', 'Rotina'], ['Dormir às 22h por 7 dias', 'Saúde'], ['Treinar 3 vezes em uma semana', 'Saúde'],
    ['Lançar todos os gastos por 7 dias', 'Dinheiro'], ['Ler a Palavra todos os dias de uma semana', 'Espiritual']
  ].map(([t, area]) => ({ id: nid(), t, area, prazo: p, done: false, doneAt: '' }));
}
function seed(nome) {
  const d = today();
  const wal = () => ({ tx: [], contas: [], prev: [], saldoIni: 0, reserva: 0 });
  return {
    config: { v: 1, nome, metaSono: 8, metaAgua: 8, metaTela: 120, dizimoPct: 10, criado: d },
    rotina: { v: 1, blocos: tplBlocos(), habitos: tplHabitos(), tarefas: [], feito: {}, hab: {}, foco: {} },
    saude: { v: 1, dias: {} },
    fin: { v: 1, pessoal: wal(), empresa: wal(), desejos: [] },
    metas: { v: 1, metas: tplMetas(d), conquistas: [] },
    proj: { v: 1, projetos: [], ideias: [] },
    estudos: { v: 1, trilhas: ['Filosofia', 'História e grandes personalidades', 'Finanças e negócios', 'Idiomas', 'Curso técnico'].map(n => ({ id: nid(), nome: n, itens: [] })) },
    palavra: { v: 1, atual: '', lidos: {}, notas: [], oracoes: [], versiculos: [] },
    pessoas: { v: 1, lista: [] },
    diario: { v: 1, entradas: {}, principios: [], revisoes: {} }
  };
}

/* ============ estado e persistência ============ */
const KEYS = ['config', 'rotina', 'saude', 'fin', 'metas', 'proj', 'estudos', 'palavra', 'pessoas', 'diario'];
let S = {}, db = null, dl = null, base = null, ready = false, mode = 'load', loadSlow = false, syncOk = true, modalN = 0;
const ui = { tab: 'hoje', rd: new Date().getDay(), rsub: 'semana', tf: 'Todas', sd: '', w: 'pessoal', fsub: 'resumo', mes: mesOf(today()), pv: 'kanban', openProj: null, itag: '', ma: 'Todas', msub: 'metas', psub: 'leitura', dsub: 'diario', timer: null, focus: null, lq: 'abertos' };
const dirty = {}, writing = {}, pend = {}, tmr = {}, lastJ = {};
const LS = 'prumo:';
const lsGet = k => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { } };

function touch(k) { dirty[k] = true; clearTimeout(tmr[k]); tmr[k] = setTimeout(() => flush(k), 400); }
async function flush(k) {
  if (!S[k]) return;
  if (writing[k]) { pend[k] = true; return; }
  writing[k] = true; dirty[k] = false;
  try {
    const body = JSON.parse(JSON.stringify(S[k]));
    const j = JSON.stringify(body);
    if (j.length > 240000) toast('Esta área está perto do limite de tamanho. Apague itens antigos.');
    lastJ[k] = j;
    if (db && base) await db.doc(base + '/' + k).set(body); else lsSet(k, body);
    syncOk = true;
  } catch (e) {
    if (syncOk) toast('Não consegui salvar agora. Vou tentar de novo.');
    syncOk = false; dirty[k] = true; setTimeout(() => flush(k), 5000);
  }
  writing[k] = false;
  if (pend[k]) { pend[k] = false; flush(k); }
}
function subscribe() {
  const t = setTimeout(() => { loadSlow = true; render(); }, 10000);
  db.collection(base).onSnapshot(snap => {
    let ch = false;
    snap.docs.forEach(d => {
      const k = d.id;
      if (!KEYS.includes(k) || dirty[k] || writing[k]) return;
      const j = JSON.stringify(d.data());
      if (j !== lastJ[k]) { lastJ[k] = j; S[k] = JSON.parse(j); ch = true; }
    });
    if ((snap.docs.length || !snap.metadata.fromCache) && !ready) { ready = true; ch = true; }
    if (!snap.metadata.fromCache) { clearTimeout(t); if (loadSlow) { loadSlow = false; ch = true; } }
    if (ch && !modalN) render();
  }, () => { clearTimeout(t); mode = 'erro'; render(); });
}
async function boot() {
  render();
  let user = null;
  try {
    if (typeof claude !== 'undefined') {
      [user, db, dl] = await Promise.all([claude.use('user'), claude.use('db'), claude.use('downloads')]);
    }
  } catch (e) { db = null; }
  let id = null;
  try { id = user ? await user.id() : null; } catch (e) { }
  if (db && id) { base = 'data/users/' + id; mode = 'nuvem'; subscribe(); }
  else {
    db = null; mode = 'local';
    KEYS.forEach(k => { const v = lsGet(k); if (v) S[k] = v; });
    ready = true; render();
  }
  setInterval(tick, 1000);
}
function upd(k, fn) { fn(S[k]); touch(k); render(); }

/* ============ formulário em janela ============ */
function fieldHTML(f, v) {
  const id = 'f_' + f.k, L = `<label for="${id}">${esc(f.l)}</label>`;
  if (f.t === 'note') return `<p class="muted">${esc(f.l)}</p>`;
  if (f.t === 'area') return `<div class="fld">${L}<textarea id="${id}" name="${f.k}" rows="${f.rows || 4}">${esc(v ?? '')}</textarea></div>`;
  if (f.t === 'sel') {
    const o = (f.o || []).map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('');
    return `<div class="fld">${L}<select id="${id}" name="${f.k}">${o}</select></div>`;
  }
  if (f.t === 'chk') return `<div class="fld"><label class="chk" for="${id}"><input type="checkbox" id="${id}" name="${f.k}" ${v ? 'checked' : ''}> ${esc(f.l)}</label></div>`;
  if (f.t === 'days') return `<div class="fld"><span class="lbl">${esc(f.l)}</span><div class="days">${DOW.map((n, i) => `<label class="dchip"><input type="checkbox" name="${f.k}" value="${i}" ${(v || []).includes(i) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>`;
  const type = f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : f.t === 'time' ? 'time' : 'text';
  return `<div class="fld">${L}<input id="${id}" name="${f.k}" type="${type}" ${f.t === 'num' ? `step="${f.step || 'any'}" inputmode="decimal"` : ''} value="${esc(v ?? '')}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''}></div>`;
}
function collect(form, fields) {
  const o = {};
  for (const f of fields) {
    if (f.t === 'note') continue;
    if (f.t === 'days') o[f.k] = [...form.querySelectorAll(`[name="${f.k}"]:checked`)].map(x => +x.value);
    else if (f.t === 'chk') o[f.k] = form.elements[f.k].checked;
    else { let v = form.elements[f.k].value; if (f.t === 'num') v = v === '' ? null : Number(v); else v = v.trim(); o[f.k] = v; }
  }
  return o;
}
function openForm(o) {
  const bg = document.createElement('div'); bg.className = 'mbg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><h3>${esc(o.title)}</h3><form novalidate>${o.fields.map(f => fieldHTML(f, (o.vals || {})[f.k])).join('')}<p class="err" hidden></p><div class="mact">${o.onDel ? '<button type="button" class="btn bad sm" data-m="del">Excluir</button>' : ''}<span class="sp"></span><button type="button" class="btn ghost" data-m="x">Cancelar</button><button type="submit" class="btn pri">${o.ok || 'Salvar'}</button></div></form></div>`;
  document.body.appendChild(bg); modalN++;
  const end = () => { bg.remove(); modalN = Math.max(0, modalN - 1); render(); };
  const form = bg.querySelector('form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = collect(form, o.fields);
    const miss = o.fields.find(f => f.req && (v[f.k] === '' || v[f.k] == null || (Array.isArray(v[f.k]) && !v[f.k].length)));
    if (miss) { const p = form.querySelector('.err'); p.hidden = false; p.textContent = 'Preencha: ' + miss.l + '.'; return; }
    o.onSave(v); end();
  });
  bg.addEventListener('click', e => {
    const m = e.target.dataset && e.target.dataset.m;
    if (e.target === bg || m === 'x') end();
    else if (m === 'del') {
      if (!e.target.dataset.armed) { e.target.dataset.armed = '1'; e.target.textContent = 'Toque de novo para excluir'; }
      else { o.onDel(); end(); }
    }
  });
  bg.addEventListener('keydown', e => { if (e.key === 'Escape') end(); });
  const first = form.querySelector('input:not([type=checkbox]),textarea,select'); if (first) first.focus();
}
function toast(m) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3600);
}
