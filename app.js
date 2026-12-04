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
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) { } };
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
  play: '<path d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  task: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  drop: '<path d="M12 2.7s7 7.4 7 12.3a7 7 0 0 1-14 0c0-4.9 7-12.3 7-12.3z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  skip: '<path d="M5 5l9 7-9 7z"/><path d="M19 5v14"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  leaf: '<path d="M12 3c4 2.6 5.6 6.6 4.3 10-.8 2.2-2.4 3.4-4.3 3.6-1.9-.2-3.5-1.4-4.3-3.6C6.4 9.6 8 5.6 12 3z"/><path d="M12 21V7"/>'
};
const icon = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const LOGO = (s = 30) => `<img src="/icons/logo.svg?v=3" width="${s}" height="${s}" alt="" style="border-radius:${Math.round(s * .23)}px;flex:none">`;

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
const NOTIF0 = () => ({ on: false, blocos: true, antes: 5, manha: true, tarefas: true, habitos: true, agua: true, contas: true, pessoas: true, palavra: true, metas: true });
function seed(nome) {
  const d = today();
  const wal = () => ({ tx: [], contas: [], prev: [], saldoIni: 0, reserva: 0 });
  return {
    config: { v: 2, nome, metaSono: 8, metaAgua: 8, metaTela: 120, dizimoPct: 10, focoMin: 25, criado: d, notif: NOTIF0() },
    rotina: { v: 1, blocos: tplBlocos(), habitos: tplHabitos(), tarefas: [], feito: {}, hab: {}, foco: {} },
    saude: { v: 1, dias: {} },
    fin: { v: 1, pessoal: wal(), empresa: wal(), desejos: [] },
    metas: { v: 1, metas: tplMetas(d), conquistas: [] },
    proj: { v: 1, projetos: [], ideias: [] },
    estudos: { v: 1, trilhas: ['Filosofia', 'História e grandes personalidades', 'Finanças e negócios', 'Idiomas', 'Curso técnico'].map(n => ({ id: nid(), nome: n, itens: [] })) },
    palavra: { v: 1, atual: '', lidos: {}, notas: [], oracoes: [], versiculos: [] },
    pessoas: { v: 1, lista: [] },
    diario: { v: 1, entradas: {}, principios: [], revisoes: {} },
    feed: { v: 1, itens: [] }
  };
}
/* completa dados antigos (versão do artifact) com os campos novos */
function migrate() {
  if (!S.config) return;
  const c = S.config;
  if (!c.notif) c.notif = NOTIF0();
  else c.notif = Object.assign(NOTIF0(), c.notif);
  try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (tz && c.tz !== tz) { c.tz = tz; if (ready) touch('config'); } } catch (e) { }
  if (!S.feed) S.feed = { v: 1, itens: [] };
  if (!c.focoMin) c.focoMin = 25;
  if (S.rotina && !S.rotina.foco) S.rotina.foco = {};
  if (!Array.isArray(c.catsT) || !c.catsT.length) c.catsT = ['Escola', 'Empresa', 'Pessoal', 'Estudos'];
  if (!Array.isArray(c.hojeSec)) c.hojeSec = SECS.map(x => ({ id: x[0], on: true }));
  SECS.forEach(x => { if (!c.hojeSec.some(y => y.id === x[0])) c.hojeSec.push({ id: x[0], on: true }); });
  c.hojeSec = c.hojeSec.filter(y => SECS.some(x => x[0] === y.id));
}
const SECS = [['stats', 'Indicadores (água, sono, hábitos…)'], ['atencao', 'Precisa de atenção'], ['rotina', 'Rotina de hoje'], ['afazeres', 'Afazeres'], ['habitos', 'Hábitos de hoje'], ['feed', 'Atualizações'], ['foco', 'Foco'], ['humor', 'Como você está'], ['principio', 'Princípio do dia']];
const CORES = { verde: ['#3d8a1f', '#eef5e4', '#8fd14f', '#1d2c17'], azul: ['#2f5fd6', '#eaf0fd', '#8aa8ff', '#1b2546'], roxo: ['#6d4ad6', '#f1ecfd', '#b39dff', '#2a2048'], laranja: ['#c2560f', '#fdf0e6', '#ffa463', '#3a2414'], rosa: ['#c03a76', '#fdebf3', '#ff8fbf', '#3d1a2b'], terra: ['#8a5a2b', '#f6ede0', '#d9a876', '#33261a'], musgo: ['#4f6b2c', '#eef2e4', '#a9c27a', '#232b18'] };
const TCORES = ['', '#3d8a1f', '#2f6fe0', '#7a5af0', '#e0682f', '#d1558a', '#c79a14', '#16846f', '#6b7b8c'];
const REP = { dia: 'todo dia', util: 'dias úteis', sem: 'toda semana', mes: 'todo mês' };
const hojeSec = () => { const c = S.config; if (!Array.isArray(c.hojeSec)) migrate(); return c.hojeSec; };
const catsT = () => (S.config && S.config.catsT) || ['Escola', 'Empresa', 'Pessoal', 'Estudos'];
let lastLook = '';
function applyLook() {
  const c = S.config || {}, k = [c.cor || 'verde', c.fonte || 'normal', c.anim || 'on'].join('|');
  if (k === lastLook) return; lastLook = k;
  const [a, as, ad, ads] = CORES[c.cor] || CORES.verde;
  let st = document.getElementById('lookCss'); if (!st) { st = document.createElement('style'); st.id = 'lookCss'; document.head.appendChild(st); }
  st.textContent = `:root{--accent:${a};--accent-soft:${as}}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--accent:${ad};--accent-soft:${ads}}}:root[data-theme="dark"]{--accent:${ad};--accent-soft:${ads}}`;
  document.documentElement.style.fontSize = c.fonte === 'grande' ? '112.5%' : '';
  if (c.anim === 'off') document.documentElement.dataset.anim = 'off'; else delete document.documentElement.dataset.anim;
}
const calmo = () => (S.config && S.config.anim === 'off') || matchMedia('(prefers-reduced-motion: reduce)').matches;
/* folhas caindo para comemorar */
function folhas(n = 26) {
  if (calmo()) return;
  const box = document.createElement('div'); box.className = 'folhas'; box.setAttribute('aria-hidden', 'true');
  const cs = ['#8fd14f', '#6cb93a', '#a6dc6c', '#e9b949', '#f6e4b8'];
  box.innerHTML = Array.from({ length: n }, () => { const x = Math.random() * 100, dl = Math.random() * .6, du = 1.8 + Math.random() * 1.4, r = Math.random() * 360, sz = 12 + Math.random() * 14, dx = (Math.random() - .5) * 160; return `<i style="left:${x}%;width:${sz}px;height:${sz * 1.35}px;background:${cs[Math.floor(Math.random() * cs.length)]};animation-delay:${dl}s;animation-duration:${du}s;--r:${r}deg;--dx:${dx}px"></i>`; }).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
}

/* ============ estado e persistência ============ */
const KEYS = ['config', 'rotina', 'saude', 'fin', 'metas', 'proj', 'estudos', 'palavra', 'pessoas', 'diario', 'feed'];
let S = {}, db = null, dl = null, base = null, ready = false, mode = 'load', loadSlow = false, syncOk = true, modalN = 0, lastTab = '';
const ui = { tab: 'hoje', rd: new Date().getDay(), rsub: 'semana', tf: 'Todas', sd: '', w: 'pessoal', fsub: 'resumo', mes: mesOf(today()), pv: 'kanban', openProj: null, itag: '', ma: 'Todas', msub: 'metas', psub: 'leitura', dsub: 'diario', timer: null, focus: null, lq: 'abertos', rotAll: false, qDia: 'hoje', feedMais: false, feedAntes: false, authTab: 'entrar', authMsg: '', authEmail: '', pulados: [], nowAnim: '', ringFrom: null, ringTo: null };
const dirty = {}, writing = {}, pend = {}, tmr = {}, lastJ = {};
const LS = 'prumo:';
const lsGet = k => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { } };
const IS_ARTIFACT = typeof claude !== 'undefined';
const CFG = window.PRUMO_CFG || {};
const CLOUD = !IS_ARTIFACT && !!(CFG.url && CFG.key);
const DEV = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'celular' : 'computador';
let sb = null, uid = null, userEmail = '', rtChan = null, pushOk = false, online = navigator.onLine, lastRemote = 0;
const lastTs = {};

function touch(k) { dirty[k] = true; clearTimeout(tmr[k]); tmr[k] = setTimeout(() => flush(k), 400); }
async function flush(k) {
  if (!S[k]) return;
  if (writing[k]) { pend[k] = true; return; }
  writing[k] = true; dirty[k] = false;
  try {
    const body = JSON.parse(JSON.stringify(S[k]));
    const j = JSON.stringify(body);
    if (j.length > 240000 && db) toast('Esta área está perto do limite de tamanho. Apague itens antigos.');
    lastJ[k] = j;
    if (db && base) await db.doc(base + '/' + k).set(body);
    else {
      lsSet(k, body);
      if (mode === 'nuvem' && sb) {
        const ts = new Date().toISOString(); lastTs[k] = ts;
        const { error } = await sb.from('prumo_docs').upsert({ user_id: uid, k, data: body, updated_at: ts });
        if (error) throw error;
      }
    }
    if (!syncOk) { syncOk = true; if (!modalN) render(); }
  } catch (e) {
    if (syncOk && navigator.onLine) toast('Não consegui sincronizar agora. Vou tentar de novo.');
    syncOk = false; dirty[k] = true; setTimeout(() => flush(k), navigator.onLine ? 5000 : 15000);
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
    if (ch) migrate();
    if (ch && !modalN) render();
  }, () => { clearTimeout(t); mode = 'erro'; render(); });
}
async function boot() {
  applyTheme();
  const q = new URLSearchParams(location.search);
  if (q.get('tab') && (NAV.some(n => n.id === q.get('tab')) || q.get('tab') === 'mais')) ui.tab = q.get('tab');
  const tm = lsGet('timer'); if (tm && tm.end > Date.now()) ui.timer = tm;
  render();
  let user = null;
  try {
    if (IS_ARTIFACT) {
      [user, db, dl] = await Promise.all([claude.use('user'), claude.use('db'), claude.use('downloads')]);
    }
  } catch (e) { db = null; }
  let id = null;
  try { id = user ? await user.id() : null; } catch (e) { }
  if (db && id) { base = 'data/users/' + id; mode = 'nuvem'; subscribe(); }
  else {
    db = null;
    KEYS.forEach(k => { const v = lsGet(k); if (v) S[k] = v; });
    migrate();
    let session = null, cloudErr = false;
    if (CLOUD) {
      try { session = await cloudInit(); } catch (e) { cloudErr = true; }
    }
    if (session) await startCloud(session);
    else if (CLOUD && cloudErr && lsGet('owner') && S.config) { mode = 'nuvem-off'; ready = true; render(); }
    else if (CLOUD && !lsGet('semConta')) { mode = 'auth'; ready = true; render(); }
    else { mode = 'local'; ready = true; render(); }
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  }
  if (q.get('q') === 'gasto' && S.config) setTimeout(() => A.qa('gasto'), 300);
  if (q.has('tab') || q.has('q') || q.has('src')) history.replaceState(null, '', '/');
  setInterval(tick, 1000);
  setTimeout(checkNotifs, 2500);
  if (!IS_ARTIFACT && 'serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => { });
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.tab) A.go(e.data.tab); });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) { if (mode === 'nuvem') pull(); render(); checkNotifs(); } });
  window.addEventListener('online', () => { online = true; if (mode === 'nuvem') { KEYS.forEach(k => { if (dirty[k]) flush(k); }); pull(); } if (!modalN) render(); });
  window.addEventListener('offline', () => { online = false; if (!modalN) render(); });
  setInterval(() => { if (mode === 'nuvem' && !document.hidden) pull(); }, 60000);
}

/* ============ nuvem: login, sincronização e push ============ */
function loadScript(src) { return new Promise((ok, err) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = err; document.head.appendChild(s); }); }
async function cloudInit() {
  if (!window.supabase) await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js');
  sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((ev, sess) => {
    if (ev === 'PASSWORD_RECOVERY') setTimeout(A.novaSenha, 300);
    if (ev === 'SIGNED_OUT' && mode === 'nuvem') { mode = 'auth'; render(); }
    if (ev === 'SIGNED_IN' && sess && mode === 'auth') startCloud(sess);
  });
  const { data } = await sb.auth.getSession();
  return data.session;
}
async function startCloud(session) {
  if (mode === 'nuvem' && uid === session.user.id) return;
  uid = session.user.id; userEmail = session.user.email || '';
  const owner = lsGet('owner');
  if (owner && owner !== uid) { KEYS.forEach(k => { delete S[k]; try { localStorage.removeItem(LS + k); } catch (e) { } }); }
  mode = 'nuvem';
  if (S.config && owner === uid) ready = true;
  render();
  await pull(true, !owner);
  lsSet('owner', uid); lsSet('semConta', null);
  if (rtChan) sb.removeChannel(rtChan);
  rtChan = sb.channel('prumo-' + uid)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'prumo_docs', filter: 'user_id=eq.' + uid }, p => { if (p.new && p.new.k) applyRemote([p.new]); })
    .subscribe();
  setupPush();
}
/* aplica dados que chegaram da nuvem (de outro aparelho) */
function applyRemote(rows) {
  let ch = false;
  rows.forEach(r => {
    if (!KEYS.includes(r.k) || dirty[r.k] || writing[r.k]) return;
    if (lastTs[r.k] && r.updated_at && r.updated_at < lastTs[r.k]) return;
    const j = JSON.stringify(r.data);
    if (j === lastJ[r.k]) return;
    lastJ[r.k] = j; S[r.k] = r.data; lsSet(r.k, r.data); if (r.updated_at) lastTs[r.k] = r.updated_at; ch = true;
  });
  if (!ch) return;
  migrate(); ready = true;
  if (Date.now() - lastRemote > 8000 && S.config) toast('Atualizado com o outro aparelho.');
  lastRemote = Date.now();
  if (!modalN) render(); else pendRender = true;
}
let pulling = false, pendRender = false;
async function pull(first, askMerge) {
  if (!sb || !uid || pulling) return;
  pulling = true;
  try {
    const { data, error } = await sb.from('prumo_docs').select('k,data,updated_at');
    if (error) throw error;
    if (!data.length) {
      if (first && S.config) { KEYS.forEach(k => { if (S[k]) touch(k); }); toast('Seus dados deste aparelho foram enviados para a sua conta.'); }
    } else if (first && askMerge && S.config) {
      pulling = false;
      return new Promise(res => openForm({
        title: 'Este aparelho já tem dados', fields: [{ t: 'note', k: 'n', l: 'Sua conta também já tem dados. Qual você quer usar?' }, { k: 'q', l: 'Usar', t: 'sel', o: [['nuvem', 'Os dados da minha conta (recomendado)'], ['local', 'Os dados deste aparelho, substituindo os da conta']] }],
        vals: { q: 'nuvem' }, ok: 'Continuar', noCancel: true,
        onSave: v => { if (v.q === 'local') KEYS.forEach(k => { if (S[k]) touch(k); }); else { KEYS.forEach(k => { delete S[k]; delete lastJ[k]; }); applyRemote(data); } res(); }
      }));
    } else applyRemote(data);
    syncOk = true;
  } catch (e) { syncOk = false; }
  pulling = false; ready = true;
  if (!modalN) render();
}
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function setupPush() {
  pushOk = false;
  if (mode !== 'nuvem' || !('PushManager' in window) || !('serviceWorker' in navigator) || notifPerm() !== 'granted' || !S.config || !(S.config.notif || {}).on) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const r = await fetch('/api/vapid'); if (!r.ok) return false;
      const { key } = await r.json();
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
    }
    const { error } = await sb.from('prumo_push').upsert({ endpoint: sub.endpoint, user_id: uid, sub: sub.toJSON(), dev: DEV, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
    if (error) return false;
    pushOk = true; if (ui.tab === 'ajustes' && !modalN) render();
    return true;
  } catch (e) { return false; }
}
async function dropPush() {
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (sub) { if (sb && uid) await sb.from('prumo_push').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
  } catch (e) { }
  pushOk = false;
}
/* registro do que aconteceu, mostrado em "Atualizações" na tela Hoje */
function logF(i, t, tab) {
  if (!S.config) return;
  if (!S.feed) S.feed = { v: 1, itens: [] };
  const n = new Date(), lim = addDays(today(), -14);
  S.feed.itens.unshift({ id: nid(), d: today(), at: pad(n.getHours()) + ':' + pad(n.getMinutes()), t, i, tab: tab || '', dev: DEV });
  S.feed.itens = S.feed.itens.filter(x => x.d >= lim).slice(0, 200);
  touch('feed');
}
function upd(k, fn) { fn(S[k]); touch(k); render(); }

/* ============ tema ============ */
function applyTheme() {
  const t = lsGet('tema') || 'auto', r = document.documentElement;
  if (t === 'auto') delete r.dataset.theme; else r.dataset.theme = t === 'escuro' ? 'dark' : 'light';
}

