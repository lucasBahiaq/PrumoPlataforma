/* ============ ações ============ */
const A = {}, C = {};
let softT = null;
function softRender() {
  clearTimeout(softT);
  softT = setTimeout(() => { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox') return; render(); }, 350);
}
function render() {
  const y = window.scrollY, root = $('#root');
  if (!ready) root.innerHTML = vLoading();
  else if (!S.config) root.innerHTML = vOnboard();
  else root.innerHTML = vApp();
  window.scrollTo(0, y);
  if (ui.focus) { const el = document.getElementById(ui.focus); if (el) el.focus(); ui.focus = null; }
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

/* hoje e rotina */
A.togBloco = id => { const d = today(); const f = S.rotina.feito[d] || (S.rotina.feito[d] = []); const i = f.indexOf(id); if (i < 0) f.push(id); else f.splice(i, 1); touch('rotina'); render(); };
A.togHab = (id, el) => { const d = (el && el.dataset.d) || today(); const f = S.rotina.hab[d] || (S.rotina.hab[d] = []); const i = f.indexOf(id); if (i < 0) f.push(id); else f.splice(i, 1); touch('rotina'); render(); };
A.togTarefa = id => { const t = S.rotina.tarefas.find(x => x.id === id); if (!t) return; t.done = !t.done; t.doneAt = t.done ? today() : ''; touch('rotina'); render(); };
A.addTarefaHoje = v => { v = (v || '').trim(); if (!v) return; S.rotina.tarefas.push({ id: nid(), t: v, data: today(), cat: 'Pessoal', pri: 'média', done: false, doneAt: '' }); ui.focus = 'qTask'; touch('rotina'); render(); };
A.addTarefaHojeBtn = () => A.addTarefaHoje(($('#qTask') || {}).value);
A.rsub = p => { ui.rsub = p; render(); };
A.rdia = p => { ui.rd = +p; render(); };
A.tf = p => { ui.tf = p; render(); };
const blocoFields = [{ k: 't', l: 'Nome', t: 'text', req: 1 }, { k: 'ini', l: 'Início', t: 'time', req: 1 }, { k: 'fim', l: 'Fim (opcional)', t: 'time' }, { k: 'cat', l: 'Categoria', t: 'sel', o: Object.entries(CATS) }, { k: 'dias', l: 'Dias da semana', t: 'days', req: 1 }];
A.novoBloco = () => openForm({ title: 'Novo bloco', fields: blocoFields, vals: { cat: 'estudo', dias: [ui.rd] }, onSave: v => { S.rotina.blocos.push({ id: nid(), ...v }); touch('rotina'); } });
A.editBloco = id => { const b = S.rotina.blocos.find(x => x.id === id); if (!b) return; openForm({ title: 'Editar bloco', fields: blocoFields, vals: b, onSave: v => { Object.assign(b, v); touch('rotina'); }, onDel: () => { S.rotina.blocos = S.rotina.blocos.filter(x => x.id !== id); touch('rotina'); } }); };
A.aplicarModelo = () => { S.rotina.blocos = tplBlocos(); if (!S.rotina.habitos.length) S.rotina.habitos = tplHabitos(); touch('rotina'); render(); };
A.reaplicar = () => openForm({ title: 'Reaplicar o modelo da semana?', fields: [{ t: 'note', k: 'n', l: 'Seus blocos e hábitos atuais serão substituídos pelo modelo original. Suas marcações antigas continuam salvas.' }], ok: 'Reaplicar', onSave: () => { S.rotina.blocos = tplBlocos(); S.rotina.habitos = tplHabitos(); touch('rotina'); toast('Modelo aplicado.'); } });
const habFields = [{ k: 't', l: 'Nome do hábito', t: 'text', req: 1 }, { k: 'dias', l: 'Em quais dias', t: 'days', req: 1 }];
A.novoHab = () => openForm({ title: 'Novo hábito', fields: habFields, vals: { dias: [0, 1, 2, 3, 4, 5, 6] }, onSave: v => { S.rotina.habitos.push({ id: nid(), ...v }); touch('rotina'); } });
A.editHab = id => { const h = S.rotina.habitos.find(x => x.id === id); if (!h) return; openForm({ title: 'Editar hábito', fields: habFields, vals: h, onSave: v => { Object.assign(h, v); touch('rotina'); }, onDel: () => { S.rotina.habitos = S.rotina.habitos.filter(x => x.id !== id); touch('rotina'); } }); };
const tarFields = [{ k: 't', l: 'Tarefa', t: 'text', req: 1 }, { k: 'data', l: 'Data (opcional)', t: 'date' }, { k: 'cat', l: 'Área', t: 'sel', o: ['Escola', 'Empresa', 'Pessoal', 'Estudos'] }, { k: 'pri', l: 'Prioridade', t: 'sel', o: ['alta', 'média', 'baixa'] }];
A.novaTarefa = () => openForm({ title: 'Nova tarefa', fields: tarFields, vals: { cat: ui.tf === 'Todas' ? 'Pessoal' : ui.tf, pri: 'média' }, onSave: v => { S.rotina.tarefas.push({ id: nid(), done: false, doneAt: '', ...v }); touch('rotina'); } });
A.editTarefa = id => { const t = S.rotina.tarefas.find(x => x.id === id); if (!t) return; openForm({ title: 'Editar tarefa', fields: tarFields, vals: t, onSave: v => { Object.assign(t, v); touch('rotina'); }, onDel: () => { S.rotina.tarefas = S.rotina.tarefas.filter(x => x.id !== id); touch('rotina'); } }); };

/* foco */
A.focoStart = () => { ui.timer = { end: Date.now() + 25 * 60000 }; render(); };
A.focoStop = () => { ui.timer = null; render(); };
function finishFoco() {
  ui.timer = null; const d = today(); const f = S.rotina.foco || (S.rotina.foco = {}); const x = f[d] || (f[d] = { n: 0, min: 0 });
  x.n++; x.min += 25; touch('rotina'); toast('Bloco de foco concluído. Pausa de 5 minutos.'); render();
}
function tick() {
  if (!ui.timer) return;
  const left = ui.timer.end - Date.now();
  if (left <= 0) { finishFoco(); return; }
  const el = document.getElementById('timerTxt'); if (el) el.textContent = mmss(left);
}

/* saúde */
C.sd = (v, el) => { let x = v; if (el.dataset.n) x = v === '' ? null : Number(v); setDia(el.dataset.d || today(), el.dataset.k, x, true); };
A.sdv = (p, el) => { const [k, v] = p.split(':'); const d = el.dataset.d; const cur = getDia(d)[k]; setDia(d, k, cur === +v ? null : +v); };
A.sdtog = (p, el) => { const d = el.dataset.d; const cur = p.split('.').reduce((o, k) => o && o[k], getDia(d)); setDia(d, p, !cur); };
A.agua = (p, el) => { const d = el.dataset.d || today(); setDia(d, 'agua', Math.max(0, (getDia(d).agua || 0) + Number(p))); };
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
    title: 'Novo lançamento', fields: lancFields(w, true), vals: { tipo: 's', data: mesOf(today()) === m ? today() : m + '-01', parcelas: 1, cat: CATFIN[w].s[0] },
    onSave: v => {
      const n = Math.max(1, Math.round(v.parcelas || 1));
      if (v.tipo === 's' && n > 1) { const g = nid(), each = Math.round(v.v / n * 100) / 100; for (let i = 0; i < n; i++) Wl.tx.push({ id: nid(), tipo: 's', v: each, cat: v.cat, data: addMonthDate(v.data, i), desc: v.desc, cartao: true, par: `${i + 1}/${n}`, grp: g }); }
      else Wl.tx.push({ id: nid(), tipo: v.tipo, v: v.v, cat: v.cat, data: v.data, desc: v.desc, cartao: v.cartao });
      touch('fin');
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
  else { c.pagos[m] = true; Wl.tx.push({ id: nid(), tipo: 's', v: c.v, cat: 'Contas fixas', data: mesOf(today()) === m ? today() : dueOf(c, m), desc: c.t, bill: id, mes: m }); if (c.restam != null && c.restam > 0) c.restam--; }
  touch('fin'); render();
};
const prevFields = [{ k: 't', l: 'O que vai entrar', t: 'text', req: 1 }, { k: 'v', l: 'Valor (R$)', t: 'num', step: '0.01', req: 1 }, { k: 'data', l: 'Data prevista', t: 'date', req: 1 }];
A.novaPrev = () => openForm({ title: 'Nova entrada prevista', fields: prevFields, vals: { data: addDays(today(), 7) }, onSave: v => { S.fin[ui.w].prev.push({ id: nid(), rec: false, ...v }); touch('fin'); } });
A.editPrev = id => { const Wl = S.fin[ui.w], p = Wl.prev.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar entrada prevista', fields: prevFields, vals: p, onSave: v => { Object.assign(p, v); touch('fin'); }, onDel: () => { Wl.prev = Wl.prev.filter(x => x.id !== id); touch('fin'); } }); };
A.recebi = id => { const w = ui.w, Wl = S.fin[w], p = Wl.prev.find(x => x.id === id); if (!p) return; p.rec = true; Wl.tx.push({ id: nid(), tipo: 'e', v: p.v, cat: CATFIN[w].e[0], data: today(), desc: p.t }); touch('fin'); render(); };
const desFields = [{ k: 't', l: 'O que você quer', t: 'text', req: 1 }, { k: 'v', l: 'Preço (R$)', t: 'num', step: '0.01' }];
A.novoDesejo = () => openForm({ title: 'Novo desejo', fields: desFields, onSave: v => { S.fin.desejos.push({ id: nid(), add: today(), comprado: false, ...v, v: v.v || 0 }); touch('fin'); } });
A.editDesejo = id => { const x = S.fin.desejos.find(d => d.id === id); if (!x) return; openForm({ title: 'Editar desejo', fields: desFields, vals: x, onSave: v => { Object.assign(x, v, { v: v.v || 0 }); touch('fin'); }, onDel: () => { S.fin.desejos = S.fin.desejos.filter(d => d.id !== id); touch('fin'); } }); };
A.comprouDesejo = id => { const x = S.fin.desejos.find(d => d.id === id); if (x) { x.comprado = true; touch('fin'); render(); } };

/* metas */
A.msub = p => { ui.msub = p; render(); };
A.ma = p => { ui.ma = p; render(); };
const metaFields = [{ k: 't', l: 'Meta', t: 'text', req: 1 }, { k: 'area', l: 'Área', t: 'sel', o: AREAS }, { k: 'prazo', l: 'Prazo (opcional)', t: 'date' }];
A.novaMeta = () => openForm({ title: 'Nova meta', fields: metaFields, vals: { area: ui.ma === 'Todas' ? 'Pessoal' : ui.ma }, onSave: v => { S.metas.metas.push({ id: nid(), done: false, doneAt: '', ...v }); touch('metas'); } });
A.editMeta = id => { const m = S.metas.metas.find(x => x.id === id); if (!m) return; openForm({ title: 'Editar meta', fields: metaFields, vals: m, onSave: v => { Object.assign(m, v); touch('metas'); }, onDel: () => { S.metas.metas = S.metas.metas.filter(x => x.id !== id); touch('metas'); } }); };
A.togMeta = id => { const m = S.metas.metas.find(x => x.id === id); if (!m) return; m.done = !m.done; m.doneAt = m.done ? today() : ''; touch('metas'); render(); if (m.done) toast('Meta concluída. Boa.'); };
const conqFields = [{ k: 't', l: 'Conquista', t: 'text', req: 1 }, { k: 'data', l: 'Data', t: 'date', req: 1 }, { k: 'nota', l: 'Nota (opcional)', t: 'text' }];
A.novaConq = () => openForm({ title: 'Nova conquista', fields: conqFields, vals: { data: today() }, onSave: v => { S.metas.conquistas.push({ id: nid(), ...v }); touch('metas'); } });
A.editConq = id => { const q = S.metas.conquistas.find(x => x.id === id); if (!q) return; openForm({ title: 'Editar conquista', fields: conqFields, vals: q, onSave: v => { Object.assign(q, v); touch('metas'); }, onDel: () => { S.metas.conquistas = S.metas.conquistas.filter(x => x.id !== id); touch('metas'); } }); };

/* projetos e ideias */
A.pv = p => { ui.pv = p; render(); };
const projFields = [{ k: 't', l: 'Nome do projeto', t: 'text', req: 1 }, { k: 'tipo', l: 'Tipo', t: 'sel', o: ['Empresa', 'Pessoal', 'Estudos'] }, { k: 'status', l: 'Situação', t: 'sel', o: [['afazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feito', 'Concluído']] }, { k: 'prazo', l: 'Prazo (opcional)', t: 'date' }, { k: 'desc', l: 'Descrição (opcional)', t: 'area', rows: 3 }];
A.novoProj = () => openForm({ title: 'Novo projeto', fields: projFields, vals: { tipo: 'Empresa', status: 'afazer' }, onSave: v => { S.proj.projetos.push({ id: nid(), passos: [], ...v }); touch('proj'); } });
A.editProj = id => { const p = S.proj.projetos.find(x => x.id === id); if (!p) return; ui.openProj = id; openForm({ title: 'Editar projeto', fields: projFields, vals: p, onSave: v => { Object.assign(p, v); touch('proj'); }, onDel: () => { S.proj.projetos = S.proj.projetos.filter(x => x.id !== id); ui.openProj = null; touch('proj'); } }); };
A.abrirProj = id => { ui.openProj = id; render(); };
A.fecharProj = () => { ui.openProj = null; render(); };
A.statusProj = p => { const [id, st] = p.split(':'); const x = S.proj.projetos.find(q => q.id === id); if (x) { x.status = st; ui.openProj = id; touch('proj'); render(); } };
A.addPasso = (v, el, pid) => { v = (v || '').trim(); const p = S.proj.projetos.find(x => x.id === pid); if (!v || !p) return; p.passos.push({ id: nid(), t: v, done: false }); ui.openProj = pid; ui.focus = 'novoPasso'; touch('proj'); render(); };
A.addPassoBtn = pid => A.addPasso(($('#novoPasso') || {}).value, null, pid);
A.togPasso = p => { const [pid, sid] = p.split(':'); const pr = S.proj.projetos.find(x => x.id === pid); const s = pr && pr.passos.find(x => x.id === sid); if (s) { s.done = !s.done; ui.openProj = pid; touch('proj'); render(); } };
A.delPasso = p => { const [pid, sid] = p.split(':'); const pr = S.proj.projetos.find(x => x.id === pid); if (pr) { pr.passos = pr.passos.filter(x => x.id !== sid); ui.openProj = pid; touch('proj'); render(); } };
A.addIdeia = v => {
  v = (v || '').trim(); if (!v) return;
  const tags = [...v.matchAll(/#([\p{L}\p{N}_-]+)/gu)].map(m => m[1].toLowerCase());
  const t = v.replace(/#[\p{L}\p{N}_-]+/gu, '').replace(/\s+/g, ' ').trim() || v;
  S.proj.ideias.push({ id: nid(), t, tags: [...new Set(tags)], data: today(), proj: '' }); ui.focus = 'ideiaIn'; touch('proj'); render();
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
A.togCap = p => { const l = S.palavra.atual; if (!l) return; const o = S.palavra.lidos[l] || (S.palavra.lidos[l] = {}); if (o[p]) delete o[p]; else o[p] = today(); touch('palavra'); render(); };
const notaFields = [{ k: 'ref', l: 'Passagem (ex.: João 3)', t: 'text', req: 1 }, { k: 't', l: 'Título (opcional)', t: 'text' }, { k: 'txt', l: 'O que diz, o que significa, como aplico', t: 'area', rows: 6, req: 1 }];
A.novaNota = () => openForm({ title: 'Nova anotação', fields: notaFields, vals: { ref: S.palavra.atual }, onSave: v => { S.palavra.notas.push({ id: nid(), data: today(), ...v }); touch('palavra'); } });
A.editNota = id => { const n = S.palavra.notas.find(x => x.id === id); if (!n) return; openForm({ title: 'Editar anotação', fields: notaFields, vals: n, onSave: v => { Object.assign(n, v); touch('palavra'); }, onDel: () => { S.palavra.notas = S.palavra.notas.filter(x => x.id !== id); touch('palavra'); } }); };
const oraFields = [{ k: 'tipo', l: 'Tipo', t: 'sel', o: [['pedido', 'Pedido'], ['gratidao', 'Gratidão']] }, { k: 'txt', l: 'Texto', t: 'area', rows: 3, req: 1 }];
A.novaOracao = () => openForm({ title: 'Nova oração', fields: oraFields, vals: { tipo: 'pedido' }, onSave: v => { S.palavra.oracoes.push({ id: nid(), data: today(), resp: '', ...v }); touch('palavra'); } });
A.editOracao = id => { const o = S.palavra.oracoes.find(x => x.id === id); if (!o) return; openForm({ title: 'Editar oração', fields: oraFields, vals: o, onSave: v => { Object.assign(o, v); touch('palavra'); }, onDel: () => { S.palavra.oracoes = S.palavra.oracoes.filter(x => x.id !== id); touch('palavra'); } }); };
A.togOracao = id => { const o = S.palavra.oracoes.find(x => x.id === id); if (o) { o.resp = o.resp ? '' : today(); touch('palavra'); render(); } };
const versFields = [{ k: 'ref', l: 'Referência (ex.: Salmos 23:1)', t: 'text', req: 1 }, { k: 'txt', l: 'Texto (na versão que você usa)', t: 'area', rows: 4, req: 1 }];
A.novoVers = () => openForm({ title: 'Novo versículo', fields: versFields, onSave: v => { S.palavra.versiculos.push({ id: nid(), box: 0, next: addDays(today(), 1), ...v }); touch('palavra'); } });
A.editVers = id => { const x = S.palavra.versiculos.find(v => v.id === id); if (!x) return; openForm({ title: 'Editar versículo', fields: versFields, vals: x, onSave: v => { Object.assign(x, v); touch('palavra'); }, onDel: () => { S.palavra.versiculos = S.palavra.versiculos.filter(v => v.id !== id); touch('palavra'); } }); };
A.revVers = p => { const [id, ok] = p.split(':'); const x = S.palavra.versiculos.find(v => v.id === id); if (!x) return; x.box = ok === '1' ? Math.min(x.box + 1, 4) : 0; x.next = addDays(today(), INTERVALOS[x.box]); touch('palavra'); render(); };

/* pessoas */
const pesFields = [{ k: 'nome', l: 'Nome', t: 'text', req: 1 }, { k: 'rel', l: 'Quem é (opcional)', t: 'text' }, { k: 'cada', l: 'Falar a cada quantos dias', t: 'num', step: '1' }, { k: 'ultimo', l: 'Último contato (opcional)', t: 'date' }, { k: 'aniv', l: 'Aniversário (opcional)', t: 'date' }];
A.novaPessoa = () => openForm({ title: 'Nova pessoa', fields: pesFields, vals: { cada: 14, ultimo: today() }, onSave: v => { S.pessoas.lista.push({ id: nid(), ...v, cada: v.cada || 14 }); touch('pessoas'); } });
A.editPessoa = id => { const p = S.pessoas.lista.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar pessoa', fields: pesFields, vals: p, onSave: v => { Object.assign(p, v, { cada: v.cada || 14 }); touch('pessoas'); }, onDel: () => { S.pessoas.lista = S.pessoas.lista.filter(x => x.id !== id); touch('pessoas'); } }); };
A.falei = id => { const p = S.pessoas.lista.find(x => x.id === id); if (p) { p.ultimo = today(); touch('pessoas'); render(); } };

/* diário, princípios e revisão */
A.dsub = p => { ui.dsub = p; render(); };
C.diario = (v, el) => { S.diario.entradas[el.dataset.p] = v; touch('diario'); toast('Salvo'); };
C.rev = (v, el) => { const ws = el.dataset.p; const r = S.diario.revisoes[ws] || (S.diario.revisoes[ws] = {}); r[el.dataset.k] = v; touch('diario'); toast('Salvo'); };
const princFields = [{ k: 't', l: 'Princípio ou citação', t: 'area', rows: 3, req: 1 }, { k: 'a', l: 'Quem disse ou de onde vem (opcional)', t: 'text' }];
A.novoPrinc = () => openForm({ title: 'Novo princípio', fields: princFields, onSave: v => { S.diario.principios.push({ id: nid(), ...v }); touch('diario'); } });
A.editPrinc = id => { const p = S.diario.principios.find(x => x.id === id); if (!p) return; openForm({ title: 'Editar princípio', fields: princFields, vals: p, onSave: v => { Object.assign(p, v); touch('diario'); }, onDel: () => { S.diario.principios = S.diario.principios.filter(x => x.id !== id); touch('diario'); } }); };

/* ajustes e exportação */
C.cfg = (v, el) => { const k = el.dataset.k; if (k === 'nome') S.config.nome = v.trim() || S.config.nome; else if (v !== '' && !isNaN(Number(v))) S.config[k] = Number(v); touch('config'); softRender(); };
const h12 = t => { const [h, m] = t.split(':').map(Number); return pad(h % 12 || 12) + ':' + pad(m) + ' ' + (h >= 12 ? 'PM' : 'AM'); };
const addMin = (t, n) => { const x = Math.min(23 * 60 + 59, toMin(t) + n); return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
const mdy = s => { const [y, m, d] = s.split('-'); return `${m}/${d}/${y}`; };
const csvCell = s => { s = String(s ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
async function saveFile(filename, data) {
  if (!dl) {
    try { const u = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); }
    catch (e) { toast('Não consegui baixar o arquivo.'); }
    return;
  }
  try { await dl.save({ filename, data }); } catch (e) { if (!e || e.code !== 'declined') toast('Não consegui baixar o arquivo.'); }
}
A.expJson = () => saveFile('prumo-backup-' + today() + '.json', JSON.stringify(S, null, 1));
A.expCsv = () => {
  const rows = [['Subject', 'Start Date', 'Start Time', 'End Date', 'End Time', 'All Day Event', 'Description']];
  for (let i = 0; i < 28; i++) {
    const d = addDays(today(), i);
    blocosDia(d).forEach(b => rows.push([b.t, mdy(d), h12(b.ini), mdy(d), h12(b.fim || addMin(b.ini, 30)), 'False', CATS[b.cat] || '']));
    S.rotina.tarefas.filter(t => !t.done && t.data === d).forEach(t => rows.push([t.t, mdy(d), '', mdy(d), '', 'True', t.cat]));
  }
  saveFile('prumo-calendario.csv', '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\n'));
};

/* ============ eventos ============ */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (f) f(el.dataset.p, el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-c]'); if (!el) return;
  const f = C[el.dataset.c]; if (f) f(el.value, el, el.dataset.p);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const el = e.target; if (!el.dataset || !el.dataset.enter) return;
  e.preventDefault(); const f = A[el.dataset.enter]; if (f) f(el.value, el, el.dataset.p);
});
boot();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) { window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { })); }