/* ============ formulário em janela ============ */
function fieldHTML(f, v) {
  const id = 'f_' + f.k, L = `<label for="${id}">${esc(f.l)}</label>`;
  if (f.t === 'note') return `<p class="muted">${f.html ? f.l : esc(f.l)}</p>`;
  if (f.t === 'area') return `<div class="fld">${L}<textarea id="${id}" name="${f.k}" rows="${f.rows || 4}">${esc(v ?? '')}</textarea></div>`;
  if (f.t === 'sel') {
    const o = (f.o || []).map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('');
    return `<div class="fld">${L}<select id="${id}" name="${f.k}">${o}</select></div>`;
  }
  if (f.t === 'cor') return `<div class="fld"><span class="lbl">${esc(f.l)}</span><div class="sw">${TCORES.map((x, i) => `<label class="swc" title="${x ? 'Cor ' + i : 'Sem cor'}"><input type="radio" name="${f.k}" value="${x}" ${(v || '') === x ? 'checked' : ''}><span style="${x ? 'background:' + x : ''}" class="${x ? '' : 'none'}"></span></label>`).join('')}</div></div>`;
  if (f.t === 'chk') return `<div class="fld"><label class="chk" for="${id}"><input type="checkbox" id="${id}" name="${f.k}" ${v ? 'checked' : ''}> ${esc(f.l)}</label></div>`;
  if (f.t === 'days') return `<div class="fld"><span class="lbl">${esc(f.l)}</span><div class="days">${DOW.map((n, i) => `<label class="dchip"><input type="checkbox" name="${f.k}" value="${i}" ${(v || []).includes(i) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>`;
  const type = f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : f.t === 'time' ? 'time' : f.t === 'tel' ? 'tel' : 'text';
  return `<div class="fld">${L}<input id="${id}" name="${f.k}" type="${type}" ${f.t === 'num' ? `step="${f.step || 'any'}" inputmode="decimal"` : ''} value="${esc(v ?? '')}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''}></div>`;
}
function collect(form, fields) {
  const o = {};
  for (const f of fields) {
    if (f.t === 'note') continue;
    if (f.t === 'days') o[f.k] = [...form.querySelectorAll(`[name="${f.k}"]:checked`)].map(x => +x.value);
    else if (f.t === 'chk') o[f.k] = form.elements[f.k].checked;
    else if (f.t === 'cor') o[f.k] = (form.querySelector(`[name="${f.k}"]:checked`) || {}).value || '';
    else { let v = form.elements[f.k].value; if (f.t === 'num') v = v === '' ? null : Number(v); else v = v.trim(); o[f.k] = v; }
  }
  return o;
}
function openForm(o) {
  const bg = document.createElement('div'); bg.className = 'mbg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><h3>${esc(o.title)}</h3><form novalidate>${o.fields.map(f => f.half ? `<div class="half">${fieldHTML(f, (o.vals || {})[f.k])}</div>` : fieldHTML(f, (o.vals || {})[f.k])).join('')}<p class="err" hidden></p><div class="mact">${o.onDel ? '<button type="button" class="btn bad sm" data-m="del">Excluir</button>' : ''}<span class="sp"></span>${o.noCancel ? '' : '<button type="button" class="btn ghost" data-m="x">Cancelar</button>'}<button type="submit" class="btn pri">${o.ok || 'Salvar'}</button></div></form></div>`;
  document.body.appendChild(bg); modalN++;
  const end = () => { if (bg.dataset.closing) return; bg.dataset.closing = '1'; modalN = Math.max(0, modalN - 1); const fin = () => { bg.remove(); render(); }; if (calmo()) fin(); else { bg.classList.add('closing'); setTimeout(fin, 200); } };
  const form = bg.querySelector('form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = collect(form, o.fields);
    const miss = o.fields.find(f => f.req && (v[f.k] === '' || v[f.k] == null || (Array.isArray(v[f.k]) && !v[f.k].length)));
    if (miss) { const p = form.querySelector('.err'); p.hidden = false; p.textContent = 'Preencha: ' + miss.l + '.'; return; }
    if (o.onSave) o.onSave(v); end();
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
  const first = form.querySelector('input:not([type=checkbox]),textarea,select'); if (first && !o.noFocus) first.focus();
}
/* janela com botões grandes; fecha sozinha quando um deles é tocado */
function openSheet(title, items) {
  const bg = document.createElement('div'); bg.className = 'mbg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="sheet-grid">${items.map(i => `<button data-a="${i.a}" data-p="${esc(i.p || '')}">${icon(i.i)}<span>${esc(i.l)}</span></button>`).join('')}</div><button class="btn ghost" data-m="x">Fechar</button></div>`;
  document.body.appendChild(bg); modalN++;
  const end = () => { if (!bg.isConnected) return; bg.remove(); modalN = Math.max(0, modalN - 1); };
  bg.addEventListener('click', e => { if (e.target === bg || (e.target.dataset && e.target.dataset.m === 'x')) { end(); render(); } else if (e.target.closest('[data-a]')) end(); });
  bg.addEventListener('keydown', e => { if (e.key === 'Escape') { end(); render(); } });
  const b = bg.querySelector('[data-a]'); if (b) b.focus();
}
function toast(m) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3600);
}
/* ============ regras de negócio ============ */
const blocosDia = d => S.rotina.blocos.filter(b => b.dias.includes(dow(d))).sort((a, b) => toMin(a.ini) - toMin(b.ini));
const habsDia = d => S.rotina.habitos.filter(h => h.dias.includes(dow(d)));
const habDone = (h, d) => (S.rotina.hab[d] || []).includes(h.id);
const fimDe = b => b.fim ? toMin(b.fim) : toMin(b.ini) + 30;
const getDia = d => S.saude.dias[d] || {};
function streak(h) {
  let d = today(), n = 0;
  for (let i = 0; i < 400; i++) {
    if (h.dias.includes(dow(d))) { if (habDone(h, d)) n++; else if (d !== today()) break; }
    d = addDays(d, -1);
  }
  return n;
}
function bestStreak(h) {
  let run = 0, best = 0;
  for (let i = 120; i >= 0; i--) {
    const d = addDays(today(), -i);
    if (!h.dias.includes(dow(d))) continue;
    if (habDone(h, d)) { run++; best = Math.max(best, run); } else if (d !== today()) run = 0;
  }
  return best;
}
const saldoAtual = w => { const W = S.fin[w]; return W.saldoIni + sum(W.tx.filter(x => x.data <= today()), x => x.tipo === 'e' ? x.v : -x.v); };
const dueOf = (c, m) => m + '-' + pad(Math.min(c.dia, lastDay(m)));
function previsao(w) {
  const Wl = S.fin[w], t = today(), end = addDays(t, 30);
  const saldo = saldoAtual(w), ev = [];
  const ms = [...new Set([mesOf(t), mesOf(end)])];
  Wl.contas.forEach(c => ms.forEach(m => { const due = dueOf(c, m); if (due >= t && due <= end && !(c.pagos || {})[m]) ev.push({ data: due, desc: c.t, v: -c.v }); }));
  Wl.prev.filter(p => !p.rec && p.data <= end).forEach(p => ev.push({ data: p.data < t ? t : p.data, desc: p.t, v: p.v }));
  Wl.tx.filter(x => x.data > t && x.data <= end).forEach(x => ev.push({ data: x.data, desc: x.desc || x.cat, v: x.tipo === 'e' ? x.v : -x.v }));
  ev.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
  let run = saldo; ev.forEach(e => { run += e.v; e.saldo = run; });
  return { saldo, ev, fim: run, min: Math.min(saldo, ...ev.map(e => e.saldo)) };
}
const capsDe = l => Object.keys(S.palavra.lidos[l] || {}).length;
const totalCaps = () => sum(LIVROS, l => capsDe(l[0]));
const diasLeitura = () => { const s = new Set(); Object.values(S.palavra.lidos).forEach(o => Object.values(o).forEach(d => s.add(d))); return s; };
function streakLeitura() { const s = diasLeitura(); let d = today(), n = 0; if (!s.has(d)) d = addDays(d, -1); while (s.has(d)) { n++; d = addDays(d, -1); } return n; }
const versDue = () => S.palavra.versiculos.filter(v => v.next <= today());
const pessoaAtraso = p => p.ultimo ? diffDays(p.ultimo, today()) - (p.cada || 14) : 0;
function proxAniv(p) {
  if (!p.aniv) return null;
  const [, m, d] = p.aniv.split('-'); const t = today(); const y = +t.slice(0, 4);
  let alvo = `${y}-${m}-${d}`; if (alvo < t) alvo = `${y + 1}-${m}-${d}`;
  return { data: alvo, em: diffDays(t, alvo) };
}
/* progresso do dia: hábitos + blocos (sem sono) concluídos */
function progDia(d) {
  const hab = habsDia(d), bl = blocosDia(d).filter(b => b.cat !== 'sono'), fe = S.rotina.feito[d] || [];
  const tot = hab.length + bl.length, ok = hab.filter(h => habDone(h, d)).length + bl.filter(b => fe.includes(b.id)).length;
  return tot ? Math.round(ok / tot * 100) : 0;
}
function weekStats(ws) {
  const t = today(); let hA = 0, hD = 0, bA = 0, bD = 0; const sono = [], agua = []; let treinos = 0, foco = 0, e = 0, s = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i); if (d > t) break;
    habsDia(d).forEach(h => { hA++; if (habDone(h, d)) hD++; });
    blocosDia(d).filter(b => b.cat !== 'sono').forEach(b => { bA++; if ((S.rotina.feito[d] || []).includes(b.id)) bD++; });
    const dia = getDia(d); if (dia.sonoH != null) sono.push(dia.sonoH); if (dia.agua != null) agua.push(dia.agua);
    if (dia.treino && dia.treino.feito) treinos++;
    foco += ((S.rotina.foco || {})[d] || {}).min || 0;
    S.fin.pessoal.tx.filter(x => x.data === d).forEach(x => { if (x.tipo === 'e') e += x.v; else s += x.v; });
  }
  const metas = S.metas.metas.filter(m => m.done && m.doneAt >= ws && m.doneAt <= addDays(ws, 6)).length;
  const avg = a => a.length ? sum(a, x => x) / a.length : null;
  return { hA, hD, bA, bD, sono: avg(sono), agua: avg(agua), treinos, foco, e, s, metas };
}
function badges() {
  const R = S.rotina, sd = S.saude.dias, M = S.metas.metas;
  const best = Math.max(0, ...R.habitos.map(bestStreak));
  const nSono = Object.values(sd).filter(x => x.sonoH != null && x.sonoH >= S.config.metaSono).length;
  const nTreino = Object.values(sd).filter(x => x.treino && x.treino.feito).length;
  const diasTx = new Set(S.fin.pessoal.tx.map(x => x.data).concat(S.fin.empresa.tx.map(x => x.data))).size;
  const focoN = sum(Object.values(R.foco || {}), x => x.n || 0);
  return [
    ['Primeira meta', 'Conclua 1 meta', M.some(m => m.done)],
    ['Cinco metas', 'Conclua 5 metas', M.filter(m => m.done).length >= 5],
    ['Sequência de 7', 'Mantenha um hábito por 7 dias', best >= 7],
    ['Sequência de 30', 'Mantenha um hábito por 30 dias', best >= 30],
    ['Sono em dia', `Durma ${S.config.metaSono}h ou mais em 7 dias`, nSono >= 7],
    ['Dez treinos', 'Registre 10 treinos', nTreino >= 10],
    ['Gastos em dia', 'Lance gastos em 7 dias diferentes', diasTx >= 7],
    ['Foco total', 'Complete 10 blocos de foco', focoN >= 10],
    ['50 capítulos', 'Leia 50 capítulos da Palavra', totalCaps() >= 50],
    ['Livro concluído', 'Termine um livro da Bíblia', LIVROS.some(l => capsDe(l[0]) >= l[1])],
    ['Semana revisada', 'Faça uma revisão semanal', Object.keys(S.diario.revisoes).length >= 1],
    ['Um mês de saúde', 'Registre 30 dias de saúde', Object.keys(sd).length >= 30]
  ];
}

/* ============ notificações e instalação ============ */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (ready && !modalN) render(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; toast('Prumo instalado na tela de início.'); });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const notifSupported = () => 'Notification' in window;
const notifPerm = () => notifSupported() ? Notification.permission : 'unsupported';
const canNotify = () => !IS_ARTIFACT && !pushOk && notifPerm() === 'granted' && S.config && S.config.notif && S.config.notif.on;

async function notify(key, title, body, tab = 'hoje', force) {
  const sent = lsGet('nsent') || {};
  if (sent[key] && !force) return;
  sent[key] = today();
  const lim = addDays(today(), -3); Object.keys(sent).forEach(k => { if (sent[k] < lim) delete sent[k]; });
  lsSet('nsent', sent);
  const opt = { body, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png', tag: key, data: { tab }, lang: 'pt-BR' };
  try {
    const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (r) { await r.showNotification(title, opt); return; }
  } catch (e) { }
  try { new Notification(title, opt); } catch (e) { }
}
function pendCount() {
  if (!S.config) return 0;
  const d = today();
  return habsDia(d).filter(h => !habDone(h, d)).length + S.rotina.tarefas.filter(t => !t.done && t.data && t.data <= d).length;
}
function checkNotifs() {
  if (!ready || !S.config) return;
  try { if (navigator.setAppBadge) { const n = pendCount(); n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } } catch (e) { }
  if (!canNotify()) return;
  const n = S.config.notif, d = today(), nm = nowMin();
  if (n.blocos) {
    const antes = Number(n.antes) || 0;
    blocosDia(d).forEach(b => {
      const s = toMin(b.ini);
      if (nm >= s - antes && nm <= s + 1) notify(`b:${d}:${b.id}:${b.ini}`, b.cat === 'sono' ? 'Hora de desligar' : (antes && nm < s ? `Às ${b.ini}` : 'Agora'), b.t, 'hoje');
    });
  }
  if (n.manha && nm >= 6 * 60 && nm < 11 * 60) {
    const hab = habsDia(d).length, tar = S.rotina.tarefas.filter(t => !t.done && t.data && t.data <= d).length;
    const contas = ['pessoal', 'empresa'].reduce((a, w) => a + S.fin[w].contas.filter(c => { const due = dueOf(c, mesOf(d)); return !(c.pagos || {})[mesOf(d)] && due <= addDays(d, 1); }).length, 0);
    const partes = [`${hab} hábito${hab === 1 ? '' : 's'}`]; if (tar) partes.push(`${tar} tarefa${tar === 1 ? '' : 's'}`); if (contas) partes.push(`${contas} conta${contas === 1 ? '' : 's'} vencendo`);
    notify(`m:${d}`, `Bom dia, ${S.config.nome}`, `Hoje: ${partes.join(', ')}. Bora com prumo.`, 'hoje');
  }
  if (n.habitos && nm >= 20 * 60 + 30 && nm < 22 * 60 + 30) {
    const p = habsDia(d).filter(h => !habDone(h, d));
    if (p.length) notify(`h:${d}`, `${p.length} hábito${p.length > 1 ? 's' : ''} pendente${p.length > 1 ? 's' : ''}`, p.map(h => h.t).join(', '), 'hoje');
  }
  if (n.contas && nm >= 9 * 60) ['pessoal', 'empresa'].forEach(w => S.fin[w].contas.forEach(c => {
    const m = mesOf(d), due = dueOf(c, m);
    if (!(c.pagos || {})[m] && (due === d || due === addDays(d, 1))) notify(`c:${d}:${c.id}`, due === d ? 'Conta vence hoje' : 'Conta vence amanhã', `${c.t} (${w}): ${money(c.v)}`, 'fin');
  }));
  if (n.pessoas && nm >= 12 * 60) {
    S.pessoas.lista.forEach(p => { const a = proxAniv(p); if (a && a.em === 0) notify(`a:${d}:${p.id}`, 'Aniversário hoje', `Mande uma mensagem para ${p.nome}.`, 'pessoas'); });
  }
}

/* ============ componentes ============ */
const head = (t, sub, right = '') => `<div class="top"><div><h1>${t}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${right}</div>`;
const card = (title, body, right = '', cls = '') => `<section class="card ${cls}">${title ? `<div class="card-h"><h2>${title}</h2>${right}</div>` : ''}${body}</section>`;
const btn = (label, a, p = '', cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${p !== '' ? `data-p="${esc(p)}"` : ''} ${extra}>${label}</button>`;
const add = (label, a, p = '') => `<button class="btn sm" data-a="${a}" ${p !== '' ? `data-p="${esc(p)}"` : ''}>${icon('plus', 16)} ${label}</button>`;
const edtBtn = (a, p) => `<button class="ib" data-a="${a}" data-p="${esc(p)}" aria-label="Editar">${icon('edit', 18)}</button>`;
const tabs = (cur, list, a) => `<div class="tabs" role="tablist">${list.map(([id, l]) => `<button class="chip ${cur === id ? 'on' : ''}" role="tab" aria-selected="${cur === id}" data-a="${a}" data-p="${id}">${l}</button>`).join('')}</div>`;
const empty = m => `<p class="empty">${m}</p>`;
const prog = (pct, cls = '') => `<div class="prog ${cls}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const rate = (k, v, d) => `<div class="rate" role="group" aria-label="Nota de 1 a 5">${[1, 2, 3, 4, 5].map(i => `<button class="${v === i ? 'on' : ''}" aria-pressed="${v === i}" data-a="sdv" data-p="${k}:${i}" data-d="${d}">${i}</button>`).join('')}</div>`;
const checkRow = (id, a, done, text, sub = '', right = '', d = '') => `<div class="li ${done ? 'dn' : ''}"><input type="checkbox" class="cb" data-a="${a}" data-p="${esc(id)}" ${d ? `data-d="${d}"` : ''} ${done ? 'checked' : ''} aria-label="${esc(text)}"><div class="grow"><div class="t">${esc(text)}</div>${sub ? `<div class="muted sm">${sub}</div>` : ''}</div>${right}</div>`;
const ring = pct => { const c = 2 * Math.PI * 18, from = ui.ringFrom == null ? 0 : ui.ringFrom; ui.ringTo = pct; const da = v => `${(v / 100 * c).toFixed(1)} ${c.toFixed(1)}`; return `<div class="ring" role="img" aria-label="${pct}% do dia concluído"><svg viewBox="0 0 44 44" width="72" height="72"><circle cx="22" cy="22" r="18" fill="none" style="stroke:var(--track)" stroke-width="4.5"/><circle class="rp" cx="22" cy="22" r="18" fill="none" style="stroke:var(--accent)${pct || from ? "" : ";opacity:0"}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${da(from)}" data-to="${da(pct)}" transform="rotate(-90 22 22)"/></svg><b>${pct}%</b></div>`; };

/* ============ telas ============ */
function vLoading() {
  return `<div class="onb"><div class="card" role="status"><div class="row"><img class="loadleaf" src="/icons/logo.svg?v=3" alt=""><h2>Carregando seu Prumo</h2></div>${mode === 'erro' ? '<p class="alert bad">Não consegui abrir seus dados. Feche e abra a página de novo.</p>' : loadSlow ? '<p class="alert">A conexão está lenta. Continuo tentando; seus dados aparecem assim que chegarem.</p>' : '<p class="muted">Abrindo seus dados.</p>'}</div></div>`;
}
function vOnboard() {
  return `<div class="onb"><div class="card"><img class="logo-big" src="/icons/logo.svg?v=3" alt="Logo do Prumo"><h1>Prumo</h1><p class="lead">Rotina, saúde, dinheiro, metas e Palavra no mesmo lugar. Vou montar sua semana com escola integral, estudos, treino, empresa e hora de dormir. Depois você ajusta o que quiser.</p><div class="fld"><label for="onbName">Como você quer ser chamado?</label><input id="onbName" type="text" value="Lucas"></div><button class="btn pri big" data-a="onb">Montar meu Prumo</button><button class="btn ghost big" data-a="importar">Já tenho um backup (.json)</button><p class="muted sm">${mode === 'nuvem' ? 'Seus dados ficam na sua conta e aparecem no celular e no computador.' : 'Seus dados ficam guardados neste aparelho.'} Se você já usava o Prumo no Claude, baixe o backup lá em Ajustes e importe aqui.</p></div></div>`;
}
function vAuth() {
  const cad = ui.authTab === 'criar';
  return `<div class="onb"><div class="card"><img class="logo-big" src="/icons/logo.svg?v=3" alt="Logo do Prumo"><h1>Prumo</h1><p class="lead">Entre para ver sua rotina no celular e no computador, sempre igual, e receber avisos mesmo com o app fechado.</p>
  <div class="seg"><button class="${cad ? '' : 'on'}" data-a="authTab" data-p="entrar">Entrar</button><button class="${cad ? 'on' : ''}" data-a="authTab" data-p="criar">Criar conta</button></div>
  <form id="authForm" class="col" novalidate><div class="fld"><label for="aEmail">E-mail</label><input id="aEmail" type="email" autocomplete="email" inputmode="email" required value="${esc(ui.authEmail || '')}"></div>
  <div class="fld"><label for="aSenha">Senha${cad ? ' (mínimo 6 caracteres)' : ''}</label><input id="aSenha" type="password" autocomplete="${cad ? 'new-password' : 'current-password'}" required></div>
  <p class="err" id="aErr" ${ui.authMsg ? '' : 'hidden'}>${esc(ui.authMsg || '')}</p>
  <button type="submit" class="btn pri big">${cad ? 'Criar minha conta' : 'Entrar'}</button></form>
  ${cad ? '' : '<button class="btn ghost sm" data-a="esqueci">Esqueci a senha</button>'}
  <hr style="border:0;border-top:1px solid var(--line);width:100%;margin:2px 0">
  <button class="btn ghost big" data-a="semConta">Usar sem conta, só neste aparelho</button></div></div>`;
}
function vApp() {
  const t = ui.tab, inMais = t === 'mais' || MAIS.includes(t);
  const bottomIds = ['hoje', 'rotina', 'saude', 'fin'];
  const btxt = id => (NAV.find(n => n.id === id) || { l: 'Mais' }).l;
  const bottom = bottomIds.map(id => `<button class="nv ${t === id ? 'on' : ''}" data-a="go" data-p="${id}" ${t === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${btxt(id)}</span></button>`).join('') + `<button class="nv ${inMais ? 'on' : ''}" data-a="go" data-p="mais">${icon('mais')}<span>Mais</span></button>`;
  const side = NAV.map(n => `<button class="nv ${t === n.id ? 'on' : ''}" data-a="go" data-p="${n.id}" ${t === n.id ? 'aria-current="page"' : ''}>${icon(n.id, 20)}<span>${n.l}</span></button>`).join('');
  const banner = mode === 'nuvem' && loadSlow ? '<div class="banner">Conexão lenta. Os dados podem estar desatualizados por alguns instantes.</div>' : '';
  const V = { hoje: vHoje, rotina: vRotina, saude: vSaude, fin: vFin, mais: vMais, palavra: vPalavra, metas: vMetas, proj: vProj, ideias: vIdeias, estudos: vEstudos, pessoas: vPessoas, diario: vDiario, revisao: vRevisao, ajustes: vAjustes };
  const enter = lastTab !== t; lastTab = t;
  const mbar = t === 'hoje' ? '' : `<div class="mbar">${LOGO(26)}<span>Prumo</span><span class="sp"></span><button class="ib" data-a="go" data-p="ajustes" aria-label="Ajustes">${icon('ajustes', 20)}</button></div>`;
  return `<div class="app"><aside class="side" aria-label="Menu"><div class="brand">${LOGO(34)}Prumo</div>${side}</aside><main class="main ${enter ? 'enter' : ''}" id="main">${mbar}${banner}${(V[t] || vHoje)()}${chaoPagina()}</main><nav class="bottom" aria-label="Menu principal">${bottom}</nav><button class="fab" data-a="fab" aria-label="Adicionar rápido">${icon('plus', 26)}</button></div>`;
}
function vMais() {
  const desc = { palavra: 'Leitura, estudo, oração', metas: 'Metas e conquistas', proj: 'Quadro e lista', ideias: 'Captura rápida', estudos: 'Trilhas e leituras', pessoas: 'Quem cuidar', diario: 'Diário e princípios', revisao: 'Revisão da semana', ajustes: 'Notificações, app, backup' };
  return head('Mais', 'Tudo o que não cabe na barra de baixo') + `<div class="more-grid">${MAIS.map(id => `<button class="${id === 'palavra' ? 'hl' : ''}" data-a="go" data-p="${id}">${icon(id)}<span>${NAV.find(n => n.id === id).l}</span><span class="muted sm" style="font-weight:500">${desc[id]}</span></button>`).join('')}</div>`;
}

/* ---- natureza: chão em camadas e bichinhos ---- */
const capim = (w, y, seed) => { let d = ''; for (let x = -4, i = 0; x < w + 8; x += 7, i++) { const h = 7 + Math.abs(Math.sin(i * 1.7 + seed)) * 9, lean = Math.sin(i * 2.3 + seed) * 3; d += `M${x} ${y}L${(x + 3 + lean).toFixed(1)} ${(y - h).toFixed(1)}L${x + 6} ${y}Z`; } return d; };
const pedras = (L) => L.map(([x, y, rx, ry, c]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`).join('');
const GROUND_HERO = `<svg class="gr" viewBox="0 0 800 64" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<g class="capim"><path d="${capim(800, 24, 1)}" fill="#7cc142"/><path d="${capim(800, 26, 4)}" fill="#8fd14f"/></g>
<path d="M0 22 C120 18 220 26 340 21 S600 17 800 23 V64 H0Z" fill="#8fd14f"/>
<path d="M0 30 C140 26 260 34 400 29 S650 25 800 31 V64 H0Z" fill="#b8693d"/>
<path d="M0 43 C160 39 300 47 460 42 S690 38 800 44 V64 H0Z" fill="#9a5130"/>
<path d="M0 54 C180 51 330 57 500 53 S700 51 800 55 V64 H0Z" fill="#7a3d22"/>
<path d="M120 31 q-3 6 1 11 M126 31 q4 5 1 9 M560 30 q-2 7 2 12 M690 32 q3 5 -1 9" stroke="#e7b48a" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>
${pedras([[230, 37, 4, 2.6, '#7a4a33'], [470, 49, 5, 3, '#6a3d2a'], [650, 38, 3, 2, '#7a4a33'], [60, 50, 3.5, 2.2, '#5e3424'], [330, 58, 6, 3, '#5a3120']])}
</svg>`;
const GROUND_PAGE = `<svg class="gr" viewBox="0 0 800 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<g class="capim"><path d="${capim(800, 22, 7)}" fill="#7cc142"/><path d="${capim(800, 24, 2)}" fill="#8fd14f"/></g>
<path d="M0 20 C150 16 260 24 400 19 S640 15 800 21 V120 H0Z" fill="#8fd14f"/>
<path d="M0 30 C170 25 290 35 430 29 S660 24 800 31 V120 H0Z" fill="#b8693d"/>
<path d="M0 56 C150 50 300 62 470 55 S690 49 800 57 V120 H0Z" fill="#a35a33"/>
<path d="M0 80 C190 74 330 86 500 79 S700 74 800 81 V120 H0Z" fill="#8a4628"/>
<path d="M0 101 C170 97 340 106 520 100 S710 97 800 102 V120 H0Z" fill="#6c341d"/>
<path d="M90 31 q-4 8 1 15 q3 4 0 8 M300 31 q4 7 -1 13 M610 30 q-3 9 2 16 M740 32 q3 6 -2 11" stroke="#e7b48a" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round"/>
${pedras([[180, 47, 6, 3.5, '#7a4a33'], [420, 70, 8, 4.5, '#6a3d2a'], [640, 66, 5, 3, '#7a4a33'], [520, 92, 10, 5.5, '#57301f'], [80, 95, 7, 4, '#5a3120'], [720, 108, 9, 5, '#4f2a1b'], [260, 112, 6, 3.5, '#4f2a1b'], [350, 44, 3, 2, '#6a3d2a']])}
</svg>`;
const JOANINHA = `<svg viewBox="0 0 24 18" width="22" height="17"><circle cx="19" cy="11" r="3.6" fill="#2b1d16"/><ellipse cx="11" cy="11" rx="8" ry="6.4" fill="#e2412f"/><path d="M11 4.6v12.8" stroke="#2b1d16" stroke-width="1"/><circle cx="7.4" cy="9" r="1.4" fill="#2b1d16"/><circle cx="14.2" cy="13" r="1.4" fill="#2b1d16"/><circle cx="8" cy="14" r="1.1" fill="#2b1d16"/><circle cx="14.6" cy="8.4" r="1.1" fill="#2b1d16"/><ellipse cx="8" cy="7" rx="2" ry="1" fill="#fff" opacity=".35"/></svg>`;
const BORBOLETA = `<svg viewBox="0 0 28 24" width="26" height="22"><g class="wl"><path d="M14 12C8 2 1 3 2 9c1 4 6 5 12 3z" fill="#e9b949"/><path d="M14 13c-5 1-10 5-7 8 3 2 6-3 7-8z" fill="#f2cf7a"/></g><g class="wr"><path d="M14 12c6-10 13-9 12-3-1 4-6 5-12 3z" fill="#e9b949"/><path d="M14 13c5 1 10 5 7 8-3 2-6-3-7-8z" fill="#f2cf7a"/></g><path d="M14 8v12" stroke="#3a2a22" stroke-width="1.7" stroke-linecap="round"/><path d="M14 8l-2-4M14 8l2-4" stroke="#3a2a22" stroke-width=".9" stroke-linecap="round"/></svg>`;
const MINHOCA = `<svg viewBox="0 0 44 14" width="40" height="13"><path d="M3 8c5-5 9-5 13 0s9 5 13 0 7-4 10-1" stroke="#e39a86" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="40" cy="7.4" r=".8" fill="#5a3120"/></svg>`;
const CARACOL = `<svg viewBox="0 0 34 24" width="30" height="21"><path d="M2 21h24c3 0 4-3 2-5l-3-3c0 4-3 6-7 6H4c-2 0-3 2-2 2z" fill="#ead1ac"/><path d="M27 14l3-7M25 14l1-7" stroke="#c9a57e" stroke-width="1.4" stroke-linecap="round"/><circle cx="30" cy="7" r="1.2" fill="#5a3120"/><circle cx="26" cy="7" r="1.1" fill="#5a3120"/><circle cx="14" cy="12" r="8" fill="#a8693f"/><path d="M14 12m0-4.4a4.4 4.4 0 1 1-4.4 4.4a2.6 2.6 0 1 1 2.6 2.6" fill="none" stroke="#ead1ac" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const chaoPagina = () => S.config && S.config.bichos === false ? '' : `<div class="chao" aria-hidden="true">${GROUND_PAGE}<span class="bicho caracol">${CARACOL}</span><span class="bicho minhoca">${MINHOCA}</span><span class="bicho joaninha j2">${JOANINHA}</span></div>`;
const chaoHero = () => `<div class="hero-chao" aria-hidden="true">${GROUND_HERO}${S.config.bichos === false ? '' : `<span class="bicho joaninha">${JOANINHA}</span>`}</div>${S.config.bichos === false ? '' : `<span class="bicho borboleta" aria-hidden="true">${BORBOLETA}</span>`}`;
/* ---- Hoje ---- */
const tMeta = (t, extra) => [esc(t.cat || ''), extra, t.hora ? '⏰ ' + t.hora : '', t.rep ? '↻ ' + REP[t.rep] : '', t.nota ? esc(t.nota.length > 40 ? t.nota.slice(0, 40) + '…' : t.nota) : ''].filter(Boolean).join(' · ');
const emTxt = m => m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? pad(m % 60) : '');
const PRI = { alta: 0, 'média': 1, baixa: 2 };
/* tudo o que ainda falta fazer hoje, na ordem em que faz sentido fazer */
function filaDia(d) {
  const nm = nowMin(), R = S.rotina, fe = R.feito[d] || [], bl = blocosDia(d).filter(b => b.cat !== 'sono'), out = [];
  const atual = bl.find(b => toMin(b.ini) <= nm && nm < fimDe(b));
  if (atual && !fe.includes(atual.id)) out.push({ k: 'b:' + atual.id, tipo: 'Rotina', ic: 'rotina', id: atual.id, a: 'togBloco', t: atual.t, dot: 'c-' + atual.cat, sub: `Agora · até ${atual.fim || '…'}`, tags: [CATS[atual.cat]] });
  R.tarefas.filter(t => !t.done && t.data && t.data <= d)
    .sort((a, b) => (a.data < d) - (b.data < d) ? (b.data < d) - (a.data < d) : ((a.hora || '99') < (b.hora || '99') ? -1 : (a.hora || '99') > (b.hora || '99') ? 1 : (PRI[a.pri] ?? 1) - (PRI[b.pri] ?? 1)))
    .forEach(t => out.push({ k: 't:' + t.id, tipo: 'Afazer', ic: 'task', id: t.id, a: 'togTarefa', t: t.t, cor: t.cor, nota: t.nota, sub: t.data < d ? 'Atrasado desde ' + fmtD(t.data) : t.hora ? 'Às ' + t.hora : 'Para hoje', tags: [t.cat, t.pri === 'alta' ? '!alta' : '', t.rep ? '↻ ' + REP[t.rep] : ''] }));
  habsDia(d).filter(h => !habDone(h, d)).forEach(h => out.push({ k: 'h:' + h.id, tipo: 'Hábito', ic: 'hoje', id: h.id, a: 'togHab', t: h.t, cor: 'var(--good)', sub: 'Hábito de hoje', tags: [streak(h) ? streak(h) + ' dias seguidos' : ''] }));
  bl.filter(b => toMin(b.ini) > nm && !fe.includes(b.id)).forEach(b => out.push({ k: 'b:' + b.id, tipo: 'Rotina', ic: 'rotina', id: b.id, a: 'togBloco', t: b.t, dot: 'c-' + b.cat, sub: `Às ${b.ini}${b.fim ? '–' + b.fim : ''} · em ${emTxt(toMin(b.ini) - nm)}`, tags: [CATS[b.cat]] }));
  return out;
}
function vAgora(d) {
  const all = filaDia(d); let fila = all.filter(x => !ui.pulados.includes(x.k));
  if (!fila.length && all.length) { ui.pulados = []; fila = all; }
  const fe = (S.rotina.feito[d] || []).length + S.rotina.tarefas.filter(t => t.done && t.doneAt === d).length + (S.rotina.hab[d] || []).length;
  if (!fila.length) return `<div class="now-card now-ok ${ui.nowAnim}" id="nowCard"><div class="now-leaf">${icon('leaf', 28)}</div><div class="grow"><h2>Tudo feito por hoje</h2><p class="muted sm">${fe ? `${fe} coisa${fe > 1 ? 's' : ''} concluída${fe > 1 ? 's' : ''}. ` : ''}Descanse e prepare o amanhã.</p></div>${btn(icon('plus', 16) + ' Afazer', 'novaTarefa', '', 'sm')}</div>`;
  const it = fila[0], tot = fe + all.length, pos = fe + 1;
  const tags = it.tags.filter(Boolean).map(x => x[0] === '!' ? `<span class="pill bad">${esc(x.slice(1))}</span>` : `<span class="pill">${esc(x)}</span>`).join('');
  const prox = fila[1];
  return `<div class="now-card ${ui.nowAnim}" id="nowCard">
    <div class="now-top"><span class="now-badge ${it.tipo === 'Rotina' ? '' : 'terra'}">${icon(it.ic, 14)} ${it.tipo}</span><span class="sp"></span>${ui.pulados.length ? `<button class="now-back" data-a="nowBack">Voltar</button>` : ''}<span class="now-count tn">${pos}/${tot}</span></div>
    <div class="now-main"><div class="muted sm">${esc(it.sub)}</div><h2>${esc(it.t)}</h2>${it.nota ? `<p class="muted sm now-nota">${esc(it.nota)}</p>` : ''}${tags ? `<div class="now-tags">${tags}</div>` : ''}</div>
    <div class="now-act">${btn(icon('check', 20) + ' Concluir', 'nowDone', it.k, 'pri now-ok-btn')}${fila.length > 1 ? btn(icon('skip', 20), 'nowSkip', it.k, 'now-skip', 'aria-label="Pular" title="Pular"') : ''}</div>
    <div class="now-bar"><i style="width:${Math.round((pos - 1) / tot * 100)}%"></i></div>
    ${prox ? `<p class="now-next"><span>Depois</span>${esc(prox.t)}</p>` : ''}
  </div>`;
}
const syncChip = () => {
  if (mode === 'nuvem' || mode === 'nuvem-off') { const ok = syncOk && online && mode === 'nuvem'; return `<span class="chip-sync"><span class="sync ${ok ? 'ok' : 'off'}"></span>${ok ? 'Sincronizado' : 'Offline'}</span>`; }
  return CLOUD ? `<button class="chip-sync" data-a="irLogin"><span class="sync off"></span>Só neste aparelho</button>` : '';
};
const stat = (ic, n, l, a, p = '', extra = '') => `<button class="stat" data-a="${a}" data-p="${esc(p)}" ${extra}>${icon(ic, 18)}<b class="tn">${n}</b><span>${l}</span></button>`;
function vHoje() {
  const d = today(), c = S.config, R = S.rotina, nm = nowMin(), hr = new Date().getHours();
  const sauda = hr < 5 ? 'Boa noite' : hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  const bl = blocosDia(d), fe = R.feito[d] || [];
  const atual = bl.find(b => toMin(b.ini) <= nm && nm < fimDe(b));
  const prox = bl.find(b => toMin(b.ini) > nm);
  const dia = getDia(d);
  const novo = d <= c.criado;
  /* o que precisa de atenção */
  const P = [];
  const atras = bl.filter(b => b.cat !== 'sono' && fimDe(b) <= nm && !fe.includes(b.id));
  if (atras.length && !novo) P.push([`<b>${atras.length} bloco${atras.length > 1 ? 's' : ''}</b> de hoje já passou${atras.length > 1 ? 'ram' : ''} sem marcação.`, '']);
  if (dia.sonoH == null && nm >= 6 * 60) P.push(['<b>Sono sem registro.</b> Quantas horas você dormiu?', 'sono']);
  const ontem = addDays(d, -1), faltou = habsDia(ontem).filter(h => !habDone(h, ontem));
  if (faltou.length && !novo) P.push([`<b>Ontem ficaram sem marcar:</b> ${faltou.map(h => esc(h.t)).join(', ')}.`, 'rotina']);
  ['pessoal', 'empresa'].forEach(w => S.fin[w].contas.forEach(ct => {
    const m = mesOf(d), due = dueOf(ct, m);
    if (!(ct.pagos || {})[m] && due >= d && diffDays(d, due) <= 3) P.push([`<b>${esc(ct.t)}</b> vence ${due === d ? 'hoje' : 'em ' + fmtD(due)}: ${money(ct.v)}.`, 'fin']);
    if (!(ct.pagos || {})[m] && due < d) P.push([`<b>${esc(ct.t)}</b> venceu em ${fmtD(due)} e não está paga.`, 'fin']);
  }));
  const pa = S.pessoas.lista.filter(p => p.ultimo && pessoaAtraso(p) > 0);
  if (pa.length) P.push([`<b>Fale com ${pa.slice(0, 2).map(p => esc(p.nome)).join(' e ')}${pa.length > 2 ? ' e mais ' + (pa.length - 2) : ''}.</b> Faz tempo.`, 'pessoas']);
  S.pessoas.lista.forEach(p => { const a = proxAniv(p); if (a && a.em <= 1) P.push([`<b>Aniversário de ${esc(p.nome)}</b> ${a.em === 0 ? 'é hoje' : 'é amanhã'}.`, 'pessoas']); });
  const vd = versDue(); if (vd.length) P.push([`<b>${vd.length} versículo${vd.length > 1 ? 's' : ''}</b> para revisar hoje.`, 'palavra']);
  S.metas.metas.filter(m => !m.done && m.prazo && m.prazo <= addDays(d, 2)).forEach(m => P.push([`<b>Meta</b> ${m.prazo < d ? 'vencida' : 'vence ' + (m.prazo === d ? 'hoje' : fmtD(m.prazo))}: ${esc(m.t)}.`, 'metas']));
  if (dow(d) === 0 && !S.diario.revisoes[weekStart(d)]) P.push(['<b>Hoje é dia de revisão semanal.</b>', 'revisao']);

  const hab = habsDia(d), hDone = hab.filter(h => habDone(h, d)).length;
  const foco = (R.foco || {})[d] || { n: 0, min: 0 };
  const sai = sum(S.fin.pessoal.tx.filter(x => x.tipo === 's' && mesOf(x.data) === mesOf(d)), x => x.v);
  const agua = dia.agua || 0, fm = c.focoMin || 25;
  const pr = S.diario.principios, prin = pr.length ? pr[hashStr(d) % pr.length] : null;

  const agora = atual
    ? `<div class="hero-line"><span class="dot c-${atual.cat}"></span><div class="grow"><div class="muted sm">Agora · até ${atual.fim || '…'}</div><h2 style="font-size:1.2rem">${esc(atual.t)}</h2></div>${atual.cat !== 'sono' ? btn(fe.includes(atual.id) ? 'Feito' : 'Concluir', 'togBloco', atual.id, fe.includes(atual.id) ? 'ghost sm' : 'sm') : ''}</div>${prox ? `<p class="muted sm">Depois, às ${prox.ini}: ${esc(prox.t)}</p>` : ''}`
    : prox ? `<div class="hero-line"><span class="dot c-${prox.cat}"></span><div class="grow"><div class="muted sm">Próximo · às ${prox.ini} (em ${toMin(prox.ini) - nm < 60 ? (toMin(prox.ini) - nm) + ' min' : Math.floor((toMin(prox.ini) - nm) / 60) + 'h' + pad((toMin(prox.ini) - nm) % 60)})</div><h2 style="font-size:1.2rem">${esc(prox.t)}</h2></div></div>`
      : bl.length ? `<p>Sem mais blocos hoje. Descanse e prepare o amanhã.</p>` : `<div class="row"><p class="grow">Nenhum bloco para hoje.</p>${btn('Montar a rotina', 'go', 'rotina', 'sm')}</div>`;

  /* rotina do dia em linha do tempo */
  const passadosFeitos = bl.filter(b => fimDe(b) <= nm && (fe.includes(b.id) || b.cat === 'sono'));
  const visiveis = ui.rotAll ? bl : bl.filter(b => !passadosFeitos.includes(b));
  const rotina = bl.length ? `${passadosFeitos.length && !ui.rotAll ? `<button class="btn ghost sm" data-a="rotAll">Mostrar ${passadosFeitos.length} bloco${passadosFeitos.length > 1 ? 's' : ''} já feito${passadosFeitos.length > 1 ? 's' : ''}</button>` : ''}<div class="tline">${visiveis.map(b => {
    const st = b === atual ? 'now' : fimDe(b) <= nm ? 'past' : 'fut', done = fe.includes(b.id);
    return `<div class="tl-i ${st} ${done ? 'done' : ''}"><span class="tl-h tn">${b.ini}</span><span class="tl-d c-${b.cat}"></span><div class="grow"><div class="t">${esc(b.t)}</div><div class="muted sm">${b.fim ? b.ini + '–' + b.fim + ' · ' : ''}${CATS[b.cat] || ''}${st === 'now' ? ' · <b class="acc">agora</b>' : ''}</div></div>${b.cat !== 'sono' ? `<input type="checkbox" class="cb" data-a="togBloco" data-p="${b.id}" ${done ? 'checked' : ''} aria-label="Concluir ${esc(b.t)}">` : ''}</div>`;
  }).join('')}</div>${ui.rotAll && passadosFeitos.length ? btn('Esconder os já feitos', 'rotAll', '', 'ghost sm') : ''}` : empty('Nenhum bloco para hoje.');

  /* afazeres */
  const T = R.tarefas.filter(t => !t.done);
  const g1 = T.filter(t => t.data && t.data < d), g2 = T.filter(t => t.data === d), g3 = T.filter(t => t.data && t.data > d && t.data <= addDays(d, 7)).sort((a, b) => a.data < b.data ? -1 : 1), semData = T.filter(t => !t.data).length;
  const feitasHoje = R.tarefas.filter(t => t.done && t.doneAt === d);
  const tRow = (t, sub) => `<div class="li tk" ${t.cor ? `style="--tc:${t.cor}"` : ''}><input type="checkbox" class="cb" data-a="togTarefa" data-p="${t.id}" aria-label="${esc(t.t)}"><div class="grow"><div class="t">${esc(t.t)}${t.pri === 'alta' ? ' <span class="pill bad">alta</span>' : ''}</div><div class="muted sm">${tMeta(t, sub)}</div></div>${edtBtn('editTarefa', t.id)}</div>`;
  const grp = (h, list, sub, cls = '') => list.length ? `<p class="grp ${cls}">${h} <span>${list.length}</span></p><div class="list">${list.map(t => tRow(t, sub(t))).join('')}</div>` : '';
  const afazeres = (g1.length + g2.length + g3.length ? grp('Atrasados', g1, t => 'desde ' + fmtD(t.data), 'bad') + grp('Hoje', g2, () => '') + grp('Próximos 7 dias', g3, t => fmtD(t.data, { weekday: 'short', day: '2-digit', month: 'short' })) : empty('Nada pendente. Aproveite.')) +
    (feitasHoje.length ? `<p class="muted sm">${icon('task', 14)} ${feitasHoje.length} concluído${feitasHoje.length > 1 ? 's' : ''} hoje</p>` : '') +
    `<div class="qadd"><input id="qTask" type="text" placeholder="Novo afazer…" data-enter="addTarefaHoje" aria-label="Novo afazer"><div class="seg sm"><button class="${ui.qDia !== 'amanha' ? 'on' : ''}" data-a="qDia" data-p="hoje">Hoje</button><button class="${ui.qDia === 'amanha' ? 'on' : ''}" data-a="qDia" data-p="amanha">Amanhã</button></div>${btn(icon('plus', 18), 'addTarefaHojeBtn', '', 'pri sm', 'aria-label="Adicionar afazer"')}</div>` +
    (semData ? `<button class="btn ghost sm" data-a="verTarefas">Mais ${semData} sem data</button>` : '');

  /* atualizações */
  const itens = (S.feed && S.feed.itens) || [];
  const hojeF = itens.filter(x => x.d === d), antes = itens.filter(x => x.d < d && x.d >= addDays(d, -6));
  const fRow = x => `<button class="fd" ${x.tab ? `data-a="go" data-p="${x.tab}"` : ''}><span class="fd-i">${icon(ICONS[x.i] ? x.i : 'hoje', 16)}</span><span class="grow">${esc(x.t)}</span><span class="fd-m tn">${x.at}${mode === 'nuvem' ? ' · ' + (x.dev === 'celular' ? 'cel' : 'pc') : ''}</span></button>`;
  const feed = (hojeF.length ? `<div class="feed">${hojeF.slice(0, ui.feedMais ? 60 : 8).map(fRow).join('')}</div>${hojeF.length > 8 && !ui.feedMais ? btn(`Ver todas (${hojeF.length})`, 'feedMais', '', 'ghost sm') : ''}` : empty('Ainda nada hoje. O que você fizer aqui, no celular ou no computador, aparece nesta lista.')) +
    (antes.length ? (ui.feedAntes ? [...new Set(antes.map(x => x.d))].map(dd => `<p class="grp">${esc(fmtD(dd, { weekday: 'long', day: '2-digit', month: 'short' }))}</p><div class="feed">${antes.filter(x => x.d === dd).map(fRow).join('')}</div>`).join('') + btn('Esconder dias anteriores', 'feedAntes', '', 'ghost sm') : btn('Ver dias anteriores', 'feedAntes', '', 'ghost sm')) : '');

  const instal = !IS_ARTIFACT && !isStandalone() && !lsGet('instalOk')
    ? card('', `<div class="hero-line">${icon('phone', 28)}<div class="grow"><b>Coloque o Prumo na tela de início</b><p class="muted sm">Abre como app, funciona sem internet e te avisa dos horários.</p></div></div><div class="row">${btn('Instalar', 'instalar', '', 'pri sm')}${btn('Agora não', 'instalOk', '', 'ghost sm')}</div>`, '', 'soft') : '';
  const pedeNotif = !IS_ARTIFACT && notifSupported() && notifPerm() === 'default' && !(c.notif || {}).on && !lsGet('notifDepois')
    ? card('', `<div class="hero-line">${icon('bell', 26)}<div class="grow"><b>Quer ser avisado de tudo?</b><p class="muted sm">Rotina, afazeres, água, contas, hábitos e aniversários.</p></div></div><div class="row">${btn('Ativar avisos', 'notifOn', '', 'pri sm')}${btn('Depois', 'notifDepois', '', 'ghost sm')}</div>`, '', 'soft') : '';

  const SEC = {
    stats: () => `<div class="stats">${stat('drop', `${agua}/${c.metaAgua}`, 'Água · +1', 'agua', '1', `data-d="${d}"`)}${stat('moon', dia.sonoH != null ? num1(dia.sonoH) + 'h' : '–', 'Sono', 'qa', 'sono')}${stat('task', `${hDone}/${hab.length}`, 'Hábitos', 'scrollTo', 'secHab')}${stat('timer', foco.min + ' min', 'Foco', 'scrollTo', 'secFoco')}${stat('fin', money(sai), 'Gastos do mês', 'go', 'fin')}${stat('palavra', streakLeitura() + 'd', 'Leitura', 'go', 'palavra')}</div>`,
    atencao: () => (P.length ? card(icon('bell', 18) + ' Precisa de atenção', P.slice(0, 6).map(([m, go]) => `<div class="alert"><div class="grow">${m}</div>${go === 'sono' ? btn('Anotar', 'qa', 'sono', 'sm') : go ? btn('Abrir', 'go', go, 'sm') : ''}</div>`).join('')) : ''),
    rotina: () => card(icon('rotina', 18) + ' Rotina de hoje', rotina, `<span class="pill ${progDia(d) === 100 ? 'good' : ''}">${fe.filter(id => bl.some(b => b.id === id)).length}/${bl.filter(b => b.cat !== 'sono').length}</span>`),
    afazeres: () => card(icon('task', 18) + ' Afazeres', afazeres, `<span class="pill ${g1.length ? 'bad' : ''}">${g1.length + g2.length}</span>`),
    habitos: () => `<div id="secHab"></div>` + card(icon('hoje', 18) + ' Hábitos de hoje', hab.length ? `<div class="list">${hab.map(h => checkRow(h.id, 'togHab', habDone(h, d), h.t, streak(h) ? `Sequência: ${streak(h)} dia${streak(h) > 1 ? 's' : ''}` : '', '', d)).join('')}</div>` + prog(hab.length ? hDone / hab.length * 100 : 0, 'good') : empty('Nenhum hábito para hoje.'), `<span class="pill ${hDone === hab.length && hab.length ? 'good' : ''}">${hDone}/${hab.length}</span>`),
    feed: () => card(icon('revisao', 18) + ' Atualizações', feed, mode === 'nuvem' ? '<span class="pill acc">celular + computador</span>' : ''),
    foco: () => `<div id="secFoco"></div>` + card(icon('timer', 18) + ' Foco', `<div class="hero-line"><div class="timer" id="timerTxt">${ui.timer ? mmss(ui.timer.end - Date.now()) : mmss(fm * 60000)}</div><div class="sp"></div>${ui.timer ? btn(icon('stop', 16) + ' Parar', 'focoStop', '', 'sm') : btn(icon('play', 16) + ` Iniciar ${fm} min`, 'focoStart', '', 'pri sm')}</div><p class="muted sm">${ui.timer ? 'Celular no silencioso, só a tarefa de agora.' : 'Silencie as notificações e deixe o celular longe.'} Hoje: ${foco.n} bloco${foco.n === 1 ? '' : 's'}, ${foco.min} min.</p>`),
    humor: () => card(icon('saude', 18) + ' Como você está', `<div class="fld"><span class="lbl">Humor agora (1 ruim, 5 ótimo)</span>${rate('humor', dia.humor, d)}</div>`),
    principio: () => (prin ? `<div class="card soft"><p class="lbl">Princípio do dia</p><p style="font-weight:600">${esc(prin.t)}</p>${prin.a ? `<p class="muted sm">${esc(prin.a)}</p>` : ''}</div>` : '')
  };
  return `<section class="hero"><div class="hero-top"><div><p class="k">${icon('leaf', 15)}${esc(fmtLong(d).charAt(0).toUpperCase() + fmtLong(d).slice(1))}</p><h1>${sauda}, ${esc(c.nome)}</h1>${syncChip()}</div>${ring(progDia(d))}</div><div class="hero-now">${vAgora(d)}</div>${chaoHero()}</section>` + instal + pedeNotif + hojeSec().filter(x => x.on && SEC[x.id]).map(x => SEC[x.id]()).join('');
}

/* ---- Rotina ---- */
function vRotina() {
  const sub = ui.rsub, d = today();
  let body = '';
  if (sub === 'semana') {
    const dd = ui.rd, ref = addDays(weekStart(d), dd === 0 ? 6 : dd - 1);
    const bl = S.rotina.blocos.filter(b => b.dias.includes(dd)).sort((a, b) => toMin(a.ini) - toMin(b.ini));
    const fe = S.rotina.feito[ref] || [], isHoje = ref === d;
    body = `<div class="tabs">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip ${dd === i ? 'on' : ''}" data-a="rdia" data-p="${i}">${DOW[i]}${i === dow(d) ? ' •' : ''}</button>`).join('')}</div>` +
      card(DOWL[dd], bl.length ? `<div class="list">${bl.map(b => `<div class="li ${isHoje && fe.includes(b.id) ? 'dn' : ''}">${isHoje && b.cat !== 'sono' ? `<input type="checkbox" class="cb" data-a="togBloco" data-p="${b.id}" ${fe.includes(b.id) ? 'checked' : ''} aria-label="Concluir ${esc(b.t)}">` : `<span class="dot c-${b.cat}"></span>`}<div class="grow"><div class="t">${esc(b.t)}</div><div class="muted sm">${b.ini}${b.fim ? '–' + b.fim : ''} · ${CATS[b.cat] || ''}</div></div>${edtBtn('editBloco', b.id)}</div>`).join('')}</div>` : empty('Nenhum bloco neste dia.'), add('Bloco', 'novoBloco')) +
      (S.rotina.blocos.length ? '' : card('', `<p class="muted">Sua semana está vazia.</p>${btn('Aplicar modelo da minha semana', 'aplicarModelo', '', 'pri')}`));
  } else if (sub === 'habitos') {
    body = card('Hábitos', S.rotina.habitos.length ? `<div class="list">${S.rotina.habitos.map(h => {
      const last7 = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6));
      const dots = last7.map(x => h.dias.includes(dow(x)) ? `<span class="dot" style="background:${habDone(h, x) ? 'var(--good)' : 'var(--line)'}" title="${fmtD(x)}"></span>` : '<span class="dot" style="background:transparent;border:1px dashed var(--line)"></span>').join('');
      return `<div class="li"><input type="checkbox" class="cb" data-a="togHab" data-p="${h.id}" data-d="${d}" ${habDone(h, d) ? 'checked' : ''} ${h.dias.includes(dow(d)) ? '' : 'disabled'} aria-label="${esc(h.t)}"><div class="grow"><div class="t">${esc(h.t)}</div><div class="row" style="gap:4px">${dots}<span class="muted sm" style="margin-left:6px">${streak(h)} em sequência · recorde ${bestStreak(h)}</span></div><div class="muted sm">${h.dias.length === 7 ? 'Todos os dias' : h.dias.map(i => DOW[i]).join(', ')}</div></div>${edtBtn('editHab', h.id)}</div>`;
    }).join('')}</div>` : empty('Crie seu primeiro hábito.'), add('Hábito', 'novoHab'));
  } else {
    const fl = ['Todas', ...catsT()];
    const list = S.rotina.tarefas.filter(t => ui.tf === 'Todas' || t.cat === ui.tf).sort((a, b) => (a.done - b.done) || ((a.data || '9') < (b.data || '9') ? -1 : 1));
    body = `<div class="tabs">${fl.map(f => `<button class="chip ${ui.tf === f ? 'on' : ''}" data-a="tf" data-p="${f}">${f}</button>`).join('')}</div>` +
      card('Tarefas, provas e entregas', list.length ? `<div class="list">${list.map(t => `<div class="li tk ${t.done ? 'dn' : ''}" ${t.cor ? `style="--tc:${t.cor}"` : ''}><input type="checkbox" class="cb" data-a="togTarefa" data-p="${t.id}" ${t.done ? 'checked' : ''} aria-label="${esc(t.t)}"><div class="grow"><div class="t">${esc(t.t)}${t.pri === 'alta' ? ' <span class="pill bad">alta</span>' : ''}</div><div class="muted sm">${tMeta(t, t.data ? fmtD(t.data) : '')}</div></div>${!t.done && t.data && t.data < d ? '<span class="pill bad">atrasada</span>' : ''}${edtBtn('editTarefa', t.id)}</div>`).join('')}</div>` : empty('Nenhuma tarefa aqui.'), add('Tarefa', 'novaTarefa')) +
      (S.rotina.tarefas.some(t => t.done) ? `<div class="row">${btn('Limpar tarefas concluídas', 'limparTarefas', '', 'ghost sm')}</div>` : '');
  }
  return head('Rotina', 'Sua semana, hábitos e tarefas') + tabs(sub, [['semana', 'Semana'], ['habitos', 'Hábitos'], ['tarefas', 'Tarefas']], 'rsub') + body;
}

/* ---- Saúde ---- */
function vSaude() {
  const d = ui.sd || today(), c = S.config, dia = getDia(d), tr = dia.treino || {}, ref = dia.ref || {};
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const sonos = days.map(x => getDia(x).sonoH);
  const vals = sonos.filter(x => x != null), avg = vals.length ? sum(vals, x => x) / vals.length : null;
  const nTreino = days.filter(x => (getDia(x).treino || {}).feito).length;
  const humores = days.map(x => getDia(x).humor).filter(x => x != null);
  const maxH = 12;
  const bars = `<div class="bars" aria-label="Horas de sono nos últimos 7 dias">${days.map((x, i) => { const v = sonos[i]; return `<div class="b">${v != null ? `<em>${num1(v)}</em><i class="${v >= c.metaSono ? 'ok' : v < c.metaSono - 2 ? 'low' : ''}" style="height:${Math.min(100, v / maxH * 100) * 0.8}%"></i>` : '<i style="height:2px;opacity:.3"></i>'}</div>`; }).join('')}<div class="goal" style="bottom:${c.metaSono / maxH * 100 * 0.8}%"></div></div><div class="bl">${days.map(x => `<span>${DOW[dow(x)]}</span>`).join('')}</div>`;
  const sonoMsg = dia.sonoH == null ? '' : dia.sonoH >= c.metaSono ? '<span class="pill good">Meta de sono batida</span>' : `<span class="pill ${dia.sonoH < c.metaSono - 2 ? 'bad' : 'warn'}">Faltaram ${num1(c.metaSono - dia.sonoH)}h</span>`;
  const isT = d === today();
  return head('Saúde', 'Sono, treino, comida, água e humor') +
    `<div class="row"><button class="ib" data-a="sdate" data-p="-1" aria-label="Dia anterior">${icon('left')}</button><div class="grow" style="text-align:center"><b>${isT ? 'Hoje' : esc(fmtD(d, { weekday: 'long', day: '2-digit', month: 'short' }))}</b></div><button class="ib" data-a="sdate" data-p="1" aria-label="Próximo dia" ${isT ? 'disabled' : ''}>${icon('right')}</button>${isT ? '' : btn('Hoje', 'sdate', 'hoje', 'sm')}</div>` +
    card('Sono', `<div class="grid2"><div class="fld"><label for="sSono">Horas dormidas</label><input id="sSono" type="number" step="0.5" inputmode="decimal" value="${dia.sonoH ?? ''}" data-c="sd" data-k="sonoH" data-n="1" data-d="${d}"></div><div class="fld"><label for="sDeit">Fui dormir às</label><input id="sDeit" type="time" value="${esc(dia.deitei || '')}" data-c="sd" data-k="deitei" data-d="${d}"></div></div><div class="fld"><span class="lbl">Qualidade do sono</span>${rate('sonoQ', dia.sonoQ, d)}</div>${sonoMsg}<p class="muted sm">Na adolescência, o corpo precisa de 8 a 10 horas por noite. Dormir às 22h e acordar às 5h30 dá 7h30.</p>`) +
    card('Treino', `<label class="chk"><input type="checkbox" data-a="sdtog" data-p="treino.feito" data-d="${d}" ${tr.feito ? 'checked' : ''}> Treinei neste dia</label>${tr.feito ? `<div class="grid2"><div class="fld"><label for="sTipo">Tipo</label><select id="sTipo" data-c="sd" data-k="treino.tipo" data-d="${d}">${['Musculação', 'Corrida', 'Caminhada', 'Academia', 'Outro'].map(o => `<option ${tr.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="fld"><label for="sMin">Minutos</label><input id="sMin" type="number" inputmode="numeric" value="${tr.min ?? ''}" data-c="sd" data-k="treino.min" data-n="1" data-d="${d}"></div></div>` : ''}`) +
    card('Alimentação e água', `<div class="col"><label class="chk"><input type="checkbox" data-a="sdtog" data-p="ref.c" data-d="${d}" ${ref.c ? 'checked' : ''}> Tomei café da manhã</label><label class="chk"><input type="checkbox" data-a="sdtog" data-p="ref.a" data-d="${d}" ${ref.a ? 'checked' : ''}> Almocei bem</label><label class="chk"><input type="checkbox" data-a="sdtog" data-p="ref.j" data-d="${d}" ${ref.j ? 'checked' : ''}> Jantei bem</label></div><div class="cnt">${btn('−', 'agua', '-1', 'sm', `data-d="${d}" aria-label="Menos um copo"`)}<span class="v">${dia.agua || 0}</span>${btn('+', 'agua', '1', 'sm', `data-d="${d}" aria-label="Mais um copo"`)}<span class="muted sm">copos de ${c.metaAgua}</span></div><div class="fld"><label for="sPeso">Peso (kg, opcional)</label><input id="sPeso" type="number" step="0.1" inputmode="decimal" value="${dia.peso ?? ''}" data-c="sd" data-k="peso" data-n="1" data-d="${d}"></div>`) +
    card('Mente e celular', `<div class="fld"><span class="lbl">Humor (1 ruim, 5 ótimo)</span>${rate('humor', dia.humor, d)}</div><div class="fld"><label for="sTela">Tempo de tela no celular (minutos, meta ${c.metaTela})</label><input id="sTela" type="number" inputmode="numeric" value="${dia.tela ?? ''}" data-c="sd" data-k="tela" data-n="1" data-d="${d}"></div>${dia.tela != null ? `<span class="pill ${dia.tela <= c.metaTela ? 'good' : 'warn'}">${dia.tela <= c.metaTela ? 'Dentro da meta' : `${dia.tela - c.metaTela} min acima da meta`}</span>` : ''}<p class="muted sm">Veja o tempo de tela nos ajustes do celular (Bem-estar digital ou Tempo de uso) e anote aqui à noite.</p>`) +
    card('Últimos 7 dias', bars + `<div class="kpis"><div class="kpi"><div class="n">${avg == null ? '–' : num1(avg) + 'h'}</div><div class="l">Sono médio</div></div><div class="kpi"><div class="n">${nTreino}</div><div class="l">Treinos</div></div><div class="kpi"><div class="n">${humores.length ? num1(sum(humores, x => x) / humores.length) : '–'}</div><div class="l">Humor médio</div></div></div><p class="muted sm">A linha tracejada marca a meta de ${c.metaSono}h.</p>`);
}

/* ---- Dinheiro ---- */
function vFin() {
  const w = ui.w, Wl = S.fin[w], m = ui.mes, c = S.config;
  if (ui.fsub === 'desejos' && w !== 'pessoal') ui.fsub = 'resumo';
  const subs = [['resumo', 'Resumo'], ['lanc', 'Lançamentos'], ['contas', 'Contas'], ['caixa', 'Caixa 30 dias']].concat(w === 'pessoal' ? [['desejos', 'Desejos']] : []);
  const monthNav = `<div class="row"><button class="ib" data-a="mes" data-p="-1" aria-label="Mês anterior">${icon('left')}</button><div class="grow" style="text-align:center"><b>${fmtMes(m)}</b></div><button class="ib" data-a="mes" data-p="1" aria-label="Próximo mês">${icon('right')}</button></div>`;
  const txm = Wl.tx.filter(x => mesOf(x.data) === m);
  let body = '';
  if (ui.fsub === 'resumo') {
    const ent = sum(txm.filter(x => x.tipo === 'e'), x => x.v), sai = sum(txm.filter(x => x.tipo === 's'), x => x.v);
    const pc = {}; txm.filter(x => x.tipo === 's').forEach(x => pc[x.cat] = (pc[x.cat] || 0) + x.v);
    const cats = Object.entries(pc).sort((a, b) => b[1] - a[1]), mx = cats.length ? cats[0][1] : 1;
    const meses = [addMonth(m, -2), addMonth(m, -1), m].map(mm => sum(Wl.tx.filter(x => x.tipo === 's' && mesOf(x.data) === mm), x => x.v)).filter(x => x > 0);
    const media = meses.length ? sum(meses, x => x) / meses.length : 0, metaR = media * 6;
    const dz = w === 'pessoal' ? (() => { const sug = ent * c.dizimoPct / 100, dado = sum(txm.filter(x => x.tipo === 's' && x.cat === 'Dízimo e ofertas'), x => x.v), resta = Math.max(0, sug - dado); return card('Dízimos e ofertas', `<p>Separar neste mês (${c.dizimoPct}% do que entrou): <b>${money(sug)}</b>. Já lançado: <b>${money(dado)}</b>.</p>${resta > 0.005 ? btn(`Lançar ${money(resta)}`, 'lancarDizimo', String(resta.toFixed(2)), 'sm') : '<span class="pill good">Em dia</span>'}`); })() : '';
    body = monthNav + card('Resumo do mês', `<div class="kpis"><div class="kpi"><div class="n pos">${money(ent)}</div><div class="l">Entradas</div></div><div class="kpi"><div class="n neg">${money(sai)}</div><div class="l">Saídas</div></div><div class="kpi"><div class="n ${ent - sai < 0 ? 'neg' : ''}">${money(ent - sai)}</div><div class="l">Saldo do mês</div></div></div><div class="fld"><label for="saldoIni">Saldo inicial da carteira (R$)</label><input id="saldoIni" type="number" step="0.01" inputmode="decimal" value="${Wl.saldoIni || ''}" data-c="saldoIni"></div><p>Saldo em caixa hoje: <b class="${saldoAtual(w) < 0 ? 'neg' : ''}">${money(saldoAtual(w))}</b></p>`, add('Lançar', 'novoLanc')) +
      card('Para onde foi o dinheiro', cats.length ? cats.map(([k, v]) => `<div class="col" style="gap:4px"><div class="row"><span class="grow">${esc(k)}</span><b class="tn">${money(v)}</b><span class="muted sm tn" style="min-width:3.5ch;text-align:right">${Math.round(v / sai * 100)}%</span></div>${prog(v / mx * 100)}</div>`).join('') : empty('Sem saídas neste mês.')) + dz +
      card('Reserva de emergência', `<p class="muted sm">Meta: 6 meses de despesas${media ? ` (média de ${money(media)} por mês)` : ''}.</p><div class="fld"><label for="reserva">Quanto já guardei (R$)</label><input id="reserva" type="number" step="0.01" inputmode="decimal" value="${Wl.reserva || ''}" data-c="reserva"></div>${metaR ? `<p><b class="tn">${money(Wl.reserva || 0)}</b> de <b class="tn">${money(metaR)}</b></p>${prog((Wl.reserva || 0) / metaR * 100, (Wl.reserva || 0) >= metaR ? 'good' : '')}` : '<p class="muted">Lance suas saídas para calcular a meta.</p>'}`);
  } else if (ui.fsub === 'lanc') {
    const l = [...txm].sort((a, b) => a.data < b.data ? 1 : -1);
    body = monthNav + card('Lançamentos', l.length ? `<div class="list">${l.map(x => `<div class="li"><div class="grow"><div class="t">${esc(x.desc || x.cat)}${x.par ? ` <span class="muted sm">(${x.par})</span>` : ''}</div><div class="muted sm">${fmtD(x.data)} · ${esc(x.cat)}${x.cartao ? ' · cartão' : ''}</div></div><b class="tn ${x.tipo === 'e' ? 'pos' : 'neg'}">${x.tipo === 'e' ? '+' : '−'}${money(x.v)}</b>${edtBtn('editLanc', x.id)}</div>`).join('')}</div>` : empty('Nenhum lançamento neste mês.'), add('Lançar', 'novoLanc')) +
      (l.length ? `<div class="row">${btn('Exportar mês (.csv)', 'expFinCsv', '', 'ghost sm')}</div>` : '');
  } else if (ui.fsub === 'contas') {
    const cs = [...Wl.contas].sort((a, b) => a.dia - b.dia);
    body = monthNav + card('Contas fixas e dívidas', cs.length ? `<div class="list">${cs.map(ct => { const pago = (ct.pagos || {})[m], due = dueOf(ct, m), atrasada = !pago && due < today(); return `<div class="li"><div class="grow"><div class="t">${esc(ct.t)} ${ct.tipo === 'divida' ? '<span class="pill warn">dívida</span>' : ''}</div><div class="muted sm">Vence ${fmtD(due)} · ${money(ct.v)}${ct.tipo === 'divida' && ct.restam != null ? ` · restam ${ct.restam}` : ''}</div></div>${pago ? '<span class="pill good">paga</span>' : atrasada ? '<span class="pill bad">atrasada</span>' : ''}${btn(pago ? 'Desfazer' : 'Paguei', 'pagarConta', ct.id, 'sm' + (pago ? ' ghost' : ' pri'))}${edtBtn('editConta', ct.id)}</div>`; }).join('')}</div>` : empty('Cadastre contas fixas e dívidas para não perder vencimento.'), add('Conta', 'novaConta'));
  } else if (ui.fsub === 'caixa') {
    const pv = previsao(w);
    body = card('Caixa dos próximos 30 dias', `<div class="kpis"><div class="kpi"><div class="n">${money(pv.saldo)}</div><div class="l">Hoje</div></div><div class="kpi"><div class="n ${pv.fim < 0 ? 'neg' : ''}">${money(pv.fim)}</div><div class="l">Em 30 dias</div></div><div class="kpi"><div class="n ${pv.min < 0 ? 'neg' : ''}">${money(pv.min)}</div><div class="l">Ponto mais baixo</div></div></div>${pv.min < 0 ? '<p class="alert bad"><b>Atenção:</b> o saldo previsto fica negativo. Adie gastos ou antecipe uma entrada.</p>' : ''}` + (pv.ev.length ? `<div class="list tl">${pv.ev.map(e => `<div class="li"><span class="when">${fmtD(e.data)}</span><div class="grow">${esc(e.desc)}</div><b class="tn ${e.v >= 0 ? 'pos' : 'neg'}">${e.v >= 0 ? '+' : '−'}${money(Math.abs(e.v))}</b><span class="muted sm tn" style="min-width:90px;text-align:right">${money(e.saldo)}</span></div>`).join('')}</div>` : empty('Sem contas nem entradas previstas. Cadastre abaixo.'))) +
      card('Entradas previstas', Wl.prev.length ? `<div class="list">${[...Wl.prev].sort((a, b) => a.data < b.data ? -1 : 1).map(p => `<div class="li ${p.rec ? 'dn' : ''}"><div class="grow"><div class="t">${esc(p.t)}</div><div class="muted sm">${fmtD(p.data)} · ${money(p.v)}</div></div>${p.rec ? '<span class="pill good">recebida</span>' : btn('Recebi', 'recebi', p.id, 'sm pri')}${edtBtn('editPrev', p.id)}</div>`).join('')}</div>` : empty('Cadastre o que você espera receber (cliente, mesada, retirada).'), add('Entrada prevista', 'novaPrev'));
  } else {
    const ds = S.fin.desejos;
    body = card('Lista de desejos', `<p class="muted sm">Espere 7 dias antes de comprar. Se ainda quiser depois disso, compre sem culpa.</p>` + (ds.length ? `<div class="list">${[...ds].sort((a, b) => a.comprado - b.comprado).map(x => { const lib = addDays(x.add, 7), esp = lib > today(); return `<div class="li ${x.comprado ? 'dn' : ''}"><div class="grow"><div class="t">${esc(x.t)}</div><div class="muted sm">${money(x.v)} · ${x.comprado ? 'comprado' : esp ? 'decida a partir de ' + fmtD(lib) : 'pode decidir agora'}</div></div>${!x.comprado && !esp ? btn('Comprei', 'comprouDesejo', x.id, 'sm') : ''}${edtBtn('editDesejo', x.id)}</div>`; }).join('')}</div>` : empty('Nada na lista.')), add('Desejo', 'novoDesejo'));
  }
  return head('Dinheiro', 'Pessoal e empresa separados') +
    `<div class="seg" role="tablist" aria-label="Carteira"><button class="${w === 'pessoal' ? 'on' : ''}" data-a="wal" data-p="pessoal">Pessoal</button><button class="${w === 'empresa' ? 'on' : ''}" data-a="wal" data-p="empresa">Empresa</button></div>` +
    tabs(ui.fsub, subs, 'fsub') + body;
}

/* ---- Palavra ---- */
function vPalavra() {
  const P = S.palavra, sub = ui.psub;
  let body = '';
  if (sub === 'leitura') {
    const L = LIVROS.find(l => l[0] === P.atual), tc = totalCaps();
    const hoje = sum(Object.values(P.lidos), o => Object.values(o).filter(x => x === today()).length);
    const prox = L ? Array.from({ length: L[1] }, (_, i) => i + 1).find(i => !(P.lidos[L[0]] || {})[i]) : null;
    const sel = `<div class="fld"><label for="livro">Livro atual</label><select id="livro" data-c="livro"><option value="">Escolha um livro</option><optgroup label="Antigo Testamento">${LIVROS.slice(0, AT_N).map(l => `<option ${P.atual === l[0] ? 'selected' : ''}>${l[0]}</option>`).join('')}</optgroup><optgroup label="Novo Testamento">${LIVROS.slice(AT_N).map(l => `<option ${P.atual === l[0] ? 'selected' : ''}>${l[0]}</option>`).join('')}</optgroup></select></div>`;
    body = card('Leitura livro por livro', sel + (L ? `<p><b>${esc(L[0])}</b>: ${capsDe(L[0])} de ${L[1]} capítulos${capsDe(L[0]) >= L[1] ? ' <span class="pill good">concluído</span>' : ''}</p>${prog(capsDe(L[0]) / L[1] * 100, 'good')}${prox ? `<div class="row"><span class="grow">Próximo: <b>${esc(L[0])} ${prox}</b></span><a class="btn sm" href="https://www.bible.com/pt/search/bible?q=${encodeURIComponent(L[0] + ' ' + prox)}" target="_blank" rel="noopener">Ler online</a>${btn('Li', 'togCap', String(prox), 'pri sm')}</div>` : ''}<p class="muted sm">Toque no capítulo que você leu. Toque de novo para desmarcar.</p><div class="caps">${Array.from({ length: L[1] }, (_, i) => `<button class="cap ${(P.lidos[L[0]] || {})[i + 1] ? 'on' : ''}" data-a="togCap" data-p="${i + 1}" aria-pressed="${!!(P.lidos[L[0]] || {})[i + 1]}" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')}</div>` : empty('Escolha o livro que você quer ler agora.'))) +
      card('Seu progresso', `<div class="kpis"><div class="kpi"><div class="n">${streakLeitura()}</div><div class="l">Dias seguidos</div></div><div class="kpi"><div class="n">${hoje}</div><div class="l">Capítulos hoje</div></div><div class="kpi"><div class="n">${tc}</div><div class="l">Total lido</div></div></div>${prog(tc / TOTAL_CAPS * 100)}<p class="muted sm">${num1(tc / TOTAL_CAPS * 100)}% da Bíblia (${TOTAL_CAPS} capítulos).</p>`);
  } else if (sub === 'estudo') {
    body = card('Anotações de estudo', P.notas.length ? `<div class="list">${[...P.notas].sort((a, b) => a.data < b.data ? 1 : -1).map(n => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(n.ref)}${n.t ? ' · ' + esc(n.t) : ''}</div><div class="muted sm">${fmtD(n.data)}</div><p style="white-space:pre-wrap;margin-top:4px">${esc(n.txt)}</p></div>${edtBtn('editNota', n.id)}</div>`).join('')}</div>` : empty('Anote o que Deus falou com você na leitura: o que diz, o que significa, como aplicar.'), add('Anotação', 'novaNota'));
  } else if (sub === 'oracao') {
    const ab = P.oracoes.filter(o => !o.resp), rs = P.oracoes.filter(o => o.resp);
    const row = o => `<div class="li ${o.resp ? 'dn' : ''}" style="align-items:flex-start"><div class="grow"><div class="t">${esc(o.txt)}</div><div class="muted sm">${o.tipo === 'gratidao' ? 'Gratidão' : 'Pedido'} · ${fmtD(o.data)}${o.resp ? ' · respondida em ' + fmtD(o.resp) : ''}</div></div>${o.tipo === 'pedido' ? btn(o.resp ? 'Reabrir' : 'Respondida', 'togOracao', o.id, 'sm ghost') : ''}${edtBtn('editOracao', o.id)}</div>`;
    body = card('Oração', (ab.length ? `<div class="list">${ab.map(row).join('')}</div>` : empty('Nenhum pedido em aberto.')), add('Pedido ou gratidão', 'novaOracao')) + (rs.length ? card('Respondidas', `<div class="list">${rs.map(row).join('')}</div>`) : '');
  } else {
    const due = versDue();
    body = card('Versículos para memorizar', `<p class="muted sm">Escreva o texto na versão que você usa. A revisão volta no 1º, 3º, 7º, 14º e 30º dia.</p>` + (P.versiculos.length ? `<div class="list">${[...P.versiculos].sort((a, b) => a.next < b.next ? -1 : 1).map(v => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(v.ref)}</div><p style="white-space:pre-wrap">${esc(v.txt)}</p><div class="muted sm">${v.next <= today() ? 'Revisar hoje' : 'Próxima revisão ' + fmtD(v.next)} · nível ${v.box + 1} de 5</div>${v.next <= today() ? `<div class="row" style="margin-top:6px">${btn('Lembrei', 'revVers', v.id + ':1', 'sm pri')}${btn('Esqueci', 'revVers', v.id + ':0', 'sm')}</div>` : ''}</div>${edtBtn('editVers', v.id)}</div>`).join('')}</div>` : empty('Adicione o primeiro versículo.')), add('Versículo', 'novoVers'));
    if (due.length) body = `<div class="alert info"><b>${due.length} para revisar hoje.</b></div>` + body;
  }
  return head('Palavra', 'Leitura, estudo, oração e memorização') + tabs(sub, [['leitura', 'Leitura'], ['estudo', 'Estudo'], ['oracao', 'Oração'], ['vers', 'Versículos']], 'psub') + body;
}

/* ---- Metas e conquistas ---- */
function vMetas() {
  let body = '';
  if (ui.msub === 'metas') {
    const af = ['Todas', ...AREAS];
    const list = S.metas.metas.filter(m => ui.ma === 'Todas' || m.area === ui.ma).sort((a, b) => (a.done - b.done) || ((a.prazo || '9') < (b.prazo || '9') ? -1 : 1));
    const tot = S.metas.metas.length, dn = S.metas.metas.filter(m => m.done).length;
    body = `<div class="tabs">${af.map(a => `<button class="chip ${ui.ma === a ? 'on' : ''}" data-a="ma" data-p="${a}">${a}</button>`).join('')}</div>` +
      card('Metas', `${tot ? `<p class="muted sm">${dn} de ${tot} concluídas</p>${prog(dn / tot * 100, 'good')}` : ''}` + (list.length ? `<div class="list">${list.map(m => `<div class="li ${m.done ? 'dn' : ''}"><input type="checkbox" class="cb" data-a="togMeta" data-p="${m.id}" ${m.done ? 'checked' : ''} aria-label="${esc(m.t)}"><div class="grow"><div class="t">${esc(m.t)}</div><div class="muted sm">${esc(m.area)}${m.prazo ? ' · até ' + fmtD(m.prazo) : ''}</div></div>${!m.done && m.prazo && m.prazo < today() ? '<span class="pill bad">vencida</span>' : ''}${edtBtn('editMeta', m.id)}</div>`).join('')}</div>` : empty('Nenhuma meta aqui.')), add('Meta', 'novaMeta'));
  } else {
    const B = badges(), ok = B.filter(b => b[2]).length;
    body = card('Conquistas automáticas', `<p class="muted sm">${ok} de ${B.length} conquistadas</p>${prog(ok / B.length * 100, 'good')}<div class="badges">${B.map(([t, d, ok]) => `<div class="badge ${ok ? 'on' : ''}"><b>${t}</b><span>${d}</span><span class="pill ${ok ? 'good' : ''}" style="align-self:flex-start">${ok ? 'Conquistada' : 'Em andamento'}</span></div>`).join('')}</div>`) +
      card('Meu diário de conquistas', S.metas.conquistas.length ? `<div class="list">${[...S.metas.conquistas].sort((a, b) => a.data < b.data ? 1 : -1).map(q => `<div class="li"><div class="grow"><div class="t">${esc(q.t)}</div><div class="muted sm">${fmtD(q.data, { day: '2-digit', month: 'short', year: 'numeric' })}${q.nota ? ' · ' + esc(q.nota) : ''}</div></div>${edtBtn('editConq', q.id)}</div>`).join('')}</div>` : empty('Registre vitórias grandes e pequenas.'), add('Conquista', 'novaConq'));
  }
  return head('Metas', 'Checklist simples e conquistas') + tabs(ui.msub, [['metas', 'Metas'], ['conq', 'Conquistas']], 'msub') + body;
}

/* ---- Projetos ---- */
function vProj() {
  const L = S.proj.projetos, ST = [['afazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feito', 'Concluído']];
  const pct = p => p.passos.length ? sum(p.passos, s => s.done ? 1 : 0) / p.passos.length * 100 : (p.status === 'feito' ? 100 : 0);
  if (ui.openProj) {
    const p = L.find(x => x.id === ui.openProj);
    if (p) return head(esc(p.t), `${esc(p.tipo)}${p.prazo ? ' · até ' + fmtD(p.prazo) : ''}`, `<button class="ib" data-a="fecharProj" aria-label="Voltar">${icon('left')}</button>`) +
      card('Situação', `<div class="tabs">${ST.map(([k, l]) => `<button class="chip ${p.status === k ? 'on' : ''}" data-a="statusProj" data-p="${p.id}:${k}">${l}</button>`).join('')}</div>${p.desc ? `<p style="white-space:pre-wrap">${esc(p.desc)}</p>` : ''}${prog(pct(p), 'good')}`, btn('Editar', 'editProj', p.id, 'sm')) +
      card('Passos', (p.passos.length ? `<div class="list">${p.passos.map(s => `<div class="li ${s.done ? 'dn' : ''}"><input type="checkbox" class="cb" data-a="togPasso" data-p="${p.id}:${s.id}" ${s.done ? 'checked' : ''} aria-label="${esc(s.t)}"><div class="grow t">${esc(s.t)}</div><button class="ib" data-a="delPasso" data-p="${p.id}:${s.id}" aria-label="Remover passo">×</button></div>`).join('')}</div>` : empty('Quebre o projeto em passos pequenos.')) + `<div class="row"><input id="novoPasso" type="text" style="flex:1" placeholder="Novo passo" data-enter="addPasso" data-p="${p.id}" aria-label="Novo passo">${btn('Adicionar', 'addPassoBtn', p.id, 'sm')}</div>`);
    ui.openProj = null;
  }
  const card1 = p => `<button class="kcard" data-a="abrirProj" data-p="${p.id}"><b>${esc(p.t)}</b><span class="row" style="gap:6px"><span class="pill acc">${esc(p.tipo)}</span>${p.prazo ? `<span class="pill ${p.prazo < today() && p.status !== 'feito' ? 'bad' : ''}">${fmtD(p.prazo)}</span>` : ''}</span>${p.passos.length ? prog(pct(p), 'good') : ''}</button>`;
  let body;
  if (ui.pv === 'kanban') body = `<div class="cols">${ST.map(([k, l]) => { const it = L.filter(p => p.status === k); return `<div class="kcol"><h3>${l} <span class="muted">${it.length}</span></h3>${it.map(card1).join('') || '<p class="muted sm">Vazio</p>'}</div>`; }).join('')}</div>`;
  else body = card('Projetos', L.length ? `<div class="list">${[...L].sort((a, b) => (a.status === 'feito') - (b.status === 'feito')).map(p => `<div class="li"><div class="grow"><div class="t">${esc(p.t)}</div><div class="muted sm">${esc(p.tipo)} · ${ST.find(s => s[0] === p.status)[1]}${p.prazo ? ' · até ' + fmtD(p.prazo) : ''}</div></div>${btn('Abrir', 'abrirProj', p.id, 'sm')}</div>`).join('')}</div>` : empty('Nenhum projeto ainda.'));
  return head('Projetos', 'Empresa, pessoais e estudos', add('Projeto', 'novoProj')) + tabs(ui.pv, [['kanban', 'Quadro'], ['lista', 'Lista']], 'pv') + (L.length ? '' : empty('Crie o primeiro projeto ou transforme uma ideia em projeto.')) + body;
}

/* ---- Ideias ---- */
function vIdeias() {
  const I = S.proj.ideias, tags = [...new Set(I.flatMap(i => i.tags))].sort();
  const list = I.filter(i => !ui.itag || i.tags.includes(ui.itag)).sort((a, b) => a.data < b.data ? 1 : -1);
  return head('Ideias', 'Anote em segundos, decida depois') +
    card('', `<div class="row"><input id="ideiaIn" type="text" style="flex:1" placeholder="Escreva a ideia. Use #tag para organizar" data-enter="addIdeia" aria-label="Nova ideia">${btn('Guardar', 'addIdeiaBtn', '', 'pri sm')}</div>`) +
    (tags.length ? `<div class="tabs"><button class="chip ${!ui.itag ? 'on' : ''}" data-a="itag" data-p="">Todas</button>${tags.map(t => `<button class="chip ${ui.itag === t ? 'on' : ''}" data-a="itag" data-p="${esc(t)}">#${esc(t)}</button>`).join('')}</div>` : '') +
    card('Caixa de ideias', list.length ? `<div class="list">${list.map(i => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(i.t)}</div><div class="muted sm">${fmtD(i.data)}${i.tags.length ? ' · ' + i.tags.map(t => '#' + esc(t)).join(' ') : ''}${i.proj ? ' · virou projeto' : ''}</div></div>${i.proj ? '' : btn('Virar projeto', 'virarProj', i.id, 'sm')}<button class="ib" data-a="delIdeia" data-p="${i.id}" aria-label="Apagar ideia">×</button></div>`).join('')}</div>` : empty('Sem ideias por aqui. Anote a primeira.'));
}

/* ---- Estudos ---- */
function vEstudos() {
  const T = S.estudos.trilhas, ST = { quero: 'Quero ler', lendo: 'Em andamento', feito: 'Concluído' };
  return head('Estudos', 'Trilhas de leitura e aprendizado', add('Trilha', 'novaTrilha')) +
    (T.length ? T.map(t => card(esc(t.nome), t.itens.length ? `<div class="list">${t.itens.map(i => `<div class="li"><div class="grow"><div class="t">${esc(i.t)}${i.autor ? ` <span class="muted sm">· ${esc(i.autor)}</span>` : ''}</div><div class="muted sm">${ST[i.status]}${i.status === 'lendo' ? ` · ${i.prog || 0}%` : ''}${i.nota ? ' · ' + esc(i.nota) : ''}</div>${i.status === 'lendo' ? prog(i.prog || 0) : ''}</div>${edtBtn('editItem', t.id + ':' + i.id)}</div>`).join('')}</div>` : empty('Nenhum livro, curso ou tema ainda.'), add('Item', 'novoItem', t.id) + ' ' + edtBtn('editTrilha', t.id))).join('') : empty('Crie uma trilha, como Filosofia ou Idiomas.'));
}

/* ---- Pessoas ---- */
const waNum = t => { let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d.replace(/^0+/, ''); return d; };
function vPessoas() {
  const L = S.pessoas.lista;
  const lista = [...L].sort((a, b) => pessoaAtraso(b) - pessoaAtraso(a));
  const niver = L.map(p => ({ p, a: proxAniv(p) })).filter(x => x.a && x.a.em <= 30).sort((a, b) => a.a.em - b.a.em);
  const wa = (p, txt) => p.tel ? `<a class="btn wa sm" href="https://wa.me/${waNum(p.tel)}${txt ? '?text=' + encodeURIComponent(txt) : ''}" target="_blank" rel="noopener" data-a="waFalei" data-p="${p.id}">WhatsApp</a>` : '';
  return head('Pessoas', 'Quem importa para você', add('Pessoa', 'novaPessoa')) +
    (niver.length ? card('Aniversários próximos', `<div class="list">${niver.map(x => `<div class="li"><div class="grow t">${esc(x.p.nome)}</div><span class="pill acc">${x.a.em === 0 ? 'hoje' : 'em ' + x.a.em + ' dia' + (x.a.em > 1 ? 's' : '')}</span>${x.a.em === 0 ? wa(x.p, `Feliz aniversário, ${x.p.nome}! Que Deus te abençoe muito.`) : ''}</div>`).join('')}</div>`) : '') +
    card('Contato', lista.length ? `<div class="list">${lista.map(p => { const at = pessoaAtraso(p); return `<div class="li" style="flex-wrap:wrap"><div class="grow" style="min-width:160px"><div class="t">${esc(p.nome)}</div><div class="muted sm">${esc(p.rel || '')}${p.rel ? ' · ' : ''}a cada ${p.cada || 14} dias · ${p.ultimo ? 'último contato ' + fmtD(p.ultimo) : 'ainda sem contato registrado'}</div></div>${p.ultimo && at > 0 ? `<span class="pill ${at > 7 ? 'bad' : 'warn'}">${at}d atrasado</span>` : ''}${wa(p, '')}${btn('Falei hoje', 'falei', p.id, 'sm')}${edtBtn('editPessoa', p.id)}</div>`; }).join('')}</div><p class="muted sm">Cadastre o WhatsApp da pessoa para abrir a conversa direto daqui.</p>` : empty('Adicione família e amigos para lembrar de falar com eles.'));
}

/* ---- Diário e princípios ---- */
function vDiario() {
  const D = S.diario, d = today();
  let body;
  if (ui.dsub === 'diario') {
    const antigos = Object.entries(D.entradas).filter(([k, v]) => k !== d && v).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 20);
    body = card('Hoje', `<div class="fld"><label for="diaTxt">Como foi o dia? Pelo que sou grato? O que aprendi?</label><textarea id="diaTxt" rows="7" data-c="diario" data-p="${d}">${esc(D.entradas[d] || '')}</textarea></div><p class="muted sm">Salva sozinho quando você sai do campo.</p>`) +
      (antigos.length ? card('Dias anteriores', `<div class="list">${antigos.map(([k, v]) => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(fmtD(k, { weekday: 'long', day: '2-digit', month: 'short' }))}</div><p style="white-space:pre-wrap" class="muted">${esc(v)}</p></div></div>`).join('')}</div>`) : '');
  } else {
    body = card('Princípios e citações', D.principios.length ? `<div class="list">${D.principios.map(p => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(p.t)}</div>${p.a ? `<div class="muted sm">${esc(p.a)}</div>` : ''}</div>${edtBtn('editPrinc', p.id)}</div>`).join('')}</div><p class="muted sm">Um deles aparece na tela Hoje, mudando a cada dia.</p>` : empty('Escreva seus valores e frases que te guiam. Um por dia aparece na tela Hoje.'), add('Princípio', 'novoPrinc'));
  }
  return head('Diário', 'Escrever organiza a cabeça') + tabs(ui.dsub, [['diario', 'Diário'], ['princ', 'Princípios']], 'dsub') + body;
}

/* ---- Revisão semanal ---- */
function vRevisao() {
  const ws = weekStart(today()), st = weekStats(ws), rv = S.diario.revisoes[ws] || {}, c = S.config;
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const Q = [['certo', 'O que deu certo nesta semana?'], ['ajustar', 'O que eu preciso ajustar?'], ['grato', 'Pelo que sou grato?'], ['prox', 'Qual é a prioridade da próxima semana?']];
  const passadas = Object.keys(S.diario.revisoes).filter(k => k !== ws).sort().reverse().slice(0, 6);
  return head('Revisão semanal', `Semana de ${fmtD(ws)} a ${fmtD(addDays(ws, 6))}`, `<button class="ib" data-a="shareRev" aria-label="Compartilhar revisão">${icon('share', 20)}</button>`) +
    card('Os números da semana', `<div class="kpis"><div class="kpi"><div class="n">${pct(st.hD, st.hA)}%</div><div class="l">Hábitos feitos</div></div><div class="kpi"><div class="n">${pct(st.bD, st.bA)}%</div><div class="l">Blocos cumpridos</div></div><div class="kpi"><div class="n">${st.sono == null ? '–' : num1(st.sono) + 'h'}</div><div class="l">Sono médio (meta ${c.metaSono}h)</div></div><div class="kpi"><div class="n">${st.treinos}</div><div class="l">Treinos</div></div><div class="kpi"><div class="n">${st.foco} min</div><div class="l">Foco</div></div><div class="kpi"><div class="n">${st.metas}</div><div class="l">Metas concluídas</div></div></div><p class="muted sm">Dinheiro pessoal: entrou ${money(st.e)}, saiu ${money(st.s)}.</p>`) +
    card('Suas respostas', Q.map(([k, l]) => `<div class="fld"><label for="rv_${k}">${l}</label><textarea id="rv_${k}" rows="3" data-c="rev" data-k="${k}" data-p="${ws}">${esc(rv[k] || '')}</textarea></div>`).join('') + '<p class="muted sm">Salva sozinho quando você sai do campo.</p>') +
    (passadas.length ? card('Revisões anteriores', `<div class="list">${passadas.map(k => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">Semana de ${fmtD(k)}</div><p class="muted" style="white-space:pre-wrap">${esc((S.diario.revisoes[k].prox || S.diario.revisoes[k].certo || '').slice(0, 200))}</p></div></div>`).join('')}</div>`) : '');
}

/* ---- Ajustes ---- */
function vAjustes() {
  const c = S.config, n = c.notif || NOTIF0(), tema = lsGet('tema') || 'auto', perm = notifPerm();
  const f = (k, l, v, step = 'any') => `<div class="fld"><label for="cfg_${k}">${l}</label><input id="cfg_${k}" type="${k === 'nome' ? 'text' : 'number'}" ${k === 'nome' ? '' : `step="${step}" inputmode="decimal"`} value="${esc(v)}" data-c="cfg" data-k="${k}"></div>`;
  const nt = (k, l) => `<label class="chk"><input type="checkbox" data-a="notifTog" data-p="${k}" ${n[k] ? 'checked' : ''}> ${l}</label>`;
  let notifBody;
  if (IS_ARTIFACT) notifBody = '<p class="muted">As notificações funcionam no site do Prumo instalado no celular.</p>';
  else if (perm === 'unsupported') notifBody = isIOS() && !isStandalone()
    ? `<p class="alert info">No iPhone, as notificações só funcionam com o Prumo instalado na tela de início (iOS 16.4 ou mais novo). Instale primeiro, abra pelo ícone e volte aqui.</p>${btn('Como instalar', 'instalar', '', 'sm')}`
    : '<p class="muted">Este navegador não suporta notificações. Use o Chrome no Android ou o Safari no iPhone com o app instalado.</p>';
  else if (perm === 'denied') notifBody = '<p class="alert bad">As notificações foram bloqueadas. Libere nas configurações do navegador ou do celular (Notificações do site/app Prumo) e volte aqui.</p>';
  else if (perm !== 'granted' || !n.on) notifBody = `<p class="muted">Avisos no horário de cada bloco, resumo da manhã, hábitos pendentes à noite, contas vencendo e aniversários.</p>${btn(icon('bell', 18) + ' Ativar notificações', 'notifOn', '', 'pri')}`;
  else notifBody = `${mode === 'nuvem' ? (pushOk ? '<p class="alert good">Avisos chegam neste aparelho mesmo com o Prumo fechado.</p>' : `<div class="alert info"><div class="grow">Este aparelho ainda não recebe avisos com o app fechado.</div>${btn('Ativar aqui', 'pushAqui', '', 'sm')}</div>`) : ''}<div class="col">${nt('blocos', 'Início de cada bloco da rotina')}<div class="fld" style="margin-left:30px"><label for="nAntes">Avisar quantos minutos antes</label><select id="nAntes" data-c="notifAntes">${[0, 5, 10, 15].map(x => `<option value="${x}" ${Number(n.antes) === x ? 'selected' : ''}>${x === 0 ? 'Na hora' : x + ' min antes'}</option>`).join('')}</select></div>${nt('manha', 'Resumo da manhã e registro do sono')}${nt('tarefas', 'Afazeres pendentes (12h e 18h)')}${nt('habitos', 'Hábitos pendentes às 20h30')}${nt('agua', 'Lembretes de água')}${nt('contas', 'Contas vencendo e atrasadas')}${nt('pessoas', 'Aniversários e pessoas sem contato')}${nt('palavra', 'Leitura e versículos para revisar')}${nt('metas', 'Metas vencendo e revisão de domingo')}</div><div class="row">${btn('Testar', 'notifTest', '', 'sm')}${btn('Desativar', 'notifOff', '', 'ghost sm')}</div>${mode === 'nuvem' ? '' : '<p class="muted sm">Sem conta, os avisos só chegam com o Prumo aberto ou em segundo plano. Entre na sua conta para receber com o app fechado.</p>'}`;
  const instalado = isStandalone();
  const contaCard = CLOUD ? card('Conta e sincronização', mode === 'nuvem' || mode === 'nuvem-off'
    ? `<div class="hero-line"><span class="sync ${syncOk && online ? 'ok' : 'off'}"></span><div class="grow"><b>${esc(userEmail || 'Conectado')}</b><p class="muted sm">${syncOk && online ? 'Sincronizado. Tudo o que você muda aqui aparece no celular e no computador.' : 'Sem conexão agora. As mudanças ficam guardadas e sobem quando a internet voltar.'}</p></div></div>${btn('Sair da conta', 'sair', '', 'ghost sm')}`
    : `<p class="muted">Você está usando sem conta: os dados ficam só neste aparelho. Entre para sincronizar celular e computador e receber avisos com o app fechado.</p>${btn('Entrar ou criar conta', 'irLogin', '', 'pri')}`) : '';
  return head('Ajustes', 'Perfil, notificações, app e backup') +
    contaCard +
    card('Perfil e metas', f('nome', 'Nome', c.nome) + `<div class="grid2">${f('metaSono', 'Meta de sono (horas)', c.metaSono, '0.5')}${f('metaAgua', 'Meta de água (copos)', c.metaAgua, '1')}${f('metaTela', 'Meta de tela (minutos)', c.metaTela, '5')}${f('dizimoPct', 'Dízimo (% das entradas)', c.dizimoPct, '0.5')}${f('focoMin', 'Bloco de foco (minutos)', c.focoMin || 25, '5')}</div>`) +
    card(icon('ajustes', 20) + ' Personalizar', `<div class="fld"><span class="lbl">Cor do app</span><div class="sw big">${Object.keys(CORES).map(k => `<button class="swb ${(c.cor || 'verde') === k ? 'on' : ''}" data-a="cor" data-p="${k}" aria-label="${k}" title="${k[0].toUpperCase() + k.slice(1)}"><span style="background:${CORES[k][0]}"></span></button>`).join('')}</div></div>
      <div class="fld"><span class="lbl">Tamanho do texto</span><div class="seg">${[['normal', 'Normal'], ['grande', 'Grande']].map(([k, l]) => `<button class="${(c.fonte || 'normal') === k ? 'on' : ''}" data-a="fonte" data-p="${k}">${l}</button>`).join('')}</div></div>
      <div class="fld"><span class="lbl">Bichinhos e chão de terra</span><div class="seg">${[[true, 'Mostrar'], [false, 'Esconder']].map(([k, l]) => `<button class="${(c.bichos !== false) === k ? 'on' : ''}" data-a="bichos" data-p="${k ? 1 : 0}">${l}</button>`).join('')}</div></div>
      <div class="fld"><span class="lbl">Animações</span><div class="seg">${[['on', 'Completas'], ['off', 'Reduzidas']].map(([k, l]) => `<button class="${(c.anim || 'on') === k ? 'on' : ''}" data-a="anim" data-p="${k}">${l}</button>`).join('')}</div></div>
      <div class="fld"><span class="lbl">O que aparece na tela Hoje (e em que ordem)</span><div class="secs">${hojeSec().map((x, i) => `<div class="sec-i ${x.on ? '' : 'off'}"><label class="chk grow"><input type="checkbox" data-a="secTog" data-p="${x.id}" ${x.on ? 'checked' : ''}> ${esc((SECS.find(y => y[0] === x.id) || [, x.id])[1])}</label><button class="ib" data-a="secUp" data-p="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>${icon('up', 18)}</button><button class="ib" data-a="secDn" data-p="${i}" aria-label="Descer" ${i < c.hojeSec.length - 1 ? '' : 'disabled'}>${icon('down', 18)}</button></div>`).join('')}</div></div>
      <div class="fld"><label for="catsT">Áreas dos afazeres (separe por vírgula)</label><input id="catsT" type="text" value="${esc(catsT().join(', '))}" data-c="catsT"></div>`) +
    card('Aparência', `<div class="seg">${[['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, l]) => `<button class="${tema === k ? 'on' : ''}" data-a="tema" data-p="${k}">${l}</button>`).join('')}</div>`) +
    card(icon('bell', 20) + ' Notificações', notifBody) +
    (IS_ARTIFACT ? '' : card(icon('phone', 20) + ' App na tela de início', instalado ? '<p class="alert good">O Prumo já está instalado neste aparelho.</p>' : `<p class="muted">Instale para abrir como app, sem barra do navegador, e usar sem internet.</p>${btn('Instalar o Prumo', 'instalar', '', 'pri')}`)) +
    card('Calendário do celular', `<p class="muted">Exporta blocos da rotina (repetindo toda semana), tarefas, contas e aniversários com alarme. Abra o arquivo no celular: o iPhone oferece adicionar ao Calendário; no Android, importe pelo Google Agenda no computador (Configurações, Importar).</p><div class="row">${btn('Exportar com alarmes (.ics)', 'expIcs', '', 'pri')}${btn('CSV (Google Agenda)', 'expCsv', '', 'ghost sm')}</div>`) +
    card('Backup', `<p class="muted">Uma cópia de todos os seus dados em um arquivo. ${mode === 'local' ? 'Seus dados ficam só neste aparelho: baixe um backup toda semana.' : ''}</p><div class="row">${btn('Baixar backup (.json)', 'expJson')}${btn('Importar backup', 'importar', '', 'ghost')}</div>${lsGet('lastBackup') ? `<p class="muted sm">Último backup: ${fmtD(lsGet('lastBackup'), { day: '2-digit', month: 'short', year: 'numeric' })}</p>` : ''}`) +
    card('Rotina', `<p class="muted">Substitui seus blocos e hábitos pelo modelo original. Suas marcações antigas continuam.</p>${btn('Reaplicar modelo da semana', 'reaplicar', '', 'bad')}`) +
    `<p class="muted sm" style="text-align:center">Prumo · versão 4.0</p>`;
}
/* ============ ações ============ */
const A = {}, C = {};
let softT = null;
function softRender() {
  clearTimeout(softT);
  softT = setTimeout(() => { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox') return; render(); }, 350);
}
function render() {
  const y = window.scrollY, root = $('#root');
  if (S.config) applyLook();
  if (!ready) root.innerHTML = vLoading();
  else if (mode === 'auth') root.innerHTML = vAuth();
  else if (!S.config) root.innerHTML = vOnboard();
  else root.innerHTML = vApp();
  window.scrollTo(0, y);
  if (ui.focus) { const el = document.getElementById(ui.focus); if (el) el.focus(); ui.focus = null; }
  if (!calmo() && document.querySelector('.main.enter')) document.querySelectorAll('.stat b').forEach(b => { const m = b.textContent.match(/^(\d+)(.*)$/); if (!m || +m[1] < 2) return; const n = +m[1], rest = m[2], t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(n * e) + rest; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const rp = document.querySelector('.ring .rp');
  if (rp) { const to = rp.dataset.to; requestAnimationFrame(() => requestAnimationFrame(() => { rp.setAttribute('stroke-dasharray', to); rp.style.opacity = parseFloat(to) > 0 ? '' : '0'; })); ui.ringFrom = ui.ringTo; }
  if (ui.pop) { const [a, p] = ui.pop; ui.pop = null; const el = [...document.querySelectorAll(`[data-a="${a}"],[data-c="${a}"]`)].find(x => (x.dataset.p || '') === p); if (el) { el.classList.add('pop'); el.addEventListener('animationend', () => el.classList.remove('pop'), { once: true }); } }
}
function setPath(o, path, val) { const ks = path.split('.'); let x = o; ks.slice(0, -1).forEach(k => { x = x[k] || (x[k] = {}); }); x[ks[ks.length - 1]] = val; }
function setDia(d, path, val, soft) {
  const dia = S.saude.dias[d] || (S.saude.dias[d] = {});
  setPath(dia, path, val); touch('saude'); soft ? softRender() : render();
}
function addMonthDate(s, n) { const m = addMonth(mesOf(s), n); return m + '-' + pad(Math.min(Number(s.slice(8)), lastDay(m))); }

/* navegação e início */
A.go = p => { ui.tab = p; ui.openProj = null; window.scrollTo(0, 0); render(); };
A.onb = () => {
  const nome = (($('#onbName') || {}).value || '').trim() || 'Lucas';
  const s = seed(nome); KEYS.forEach(k => { S[k] = s[k]; touch(k); });
  ui.tab = 'hoje'; render();
};

/* conta */
const errPt = m => /Invalid login/i.test(m) ? 'E-mail ou senha incorretos.' : /not confirmed/i.test(m) ? 'Confirme seu e-mail pelo link que enviamos e tente de novo.' : /already registered|already been registered/i.test(m) ? 'Este e-mail já tem conta. Use Entrar.' : /Password should be|at least 6/i.test(m) ? 'A senha precisa ter pelo menos 6 caracteres.' : /valid email|invalid format/i.test(m) ? 'Digite um e-mail válido.' : /rate limit|too many/i.test(m) ? 'Muitas tentativas. Espere um pouco e tente de novo.' : /fetch|network/i.test(m) ? 'Sem conexão com a internet.' : m;
A.authTab = p => { ui.authTab = p; ui.authMsg = ''; ui.authEmail = ($('#aEmail') || {}).value || ui.authEmail; render(); };
async function doAuth() {
  const email = ($('#aEmail').value || '').trim(), senha = $('#aSenha').value || '';
  ui.authEmail = email;
  const err = m => { const e = $('#aErr'); e.hidden = false; e.textContent = m; };
  if (!email || !senha) return err('Preencha e-mail e senha.');
  if (!sb) { try { await cloudInit(); } catch (e) { return err('Sem conexão com a internet.'); } }
  const btnS = $('#authForm button[type=submit]'); btnS.disabled = true; btnS.textContent = 'Aguarde…';
  try {
    if (ui.authTab === 'criar') {
      const { data, error } = await sb.auth.signUp({ email, password: senha, options: { emailRedirectTo: location.origin } });
      if (error) throw error;
      if (!data.session) { ui.authTab = 'entrar'; ui.authMsg = ''; render(); openForm({ title: 'Confirme seu e-mail', fields: [{ t: 'note', k: 'n', l: `Enviamos um link para ${email}. Abra o e-mail, toque no link e depois volte aqui e entre com sua senha.` }], ok: 'Entendi', noCancel: true, noFocus: true }); return; }
      await startCloud(data.session);
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
      if (error) throw error;
      await startCloud(data.session);
    }
  } catch (e) { btnS.disabled = false; btnS.textContent = ui.authTab === 'criar' ? 'Criar minha conta' : 'Entrar'; err(errPt(String(e.message || e))); }
}
A.esqueci = async () => {
  const email = (($('#aEmail') || {}).value || '').trim();
  if (!email) { const e = $('#aErr'); e.hidden = false; e.textContent = 'Digite seu e-mail acima e toque em Esqueci a senha.'; return; }
  try { if (!sb) await cloudInit(); const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin }); if (error) throw error; toast('Enviamos um link para criar uma nova senha.'); }
  catch (e) { toast(errPt(String(e.message || e))); }
};
A.novaSenha = () => openForm({ title: 'Criar nova senha', fields: [{ k: 's', l: 'Nova senha (mínimo 6 caracteres)', t: 'text', req: 1 }], ok: 'Salvar senha', noCancel: true, onSave: async v => { const { error } = await sb.auth.updateUser({ password: v.s }); toast(error ? errPt(error.message) : 'Senha alterada.'); } });
A.semConta = () => { lsSet('semConta', true); mode = 'local'; render(); };
A.irLogin = () => { lsSet('semConta', null); mode = 'auth'; ui.authTab = 'entrar'; render(); };
A.sair = () => openForm({ title: 'Sair da conta?', fields: [{ t: 'note', k: 'n', l: 'Seus dados continuam salvos na conta. Para ver de novo neste aparelho, é só entrar.' }], ok: 'Sair', onSave: async () => {
  await dropPush(); if (rtChan) { sb.removeChannel(rtChan); rtChan = null; }
  await sb.auth.signOut(); KEYS.forEach(k => { delete S[k]; delete lastJ[k]; try { localStorage.removeItem(LS + k); } catch (e) { } });
  lsSet('owner', null); uid = null; mode = 'auth'; ui.tab = 'hoje'; render();
} });

/* controles da tela Hoje */
A.rotAll = () => { ui.rotAll = !ui.rotAll; render(); };
A.qDia = p => { ui.qDia = p; const v = ($('#qTask') || {}).value; render(); const el = $('#qTask'); if (el) { el.value = v || ''; el.focus(); } };
A.feedMais = () => { ui.feedMais = true; render(); };
A.feedAntes = () => { ui.feedAntes = !ui.feedAntes; render(); };
A.verTarefas = () => { ui.rsub = 'tarefas'; ui.tf = 'Todas'; A.go('rotina'); };
A.scrollTo = p => { const el = document.getElementById(p); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
A.notifDepois = () => { lsSet('notifDepois', true); render(); };

/* adicionar rápido */
A.fab = () => openSheet('Adicionar rápido', [
  { a: 'qa', p: 'tarefa', i: 'task', l: 'Tarefa' }, { a: 'qa', p: 'gasto', i: 'fin', l: 'Gasto' },
  { a: 'qa', p: 'ideia', i: 'ideias', l: 'Ideia' }, { a: 'qa', p: 'agua', i: 'drop', l: '+1 copo de água' },
  { a: 'qa', p: 'foco', i: 'timer', l: 'Iniciar foco' }, { a: 'qa', p: 'sono', i: 'moon', l: 'Registrar sono' }, { a: 'qa', p: 'oracao', i: 'palavra', l: 'Pedido de oração' }
]);
A.qa = p => {
  if (p === 'tarefa') A.novaTarefa();
  else if (p === 'gasto') { ui.w = 'pessoal'; ui.mes = mesOf(today()); A.novoLanc(); }
  else if (p === 'ideia') openForm({ title: 'Nova ideia', fields: [{ k: 't', l: 'Ideia (use #tag para organizar)', t: 'text', req: 1 }], ok: 'Guardar', onSave: v => { A.addIdeia(v.t); toast('Ideia guardada.'); } });
  else if (p === 'agua') { A.agua('1', { dataset: { d: today() } }); toast(`Água: ${getDia(today()).agua} de ${S.config.metaAgua} copos.`); }
  else if (p === 'foco') { A.go('hoje'); A.focoStart(); }
  else if (p === 'oracao') A.novaOracao();
  else if (p === 'sono') openForm({ title: 'Sono da última noite', fields: [{ k: 'h', l: `Horas dormidas (meta ${S.config.metaSono}h)`, t: 'num', step: '0.5', req: 1 }, { k: 'deitei', l: 'Fui dormir às (opcional)', t: 'time' }], vals: { h: getDia(today()).sonoH, deitei: getDia(today()).deitei }, onSave: v => { const dd = S.saude.dias[today()] || (S.saude.dias[today()] = {}); dd.sonoH = v.h; if (v.deitei) dd.deitei = v.deitei; logF('saude', `Dormiu ${num1(v.h)}h`, 'saude'); touch('saude'); } });
};

/* hoje e rotina */
function nowAnim(cls, fn) {
  const el = $('#nowCard');
  const go = () => { ui.nowAnim = 'in'; fn(); ui.nowAnim = ''; };
  if (el && !calmo()) { el.classList.add(cls); setTimeout(go, 240); } else go();
}
A.nowDone = k => {
  const d = today(), it = filaDia(d).find(x => x.k === k); if (!it) return render();
  nowAnim('out', () => { A[it.a](it.id, { dataset: { d } }); ui.pulados = ui.pulados.filter(x => x !== k); if (!filaDia(d).length) { folhas(); toast('Tudo feito por hoje. Muito bem!'); } });
};
A.nowSkip = k => nowAnim('skip', () => { ui.pulados.push(k); render(); });
A.nowBack = () => nowAnim('skip', () => { ui.pulados = []; render(); });
A.togBloco = id => { const d = today(); const f = S.rotina.feito[d] || (S.rotina.feito[d] = []); const i = f.indexOf(id); const b = S.rotina.blocos.find(x => x.id === id); if (i < 0) { f.push(id); buzz(); if (b) logF('rotina', 'Bloco concluído: ' + b.t, 'rotina'); } else f.splice(i, 1); touch('rotina'); render(); };
A.togHab = (id, el) => { const d = (el && el.dataset.d) || today(); const f = S.rotina.hab[d] || (S.rotina.hab[d] = []); const i = f.indexOf(id); if (i < 0) { f.push(id); buzz(); const h = S.rotina.habitos.find(x => x.id === id); if (h) logF('task', 'Hábito feito: ' + h.t, 'rotina'); } else f.splice(i, 1); touch('rotina'); render(); if (d === today() && habsDia(d).every(h => habDone(h, d)) && i < 0) { toast('Todos os hábitos de hoje feitos. Excelente.'); folhas(18); } };
A.togTarefa = id => {
  const t = S.rotina.tarefas.find(x => x.id === id); if (!t) return; t.done = !t.done; t.doneAt = t.done ? today() : '';
  if (t.done) {
    buzz(); logF('task', 'Afazer concluído: ' + t.t, 'rotina');
    if (t.rep) { const base = t.data && t.data >= today() ? t.data : today(), n = { ...t, id: nid(), done: false, doneAt: '', data: proxData(base, t.rep) }; t.nextId = n.id; S.rotina.tarefas.push(n); toast('Repete de novo em ' + fmtD(n.data, { weekday: 'long', day: 'numeric', month: 'long' })); }
  } else if (t.nextId) { const n = S.rotina.tarefas.find(x => x.id === t.nextId); if (n && !n.done) S.rotina.tarefas = S.rotina.tarefas.filter(x => x !== n); t.nextId = ''; }
  touch('rotina'); render();
};
A.addTarefaHoje = v => { v = (v || '').trim(); if (!v) return; S.rotina.tarefas.push({ id: nid(), t: v, data: ui.qDia === 'amanha' ? addDays(today(), 1) : today(), cat: 'Pessoal', pri: 'média', done: false, doneAt: '' }); logF('plus', 'Novo afazer: ' + v, 'rotina'); ui.focus = 'qTask'; touch('rotina'); render(); };
A.addTarefaHojeBtn = () => A.addTarefaHoje(($('#qTask') || {}).value);
A.limparTarefas = () => { const n = S.rotina.tarefas.filter(t => t.done).length; S.rotina.tarefas = S.rotina.tarefas.filter(t => !t.done); touch('rotina'); render(); toast(`${n} tarefa${n === 1 ? '' : 's'} removida${n === 1 ? '' : 's'}.`); };
A.rsub = p => { ui.rsub = p; render(); };
A.rdia = p => { ui.rd = +p; render(); };
A.tf = p => { ui.tf = p; render(); };
const blocoFields = [{ k: 't', l: 'Nome', t: 'text', req: 1 }, { k: 'ini', l: 'Início', t: 'time', req: 1 }, { k: 'fim', l: 'Fim (opcional)', t: 'time' }, { k: 'cat', l: 'Categoria', t: 'sel', o: Object.entries(CATS) }, { k: 'dias', l: 'Dias da semana', t: 'days', req: 1 }];
A.novoBloco = () => openForm({ title: 'Novo bloco', fields: blocoFields, vals: { cat: 'estudo', dias: [ui.rd] }, onSave: v => { S.rotina.blocos.push({ id: nid(), ...v }); logF('rotina', `Rotina: novo bloco ${v.t} às ${v.ini}`, 'rotina'); touch('rotina'); } });
A.editBloco = id => { const b = S.rotina.blocos.find(x => x.id === id); if (!b) return; openForm({ title: 'Editar bloco', fields: blocoFields, vals: b, onSave: v => { Object.assign(b, v); logF('rotina', `Rotina alterada: ${v.t} às ${v.ini}`, 'rotina'); touch('rotina'); }, onDel: () => { S.rotina.blocos = S.rotina.blocos.filter(x => x.id !== id); touch('rotina'); } }); };
A.aplicarModelo = () => { S.rotina.blocos = tplBlocos(); if (!S.rotina.habitos.length) S.rotina.habitos = tplHabitos(); touch('rotina'); render(); };
A.reaplicar = () => openForm({ title: 'Reaplicar o modelo da semana?', fields: [{ t: 'note', k: 'n', l: 'Seus blocos e hábitos atuais serão substituídos pelo modelo original. Suas marcações antigas continuam salvas.' }], ok: 'Reaplicar', onSave: () => { S.rotina.blocos = tplBlocos(); S.rotina.habitos = tplHabitos(); touch('rotina'); toast('Modelo aplicado.'); } });
const habFields = [{ k: 't', l: 'Nome do hábito', t: 'text', req: 1 }, { k: 'dias', l: 'Em quais dias', t: 'days', req: 1 }];
A.novoHab = () => openForm({ title: 'Novo hábito', fields: habFields, vals: { dias: [0, 1, 2, 3, 4, 5, 6] }, onSave: v => { S.rotina.habitos.push({ id: nid(), ...v }); logF('task', 'Novo hábito: ' + v.t, 'rotina'); touch('rotina'); } });
A.editHab = id => { const h = S.rotina.habitos.find(x => x.id === id); if (!h) return; openForm({ title: 'Editar hábito', fields: habFields, vals: h, onSave: v => { Object.assign(h, v); touch('rotina'); }, onDel: () => { S.rotina.habitos = S.rotina.habitos.filter(x => x.id !== id); touch('rotina'); } }); };
const tarFields = () => [{ k: 't', l: 'Tarefa', t: 'text', req: 1 }, { k: 'data', l: 'Data', t: 'date', half: 1 }, { k: 'hora', l: 'Horário (opcional)', t: 'time', half: 1 }, { k: 'cat', l: 'Área', t: 'sel', o: catsT(), half: 1 }, { k: 'pri', l: 'Prioridade', t: 'sel', o: [['alta', 'Alta'], ['média', 'Média'], ['baixa', 'Baixa']], half: 1 }, { k: 'rep', l: 'Repetir', t: 'sel', o: [['', 'Não repete'], ['dia', 'Todo dia'], ['util', 'Dias úteis (seg a sex)'], ['sem', 'Toda semana'], ['mes', 'Todo mês']] }, { k: 'cor', l: 'Cor', t: 'cor' }, { k: 'nota', l: 'Observação', t: 'area', rows: 2 }];
function proxData(s, r) { if (r === 'mes') return addMonthDate(s, 1); let x = addDays(s, r === 'sem' ? 7 : 1); if (r === 'util') while (dow(x) === 0 || dow(x) === 6) x = addDays(x, 1); return x; }
A.novaTarefa = () => openForm({ title: 'Nova tarefa', fields: tarFields(), vals: { cat: ui.tf === 'Todas' ? 'Pessoal' : ui.tf, pri: 'média', data: today() }, onSave: v => { S.rotina.tarefas.push({ id: nid(), done: false, doneAt: '', ...v }); logF('plus', 'Novo afazer: ' + v.t + (v.data ? ' (' + fmtD(v.data) + ')' : ''), 'rotina'); touch('rotina'); } });
A.editTarefa = id => { const t = S.rotina.tarefas.find(x => x.id === id); if (!t) return; openForm({ title: 'Editar tarefa', fields: tarFields(), vals: t, onSave: v => { Object.assign(t, v); touch('rotina'); }, onDel: () => { S.rotina.tarefas = S.rotina.tarefas.filter(x => x.id !== id); touch('rotina'); } }); };

/* foco */
A.focoStart = () => { const mn = S.config.focoMin || 25; ui.timer = { end: Date.now() + mn * 60000, min: mn }; lsSet('timer', ui.timer); render(); };
A.focoStop = () => { ui.timer = null; lsSet('timer', null); document.title = 'Prumo'; render(); };
function finishFoco() {
  const mn = (ui.timer && ui.timer.min) || 25;
  ui.timer = null; lsSet('timer', null); document.title = 'Prumo';
  const d = today(); const f = S.rotina.foco || (S.rotina.foco = {}); const x = f[d] || (f[d] = { n: 0, min: 0 });
  x.n++; x.min += mn; logF('timer', `Foco de ${mn} minutos concluído`, 'hoje'); touch('rotina'); toast('Bloco de foco concluído. Pausa de 5 minutos.'); buzz(); render();
  if (canNotify()) notify('f:' + Date.now(), 'Foco concluído', `Mais ${mn} minutos de foco. Faça uma pausa de 5 minutos.`, 'hoje', true);
}
let tickN = 0;
function tick() {
  if (++tickN % 30 === 0) checkNotifs();
  if (!ui.timer) return;
  const left = ui.timer.end - Date.now();
  if (left <= 0) { finishFoco(); return; }
  const el = document.getElementById('timerTxt'); if (el) el.textContent = mmss(left);
  document.title = mmss(left) + ' · Prumo';
}

/* saúde */
C.sd = (v, el) => { let x = v; if (el.dataset.n) x = v === '' ? null : Number(v); if (el.dataset.k === 'sonoH' && x != null) logF('saude', `Dormiu ${num1(x)}h`, 'saude'); setDia(el.dataset.d || today(), el.dataset.k, x, true); };
A.sdv = (p, el) => { const [k, v] = p.split(':'); const d = el.dataset.d; const cur = getDia(d)[k]; setDia(d, k, cur === +v ? null : +v); };
A.sdtog = (p, el) => { const d = el.dataset.d; const cur = p.split('.').reduce((o, k) => o && o[k], getDia(d)); if (p === 'treino.feito' && !cur) logF('saude', 'Treino registrado', 'saude'); setDia(d, p, !cur); };
A.agua = (p, el) => { const d = (el && el.dataset.d) || today(); setDia(d, 'agua', Math.max(0, (getDia(d).agua || 0) + Number(p))); if (Number(p) > 0) buzz(); };
A.sdate = p => { if (p === 'hoje') ui.sd = ''; else { const n = addDays(ui.sd || today(), Number(p)); ui.sd = n >= today() ? '' : n; } render(); };

/* dinheiro */
A.wal = p => { ui.w = p; render(); };
A.fsub = p => { ui.fsub = p; render(); };
A.mes = p => { ui.mes = addMonth(ui.mes, +p); render(); };
C.saldoIni = v => { S.fin[ui.w].saldoIni = v === '' ? 0 : Number(v); touch('fin'); softRender(); };
C.reserva = v => { S.fin[ui.w].reserva = v === '' ? 0 : Number(v); touch('fin'); softRender(); };
const catsFin = w => [...new Set([...CATFIN[w].s, ...CATFIN[w].e])];
const lancFields = (w, par) => [{ k: 'tipo', l: 'Tipo', t: 'sel', o: [['s', 'Saída'], ['e', 'Entrada']] }, { k: 'v', l: par ? 'Valor total (R$)' : 'Valor (R$)', t: 'num', step: '0.01', req: 1 }, { k: 'cat', l: 'Categoria', t: 'sel', o: catsFin(w) }, { k: 'data', l: 'Data', t: 'date', req: 1 }, { k: 'desc', l: 'Descrição (opcional)', t: 'text' }, { k: 'cartao', l: 'Foi no cartão', t: 'chk' }].concat(par ? [{ k: 'parcelas', l: 'Parcelas (1 se à vista)', t: 'num', step: '1' }] : []);
A.novoLanc = () => {
  const w = ui.w, Wl = S.fin[w], m = ui.mes;
  openForm({
    title: `Novo lançamento (${w})`, fields: lancFields(w, true), vals: { tipo: 's', data: mesOf(today()) === m ? today() : m + '-01', parcelas: 1, cat: CATFIN[w].s[0] },
    onSave: v => {
      const n = Math.max(1, Math.round(v.parcelas || 1));
      if (v.tipo === 's' && n > 1) { const g = nid(), each = Math.round(v.v / n * 100) / 100; for (let i = 0; i < n; i++) Wl.tx.push({ id: nid(), tipo: 's', v: each, cat: v.cat, data: addMonthDate(v.data, i), desc: v.desc, cartao: true, par: `${i + 1}/${n}`, grp: g }); }
      else Wl.tx.push({ id: nid(), tipo: v.tipo, v: v.v, cat: v.cat, data: v.data, desc: v.desc, cartao: v.cartao });
      logF('fin', `${v.tipo === 'e' ? 'Entrada' : 'Gasto'} de ${money(v.v)}: ${v.desc || v.cat} (${w})`, 'fin'); touch('fin'); toast('Lançado.');
    }
  });
};
A.editLanc = id => { const w = ui.w, Wl = S.fin[w], x = Wl.tx.find(t => t.id === id); if (!x) return; openForm({ title: 'Editar lançamento', fields: lancFields(w, false), vals: x, onSave: v => { Object.assign(x, v); touch('fin'); }, onDel: () => { Wl.tx = Wl.tx.filter(t => t.id !== id); touch('fin'); } }); };
A.lancarDizimo = p => { const Wl = S.fin.pessoal, m = ui.mes; Wl.tx.push({ id: nid(), tipo: 's', v: Number(p), cat: 'Dízimo e ofertas', data: mesOf(today()) === m ? today() : m + '-' + pad(lastDay(m)), desc: 'Dízimo e ofertas' }); touch('fin'); render(); };
const contaFields = [{ k: 't', l: 'Nome', t: 'text', req: 1 }, { k: 'v', l: 'Valor (R$)', t: 'num', step: '0.01', req: 1 }, { k: 'dia', l: 'Dia do vencimento (1 a 31)', t: 'num', step: '1', req: 1 }, { k: 'tipo', l: 'Tipo', t: 'sel', o: [['fixa', 'Conta fixa'], ['divida', 'Dívida ou parcelamento']] }, { k: 'restam', l: 'Parcelas que restam (só dívida)', t: 'num', step: '1' }];
A.novaConta = () => openForm({ title: 'Nova conta', fields: contaFields, vals: { tipo: 'fixa', dia: 10 }, onSave: v => { S.fin[ui.w].contas.push({ id: nid(), pagos: {}, ...v, dia: Math.min(31, Math.max(1, Math.round(v.dia))) }); touch('fin'); } });
A.editConta = id => { const Wl = S.fin[ui.w], c = Wl.contas.find(x => x.id === id); if (!c) return; openForm({ title: 'Editar conta', fields: contaFields, vals: c, onSave: v => { Object.assign(c, v, { dia: Math.min(31, Math.max(1, Math.round(v.dia))) }); touch('fin'); }, onDel: () => { Wl.contas = Wl.contas.filter(x => x.id !== id); touch('fin'); } }); };
A.pagarConta = id => {
  const Wl = S.fin[ui.w], c = Wl.contas.find(x => x.id === id), m = ui.mes; if (!c) return;
  c.pagos = c.pagos || {};
  if (c.pagos[m]) { delete c.pagos[m]; Wl.tx = Wl.tx.filter(x => !(x.bill === id && x.mes === m)); if (c.restam != null) c.restam++; }
  else { c.pagos[m] = true; Wl.tx.push({ id: nid(), tipo: 's', v: c.v, cat: 'Contas fixas', data: mesOf(today()) === m ? today() : dueOf(c, m), desc: c.t, bill: id, mes: m }); if (c.restam != null && c.restam > 0) c.restam--; buzz(); logF('fin', `Conta paga: ${c.t} (${money(c.v)})`, 'fin'); }
  touch('fin'); render();
};
const prevFields = [{ k: 't', l: 'O que vai entrar', t: 'text', req: 1 }, { k: 'v', l: 'Valor (R$)', t: 'num', step: '0.01', req: 1 }, { k: 'data', l: 'Data prevista', t: 'date', req: 1 }];
A.novaPrev = () => openForm({ title: 'Nova entrada prevista', fields: prevFields, vals: { data: addDays(today(), 7) }, onSave: v => { S.fin[ui.w].prev.push({ id: nid(), rec: false, ...v }); touch('fin'); } });
A.editPrev = id => { const Wl = S.fin[ui.w], p = Wl.prev.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar entrada prevista', fields: prevFields, vals: p, onSave: v => { Object.assign(p, v); touch('fin'); }, onDel: () => { Wl.prev = Wl.prev.filter(x => x.id !== id); touch('fin'); } }); };
A.recebi = id => { const w = ui.w, Wl = S.fin[w], p = Wl.prev.find(x => x.id === id); if (!p) return; p.rec = true; Wl.tx.push({ id: nid(), tipo: 'e', v: p.v, cat: CATFIN[w].e[0], data: today(), desc: p.t }); logF('fin', `Recebeu ${money(p.v)}: ${p.t}`, 'fin'); touch('fin'); render(); };
const desFields = [{ k: 't', l: 'O que você quer', t: 'text', req: 1 }, { k: 'v', l: 'Preço (R$)', t: 'num', step: '0.01' }];
A.novoDesejo = () => openForm({ title: 'Novo desejo', fields: desFields, onSave: v => { S.fin.desejos.push({ id: nid(), add: today(), comprado: false, ...v, v: v.v || 0 }); touch('fin'); } });
A.editDesejo = id => { const x = S.fin.desejos.find(d => d.id === id); if (!x) return; openForm({ title: 'Editar desejo', fields: desFields, vals: x, onSave: v => { Object.assign(x, v, { v: v.v || 0 }); touch('fin'); }, onDel: () => { S.fin.desejos = S.fin.desejos.filter(d => d.id !== id); touch('fin'); } }); };
A.comprouDesejo = id => { const x = S.fin.desejos.find(d => d.id === id); if (x) { x.comprado = true; touch('fin'); render(); } };
A.expFinCsv = () => {
  const w = ui.w, m = ui.mes, rows = [['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor', 'Cartão', 'Parcela']];
  S.fin[w].tx.filter(x => mesOf(x.data) === m).sort((a, b) => a.data < b.data ? -1 : 1).forEach(x => rows.push([fmtD(x.data, { day: '2-digit', month: '2-digit', year: 'numeric' }), x.tipo === 'e' ? 'Entrada' : 'Saída', x.cat, x.desc || '', (x.tipo === 'e' ? x.v : -x.v).toFixed(2).replace('.', ','), x.cartao ? 'sim' : '', x.par || '']));
  saveFile(`prumo-${w}-${m}.csv`, '\ufeff' + rows.map(r => r.map(csvCell).join(';')).join('\n'), 'text/csv');
};

/* metas */
A.msub = p => { ui.msub = p; render(); };
A.ma = p => { ui.ma = p; render(); };
const metaFields = [{ k: 't', l: 'Meta', t: 'text', req: 1 }, { k: 'area', l: 'Área', t: 'sel', o: AREAS }, { k: 'prazo', l: 'Prazo (opcional)', t: 'date' }];
A.novaMeta = () => openForm({ title: 'Nova meta', fields: metaFields, vals: { area: ui.ma === 'Todas' ? 'Pessoal' : ui.ma }, onSave: v => { S.metas.metas.push({ id: nid(), done: false, doneAt: '', ...v }); logF('metas', 'Nova meta: ' + v.t, 'metas'); touch('metas'); } });
A.editMeta = id => { const m = S.metas.metas.find(x => x.id === id); if (!m) return; openForm({ title: 'Editar meta', fields: metaFields, vals: m, onSave: v => { Object.assign(m, v); touch('metas'); }, onDel: () => { S.metas.metas = S.metas.metas.filter(x => x.id !== id); touch('metas'); } }); };
A.togMeta = id => { const m = S.metas.metas.find(x => x.id === id); if (!m) return; m.done = !m.done; m.doneAt = m.done ? today() : ''; touch('metas'); render(); if (m.done) { buzz(); toast('Meta concluída. Boa.'); logF('metas', 'Meta concluída: ' + m.t, 'metas'); } };
const conqFields = [{ k: 't', l: 'Conquista', t: 'text', req: 1 }, { k: 'data', l: 'Data', t: 'date', req: 1 }, { k: 'nota', l: 'Nota (opcional)', t: 'text' }];
A.novaConq = () => openForm({ title: 'Nova conquista', fields: conqFields, vals: { data: today() }, onSave: v => { S.metas.conquistas.push({ id: nid(), ...v }); logF('metas', 'Conquista: ' + v.t, 'metas'); touch('metas'); } });
A.editConq = id => { const q = S.metas.conquistas.find(x => x.id === id); if (!q) return; openForm({ title: 'Editar conquista', fields: conqFields, vals: q, onSave: v => { Object.assign(q, v); touch('metas'); }, onDel: () => { S.metas.conquistas = S.metas.conquistas.filter(x => x.id !== id); touch('metas'); } }); };

/* projetos e ideias */
A.pv = p => { ui.pv = p; render(); };
const projFields = [{ k: 't', l: 'Nome do projeto', t: 'text', req: 1 }, { k: 'tipo', l: 'Tipo', t: 'sel', o: ['Empresa', 'Pessoal', 'Estudos'] }, { k: 'status', l: 'Situação', t: 'sel', o: [['afazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feito', 'Concluído']] }, { k: 'prazo', l: 'Prazo (opcional)', t: 'date' }, { k: 'desc', l: 'Descrição (opcional)', t: 'area', rows: 3 }];
A.novoProj = () => openForm({ title: 'Novo projeto', fields: projFields, vals: { tipo: 'Empresa', status: 'afazer' }, onSave: v => { S.proj.projetos.push({ id: nid(), passos: [], ...v }); logF('proj', 'Novo projeto: ' + v.t, 'proj'); touch('proj'); } });
A.editProj = id => { const p = S.proj.projetos.find(x => x.id === id); if (!p) return; ui.openProj = id; openForm({ title: 'Editar projeto', fields: projFields, vals: p, onSave: v => { Object.assign(p, v); touch('proj'); }, onDel: () => { S.proj.projetos = S.proj.projetos.filter(x => x.id !== id); ui.openProj = null; touch('proj'); } }); };
A.abrirProj = id => { ui.openProj = id; render(); };
A.fecharProj = () => { ui.openProj = null; render(); };
A.statusProj = p => { const [id, st] = p.split(':'); const x = S.proj.projetos.find(q => q.id === id); if (x) { x.status = st; if (st === 'feito') logF('proj', 'Projeto concluído: ' + x.t, 'proj'); ui.openProj = id; touch('proj'); render(); } };
A.addPasso = (v, el, pid) => { v = (v || '').trim(); const p = S.proj.projetos.find(x => x.id === pid); if (!v || !p) return; p.passos.push({ id: nid(), t: v, done: false }); ui.openProj = pid; ui.focus = 'novoPasso'; touch('proj'); render(); };
A.addPassoBtn = pid => A.addPasso(($('#novoPasso') || {}).value, null, pid);
A.togPasso = p => { const [pid, sid] = p.split(':'); const pr = S.proj.projetos.find(x => x.id === pid); const s = pr && pr.passos.find(x => x.id === sid); if (s) { s.done = !s.done; if (s.done) buzz(); ui.openProj = pid; touch('proj'); render(); } };
A.delPasso = p => { const [pid, sid] = p.split(':'); const pr = S.proj.projetos.find(x => x.id === pid); if (pr) { pr.passos = pr.passos.filter(x => x.id !== sid); ui.openProj = pid; touch('proj'); render(); } };
A.addIdeia = v => {
  v = (v || '').trim(); if (!v) return;
  const tags = [...v.matchAll(/#([\p{L}\p{N}_-]+)/gu)].map(m => m[1].toLowerCase());
  const t = v.replace(/#[\p{L}\p{N}_-]+/gu, '').replace(/\s+/g, ' ').trim() || v;
  S.proj.ideias.push({ id: nid(), t, tags: [...new Set(tags)], data: today(), proj: '' }); logF('ideias', 'Nova ideia: ' + t, 'ideias'); if (ui.tab === 'ideias') ui.focus = 'ideiaIn'; touch('proj'); render();
};
A.addIdeiaBtn = () => A.addIdeia(($('#ideiaIn') || {}).value);
A.itag = p => { ui.itag = p || ''; render(); };
A.delIdeia = id => { S.proj.ideias = S.proj.ideias.filter(x => x.id !== id); touch('proj'); render(); };
A.virarProj = id => { const i = S.proj.ideias.find(x => x.id === id); if (!i) return; const pid = nid(); S.proj.projetos.push({ id: pid, t: i.t, tipo: 'Pessoal', status: 'afazer', prazo: '', desc: '', passos: [] }); i.proj = pid; touch('proj'); render(); toast('Ideia virou projeto. Veja em Projetos.'); };

/* estudos */
A.novaTrilha = () => openForm({ title: 'Nova trilha', fields: [{ k: 'nome', l: 'Nome da trilha', t: 'text', req: 1 }], onSave: v => { S.estudos.trilhas.push({ id: nid(), nome: v.nome, itens: [] }); touch('estudos'); } });
A.editTrilha = id => { const t = S.estudos.trilhas.find(x => x.id === id); if (!t) return; openForm({ title: 'Editar trilha', fields: [{ k: 'nome', l: 'Nome da trilha', t: 'text', req: 1 }], vals: t, onSave: v => { t.nome = v.nome; touch('estudos'); }, onDel: () => { S.estudos.trilhas = S.estudos.trilhas.filter(x => x.id !== id); touch('estudos'); } }); };
const itemFields = [{ k: 't', l: 'Livro, curso ou tema', t: 'text', req: 1 }, { k: 'autor', l: 'Autor (opcional)', t: 'text' }, { k: 'status', l: 'Situação', t: 'sel', o: [['quero', 'Quero ler'], ['lendo', 'Em andamento'], ['feito', 'Concluído']] }, { k: 'prog', l: 'Progresso (%)', t: 'num', step: '5' }, { k: 'nota', l: 'Nota (opcional)', t: 'text' }];
A.novoItem = tid => { const t = S.estudos.trilhas.find(x => x.id === tid); if (!t) return; openForm({ title: 'Novo item em ' + t.nome, fields: itemFields, vals: { status: 'quero', prog: 0 }, onSave: v => { t.itens.push({ id: nid(), ...v, prog: Math.max(0, Math.min(100, v.prog || 0)) }); touch('estudos'); } }); };
A.editItem = p => { const [tid, iid] = p.split(':'); const t = S.estudos.trilhas.find(x => x.id === tid), i = t && t.itens.find(x => x.id === iid); if (!i) return; openForm({ title: 'Editar item', fields: itemFields, vals: i, onSave: v => { Object.assign(i, v, { prog: Math.max(0, Math.min(100, v.prog || 0)) }); touch('estudos'); }, onDel: () => { t.itens = t.itens.filter(x => x.id !== iid); touch('estudos'); } }); };

/* palavra */
A.psub = p => { ui.psub = p; render(); };
C.livro = v => { S.palavra.atual = v; touch('palavra'); render(); };
A.togCap = p => { const l = S.palavra.atual; if (!l) return; const o = S.palavra.lidos[l] || (S.palavra.lidos[l] = {}); if (o[p]) delete o[p]; else { o[p] = today(); buzz(); logF('palavra', `Leu ${l} ${p}`, 'palavra'); } touch('palavra'); render(); };
const notaFields = [{ k: 'ref', l: 'Passagem (ex.: João 3)', t: 'text', req: 1 }, { k: 't', l: 'Título (opcional)', t: 'text' }, { k: 'txt', l: 'O que diz, o que significa, como aplico', t: 'area', rows: 6, req: 1 }];
A.novaNota = () => openForm({ title: 'Nova anotação', fields: notaFields, vals: { ref: S.palavra.atual }, onSave: v => { S.palavra.notas.push({ id: nid(), data: today(), ...v }); touch('palavra'); } });
A.editNota = id => { const n = S.palavra.notas.find(x => x.id === id); if (!n) return; openForm({ title: 'Editar anotação', fields: notaFields, vals: n, onSave: v => { Object.assign(n, v); touch('palavra'); }, onDel: () => { S.palavra.notas = S.palavra.notas.filter(x => x.id !== id); touch('palavra'); } }); };
const oraFields = [{ k: 'tipo', l: 'Tipo', t: 'sel', o: [['pedido', 'Pedido'], ['gratidao', 'Gratidão']] }, { k: 'txt', l: 'Texto', t: 'area', rows: 3, req: 1 }];
A.novaOracao = () => openForm({ title: 'Nova oração', fields: oraFields, vals: { tipo: 'pedido' }, onSave: v => { S.palavra.oracoes.push({ id: nid(), data: today(), resp: '', ...v }); logF('palavra', v.tipo === 'gratidao' ? 'Registrou uma gratidão' : 'Novo pedido de oração', 'palavra'); touch('palavra'); } });
A.editOracao = id => { const o = S.palavra.oracoes.find(x => x.id === id); if (!o) return; openForm({ title: 'Editar oração', fields: oraFields, vals: o, onSave: v => { Object.assign(o, v); touch('palavra'); }, onDel: () => { S.palavra.oracoes = S.palavra.oracoes.filter(x => x.id !== id); touch('palavra'); } }); };
A.togOracao = id => { const o = S.palavra.oracoes.find(x => x.id === id); if (o) { o.resp = o.resp ? '' : today(); if (o.resp) logF('palavra', 'Oração respondida: ' + o.txt.slice(0, 60), 'palavra'); touch('palavra'); render(); } };
const versFields = [{ k: 'ref', l: 'Referência (ex.: Salmos 23:1)', t: 'text', req: 1 }, { k: 'txt', l: 'Texto (na versão que você usa)', t: 'area', rows: 4, req: 1 }];
A.novoVers = () => openForm({ title: 'Novo versículo', fields: versFields, onSave: v => { S.palavra.versiculos.push({ id: nid(), box: 0, next: addDays(today(), 1), ...v }); touch('palavra'); } });
A.editVers = id => { const x = S.palavra.versiculos.find(v => v.id === id); if (!x) return; openForm({ title: 'Editar versículo', fields: versFields, vals: x, onSave: v => { Object.assign(x, v); touch('palavra'); }, onDel: () => { S.palavra.versiculos = S.palavra.versiculos.filter(v => v.id !== id); touch('palavra'); } }); };
A.revVers = p => { const [id, ok] = p.split(':'); const x = S.palavra.versiculos.find(v => v.id === id); if (!x) return; x.box = ok === '1' ? Math.min(x.box + 1, 4) : 0; x.next = addDays(today(), INTERVALOS[x.box]); touch('palavra'); render(); };

/* pessoas */
const pesFields = [{ k: 'nome', l: 'Nome', t: 'text', req: 1 }, { k: 'rel', l: 'Quem é (opcional)', t: 'text' }, { k: 'tel', l: 'WhatsApp com DDD (opcional)', t: 'tel', ph: '(11) 98765-4321' }, { k: 'cada', l: 'Falar a cada quantos dias', t: 'num', step: '1' }, { k: 'ultimo', l: 'Último contato (opcional)', t: 'date' }, { k: 'aniv', l: 'Aniversário (opcional)', t: 'date' }];
A.novaPessoa = () => openForm({ title: 'Nova pessoa', fields: pesFields, vals: { cada: 14, ultimo: today() }, onSave: v => { S.pessoas.lista.push({ id: nid(), ...v, cada: v.cada || 14 }); touch('pessoas'); } });
A.editPessoa = id => { const p = S.pessoas.lista.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar pessoa', fields: pesFields, vals: p, onSave: v => { Object.assign(p, v, { cada: v.cada || 14 }); touch('pessoas'); }, onDel: () => { S.pessoas.lista = S.pessoas.lista.filter(x => x.id !== id); touch('pessoas'); } }); };
A.falei = id => { const p = S.pessoas.lista.find(x => x.id === id); if (p) { p.ultimo = today(); buzz(); logF('pessoas', 'Falou com ' + p.nome, 'pessoas'); touch('pessoas'); render(); } };
A.waFalei = id => { const p = S.pessoas.lista.find(x => x.id === id); if (p) { p.ultimo = today(); touch('pessoas'); setTimeout(render, 300); } };

/* diário, princípios e revisão */
A.dsub = p => { ui.dsub = p; render(); };
C.diario = (v, el) => { S.diario.entradas[el.dataset.p] = v; touch('diario'); toast('Salvo'); };
C.rev = (v, el) => { const ws = el.dataset.p; const r = S.diario.revisoes[ws] || (S.diario.revisoes[ws] = {}); r[el.dataset.k] = v; touch('diario'); toast('Salvo'); };
const princFields = [{ k: 't', l: 'Princípio ou citação', t: 'area', rows: 3, req: 1 }, { k: 'a', l: 'Quem disse ou de onde vem (opcional)', t: 'text' }];
A.novoPrinc = () => openForm({ title: 'Novo princípio', fields: princFields, onSave: v => { S.diario.principios.push({ id: nid(), ...v }); touch('diario'); } });
A.editPrinc = id => { const p = S.diario.principios.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar princípio', fields: princFields, vals: p, onSave: v => { Object.assign(p, v); touch('diario'); }, onDel: () => { S.diario.principios = S.diario.principios.filter(x => x.id !== id); touch('diario'); } }); };
A.shareRev = async () => {
  const ws = weekStart(today()), st = weekStats(ws), rv = S.diario.revisoes[ws] || {};
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const txt = [`Minha semana no Prumo (${fmtD(ws)} a ${fmtD(addDays(ws, 6))})`, `Hábitos: ${pct(st.hD, st.hA)}% · Blocos: ${pct(st.bD, st.bA)}%`, `Sono médio: ${st.sono == null ? '–' : num1(st.sono) + 'h'} · Treinos: ${st.treinos} · Foco: ${st.foco} min`,
    rv.certo ? `Deu certo: ${rv.certo}` : '', rv.ajustar ? `Ajustar: ${rv.ajustar}` : '', rv.prox ? `Prioridade: ${rv.prox}` : ''].filter(Boolean).join('\n');
  try { if (navigator.share) { await navigator.share({ title: 'Minha semana no Prumo', text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); toast('Resumo copiado. Cole onde quiser.'); } catch (e) { toast('Não consegui compartilhar.'); }
};

/* ajustes, notificações, instalação */
C.cfg = (v, el) => { const k = el.dataset.k; if (k === 'nome') S.config.nome = v.trim() || S.config.nome; else if (v !== '' && !isNaN(Number(v)) && Number(v) > 0) S.config[k] = Number(v); touch('config'); softRender(); };
A.bichos = p => { S.config.bichos = p === '1'; touch('config'); render(); };
A.cor = p => { S.config.cor = p; touch('config'); render(); };
A.fonte = p => { S.config.fonte = p; touch('config'); render(); };
A.anim = p => { S.config.anim = p; touch('config'); render(); };
A.secTog = id => { const x = S.config.hojeSec.find(y => y.id === id); if (x) x.on = !x.on; touch('config'); render(); };
const secMove = (i, dlt) => { const L = S.config.hojeSec, j = i + dlt; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; touch('config'); render(); };
A.secUp = p => secMove(Number(p), -1);
A.secDn = p => secMove(Number(p), 1);
C.catsT = v => { const L = [...new Set(v.split(',').map(x => x.trim()).filter(Boolean))]; if (L.length) { S.config.catsT = L; touch('config'); toast('Áreas salvas.'); } };
A.tema = p => { lsSet('tema', p); applyTheme(); render(); };
A.notifOn = async () => {
  if (!notifSupported()) { render(); return; }
  let perm = Notification.permission;
  if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch (e) { } }
  if (perm === 'granted') { S.config.notif = Object.assign(NOTIF0(), S.config.notif || {}, { on: true }); touch('config'); render(); const ok = await setupPush(); if (!ok) notify('t:' + Date.now(), 'Notificações ativadas', 'O Prumo vai te avisar dos horários da rotina.', 'hoje', true); else toast('Notificações ativadas neste aparelho.'); }
  else { toast('Permissão não concedida.'); render(); }
};
A.notifOff = async () => { await dropPush(); S.config.notif.on = false; touch('config'); render(); };
A.notifTog = p => { S.config.notif[p] = !S.config.notif[p]; touch('config'); render(); };
C.notifAntes = v => { S.config.notif.antes = Number(v); touch('config'); };
A.notifTest = async () => {
  if (pushOk && sb) {
    try {
      const { data } = await sb.auth.getSession();
      const r = await fetch('/api/test', { method: 'POST', headers: { Authorization: 'Bearer ' + data.session.access_token } });
      const j = await r.json();
      if (r.ok) toast(`Teste enviado para ${j.enviados} de ${j.aparelhos} aparelho${j.aparelhos === 1 ? '' : 's'}.`);
      else toast('O servidor de notificações ainda não está configurado.');
    } catch (e) { toast('Não consegui falar com o servidor.'); }
    return;
  }
  notify('t:' + Date.now(), 'Teste do Prumo', 'Assim chegam os seus lembretes.', 'hoje', true);
};
A.pushAqui = async () => { const ok = await setupPush(); toast(ok ? 'Este aparelho vai receber notificações.' : 'Não consegui ativar neste aparelho.'); render(); };
A.instalOk = () => { lsSet('instalOk', true); render(); };
A.instalar = async () => {
  if (deferredInstall) {
    deferredInstall.prompt();
    try { const r = await deferredInstall.userChoice; if (r.outcome === 'accepted') lsSet('instalOk', true); } catch (e) { }
    deferredInstall = null; render(); return;
  }
  const passos = isIOS()
    ? '<ol class="steps"><li>Abra este site no <b>Safari</b>.</li><li>Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).</li><li>Role e toque em <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>. O ícone do Prumo aparece junto dos seus apps.</li></ol>'
    : '<ol class="steps"><li>Abra este site no <b>Chrome</b>.</li><li>Toque nos <b>três pontinhos</b> no canto de cima.</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Confirme. O ícone do Prumo aparece junto dos seus apps.</li></ol>';
  openForm({ title: 'Instalar o Prumo', fields: [{ t: 'note', k: 'n', l: passos, html: true }], ok: 'Entendi', noCancel: true, noFocus: true, onSave: () => { } });
};

/* exportação e importação */
const h12 = t => { const [h, m] = t.split(':').map(Number); return pad(h % 12 || 12) + ':' + pad(m) + ' ' + (h >= 12 ? 'PM' : 'AM'); };
const addMin = (t, n) => { const x = Math.min(23 * 60 + 59, toMin(t) + n); return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
const mdy = s => { const [y, m, d] = s.split('-'); return `${m}/${d}/${y}`; };
const csvCell = s => { s = String(s ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
async function saveFile(filename, data, type = 'text/plain') {
  if (!dl) {
    try {
      const blob = new Blob([data], { type: type + ';charset=utf-8' });
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    } catch (e) { toast('Não consegui baixar o arquivo.'); }
    return;
  }
  try { await dl.save({ filename, data }); } catch (e) { if (!e || e.code !== 'declined') toast('Não consegui baixar o arquivo.'); }
}
A.expJson = () => { saveFile('prumo-backup-' + today() + '.json', JSON.stringify(S, null, 1), 'application/json'); lsSet('lastBackup', today()); setTimeout(render, 200); };
A.importar = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      let data; try { data = JSON.parse(r.result); } catch (e) { toast('Arquivo inválido.'); return; }
      if (!data || !data.config || !data.rotina) { toast('Este arquivo não é um backup do Prumo.'); return; }
      const doIt = () => { KEYS.forEach(k => { if (data[k]) { S[k] = data[k]; touch(k); } }); migrate(); ui.tab = 'hoje'; render(); toast('Backup importado.'); };
      if (S.config) openForm({ title: 'Substituir seus dados?', fields: [{ t: 'note', k: 'n', l: `Os dados atuais deste aparelho serão trocados pelos do backup de ${esc(data.config.nome || '')}.` }], ok: 'Importar', onSave: doIt });
      else doIt();
    };
    r.readAsText(f);
  };
  inp.click();
};
A.expCsv = () => {
  const rows = [['Subject', 'Start Date', 'Start Time', 'End Date', 'End Time', 'All Day Event', 'Description']];
  for (let i = 0; i < 28; i++) {
    const d = addDays(today(), i);
    blocosDia(d).forEach(b => rows.push([b.t, mdy(d), h12(b.ini), mdy(d), h12(b.fim || addMin(b.ini, 30)), 'False', CATS[b.cat] || '']));
    S.rotina.tarefas.filter(t => !t.done && t.data === d).forEach(t => rows.push([t.t, mdy(d), '', mdy(d), '', 'True', t.cat]));
  }
  saveFile('prumo-calendario.csv', '\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\n'), 'text/csv');
};
/* calendário .ics: eventos recorrentes com alarme, entram no calendário nativo do celular */
A.expIcs = () => {
  const ie = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const dd = s => s.replace(/-/g, ''), dt = (d, t) => dd(d) + 'T' + t.replace(':', '') + '00';
  const now = new Date(), stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
  const BYD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], t0 = today(), antes = Number((S.config.notif || {}).antes) || 5;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Prumo//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Prumo'];
  const alarm = (trig, txt) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:' + trig, 'DESCRIPTION:' + ie(txt), 'END:VALARM'];
  S.rotina.blocos.forEach(b => {
    if (!b.dias.length) return;
    let first = t0; for (let i = 0; i < 7; i++) { const x = addDays(t0, i); if (b.dias.includes(dow(x))) { first = x; break; } }
    const fim = b.fim && toMin(b.fim) > toMin(b.ini) ? b.fim : addMin(b.ini, 30);
    L.push('BEGIN:VEVENT', `UID:bloco-${b.id}@prumo`, 'DTSTAMP:' + stamp, 'DTSTART:' + dt(first, b.ini), 'DTEND:' + dt(first, fim), 'RRULE:FREQ=WEEKLY;BYDAY=' + b.dias.map(i => BYD[i]).join(','), 'SUMMARY:' + ie(b.t), 'CATEGORIES:' + ie(CATS[b.cat] || ''), ...alarm(`-PT${antes}M`, b.t), 'END:VEVENT');
  });
  S.rotina.tarefas.filter(t => !t.done && t.data && t.data >= t0).forEach(t => {
    L.push('BEGIN:VEVENT', `UID:tarefa-${t.id}@prumo`, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dd(t.data), 'DTEND;VALUE=DATE:' + dd(addDays(t.data, 1)), 'SUMMARY:' + ie('Tarefa: ' + t.t), ...alarm('PT8H', t.t), 'END:VEVENT');
  });
  ['pessoal', 'empresa'].forEach(w => S.fin[w].contas.forEach(c => {
    let m = mesOf(t0); if (dueOf(c, m) < t0) m = addMonth(m, 1);
    const due = dueOf(c, m);
    L.push('BEGIN:VEVENT', `UID:conta-${c.id}@prumo`, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dd(due), 'DTEND;VALUE=DATE:' + dd(addDays(due, 1)), 'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + Math.min(c.dia, 28), 'SUMMARY:' + ie(`Vence: ${c.t} (${money(c.v)})`), ...alarm('-PT15H', `${c.t} vence amanhã`), 'END:VEVENT');
  }));
  S.pessoas.lista.forEach(p => {
    const a = proxAniv(p); if (!a) return;
    L.push('BEGIN:VEVENT', `UID:aniv-${p.id}@prumo`, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dd(a.data), 'DTEND;VALUE=DATE:' + dd(addDays(a.data, 1)), 'RRULE:FREQ=YEARLY', 'SUMMARY:' + ie('Aniversário de ' + p.nome), ...alarm('PT9H', 'Aniversário de ' + p.nome), 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  saveFile('prumo.ics', L.join('\r\n'), 'text/calendar');
  toast('Arquivo do calendário gerado.');
};

/* ============ eventos ============ */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  if (el.dataset.a !== 'go') { ui.pop = [el.dataset.a, el.dataset.p || '']; setTimeout(() => { ui.pop = null; }, 800); }
  const f = A[el.dataset.a]; if (f) f(el.dataset.p, el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-c]'); if (!el) return;
  if (el.type === 'checkbox') ui.pop = [el.dataset.c, el.dataset.p || ''];
  const f = C[el.dataset.c]; if (f) f(el.value, el, el.dataset.p);
});
document.addEventListener('submit', e => { if (e.target.id === 'authForm') { e.preventDefault(); doAuth(); } });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const el = e.target; if (!el.dataset || !el.dataset.enter) return;
  e.preventDefault(); const f = A[el.dataset.enter]; if (f) f(el.value, el, el.dataset.p);
});
boot();
