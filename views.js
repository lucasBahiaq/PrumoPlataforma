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

/* ============ telas ============ */
function vLoading() {
  return `<div class="onb"><div class="card" role="status"><div class="row">${LOGO}<h2>Carregando seu Prumo</h2></div>${mode === 'erro' ? '<p class="alert bad">Não consegui abrir seus dados. Feche e abra a página de novo.</p>' : loadSlow ? '<p class="alert">A conexão está lenta. Continuo tentando; seus dados aparecem assim que chegarem.</p>' : '<p class="muted">Buscando seus dados na nuvem.</p>'}</div></div>`;
}
function vOnboard() {
  return `<div class="onb"><div class="card"><div class="row" style="color:var(--ink)">${LOGO}<h1>Prumo</h1></div><p class="lead">Rotina, saúde, dinheiro, metas e Palavra no mesmo lugar. Vou montar sua semana com os horários que você me passou: escola integral, estudos, treino, empresa e hora de dormir. Depois você ajusta o que quiser.</p><div class="fld"><label for="onbName">Como você quer ser chamado?</label><input id="onbName" type="text" value="Lucas"></div><button class="btn pri big" data-a="onb">Montar meu Prumo</button><p class="muted sm">${mode === 'local' ? 'Seus dados ficam só neste aparelho. Baixe um backup em Ajustes de vez em quando.' : 'Seus dados ficam na sua conta e aparecem no celular e no computador.'}</p></div></div>`;
}
function vApp() {
  const t = ui.tab, inMais = t === 'mais' || MAIS.includes(t);
  const bottomIds = ['hoje', 'rotina', 'saude', 'fin'];
  const btxt = id => (NAV.find(n => n.id === id) || { l: 'Mais' }).l;
  const bottom = bottomIds.map(id => `<button class="nv ${t === id ? 'on' : ''}" data-a="go" data-p="${id}" ${t === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${btxt(id)}</span></button>`).join('') + `<button class="nv ${inMais ? 'on' : ''}" data-a="go" data-p="mais">${icon('mais')}<span>Mais</span></button>`;
  const side = NAV.map(n => `<button class="nv ${t === n.id ? 'on' : ''}" data-a="go" data-p="${n.id}" ${t === n.id ? 'aria-current="page"' : ''}>${icon(n.id, 20)}<span>${n.l}</span></button>`).join('');
  const banner = mode === 'local' ? '<div class="banner">Modo local: seus dados ficam só neste aparelho e navegador. Baixe um backup em Ajustes de vez em quando.</div>' : loadSlow ? '<div class="banner">Conexão lenta. Os dados podem estar desatualizados por alguns instantes.</div>' : '';
  const V = { hoje: vHoje, rotina: vRotina, saude: vSaude, fin: vFin, mais: vMais, palavra: vPalavra, metas: vMetas, proj: vProj, ideias: vIdeias, estudos: vEstudos, pessoas: vPessoas, diario: vDiario, revisao: vRevisao, ajustes: vAjustes };
  return `<div class="app"><aside class="side" aria-label="Menu"><div class="brand">${LOGO}Prumo</div>${side}</aside><main class="main" id="main">${banner}${(V[t] || vHoje)()}</main><nav class="bottom" aria-label="Menu principal">${bottom}</nav></div>`;
}
function vMais() {
  const desc = { palavra: 'Leitura, estudo, oração', metas: 'Metas e conquistas', proj: 'Quadro e lista', ideias: 'Captura rápida', estudos: 'Trilhas e leituras', pessoas: 'Quem cuidar', diario: 'Diário e princípios', revisao: 'Revisão da semana', ajustes: 'Metas, backup, calendário' };
  return head('Mais', 'Tudo o que não cabe na barra de baixo') + `<div class="more-grid">${MAIS.map(id => `<button class="${id === 'palavra' ? 'hl' : ''}" data-a="go" data-p="${id}">${icon(id)}<span>${NAV.find(n => n.id === id).l}</span><span class="muted sm" style="font-weight:500">${desc[id]}</span></button>`).join('')}</div>`;
}

/* ---- Hoje ---- */
function vHoje() {
  const d = today(), c = S.config, R = S.rotina, nm = nowMin(), hr = new Date().getHours();
  const sauda = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  const bl = blocosDia(d), fe = R.feito[d] || [];
  const atual = bl.find(b => toMin(b.ini) <= nm && nm < fimDe(b));
  const prox = bl.find(b => toMin(b.ini) > nm);
  const atras = bl.filter(b => b.cat !== 'sono' && fimDe(b) <= nm && !fe.includes(b.id));
  const dia = getDia(d);
  const P = [];
  const novo = d <= c.criado;
  if (atras.length && !novo) P.push([`<b>${atras.length} bloco${atras.length > 1 ? 's' : ''} de hoje</b> já passou${atras.length > 1 ? 'ram' : ''} sem marcação. Marque o que você fez e reorganize o resto.`, 'rotina']);
  if (dia.sonoH == null && nm >= 6 * 60) P.push(['<b>Sono sem registro.</b> Anote quantas horas você dormiu na última noite.', '']);
  const ontem = addDays(d, -1), faltou = habsDia(ontem).filter(h => !habDone(h, ontem));
  if (faltou.length && !novo) P.push([`<b>Ontem ficaram sem marcar:</b> ${faltou.map(h => esc(h.t)).join(', ')}. Hoje é dia de retomar.`, 'rotina']);
  const hPend = habsDia(d).filter(h => !habDone(h, d));
  if (nm >= 20 * 60 && hPend.length) P.push([`<b>${hPend.length} hábito${hPend.length > 1 ? 's' : ''} pendente${hPend.length > 1 ? 's' : ''}</b> hoje. Ainda dá tempo antes de dormir.`, '']);
  const tAtr = R.tarefas.filter(t => !t.done && t.data && t.data < d);
  if (tAtr.length) P.push([`<b>${tAtr.length} tarefa${tAtr.length > 1 ? 's' : ''} atrasada${tAtr.length > 1 ? 's' : ''}.</b> Conclua ou mude a data.`, 'rotina']);
  ['pessoal', 'empresa'].forEach(w => S.fin[w].contas.forEach(ct => {
    const m = mesOf(d), due = dueOf(ct, m);
    if (!(ct.pagos || {})[m] && due >= d && diffDays(d, due) <= 3) P.push([`<b>${esc(ct.t)}</b> (${w}) vence ${due === d ? 'hoje' : 'em ' + fmtD(due)}: ${money(ct.v)}.`, 'fin']);
    if (!(ct.pagos || {})[m] && due < d) P.push([`<b>${esc(ct.t)}</b> (${w}) venceu em ${fmtD(due)} e não está paga.`, 'fin']);
  }));
  const pa = S.pessoas.lista.filter(p => p.ultimo && pessoaAtraso(p) > 0);
  if (pa.length) P.push([`<b>Fale com ${pa.slice(0, 2).map(p => esc(p.nome)).join(' e ')}${pa.length > 2 ? ' e mais ' + (pa.length - 2) : ''}.</b> Faz tempo.`, 'pessoas']);
  const vd = versDue(); if (vd.length) P.push([`<b>${vd.length} versículo${vd.length > 1 ? 's' : ''}</b> para revisar hoje.`, 'palavra']);
  if (dow(d) === 0 && !S.diario.revisoes[weekStart(d)]) P.push(['<b>Hoje é dia de revisão semanal.</b>', 'revisao']);
  const pr = S.diario.principios, prin = pr.length ? pr[hashStr(d) % pr.length] : null;
  const hab = habsDia(d), hDone = hab.filter(h => habDone(h, d)).length;
  const tar = R.tarefas.filter(t => !t.done && t.data && t.data <= d);
  const foco = (R.foco || {})[d] || { n: 0, min: 0 };
  const mesP = S.fin.pessoal.tx.filter(x => mesOf(x.data) === mesOf(d));
  const ent = sum(mesP.filter(x => x.tipo === 'e'), x => x.v), sai = sum(mesP.filter(x => x.tipo === 's'), x => x.v);
  const L = LIVROS.find(l => l[0] === S.palavra.atual);
  const agua = dia.agua || 0;

  const agora = atual
    ? `<div class="hero-line"><span class="dot c-${atual.cat}"></span><div class="grow"><div class="muted sm">Agora até ${atual.fim || '…'}</div><h2 style="font-size:1.25rem">${esc(atual.t)}</h2></div>${atual.cat !== 'sono' ? btn(fe.includes(atual.id) ? 'Feito' : 'Concluir', 'togBloco', atual.id, fe.includes(atual.id) ? 'ghost sm' : 'pri sm') : ''}</div>${prox ? `<p class="muted sm">Depois, às ${prox.ini}: ${esc(prox.t)}</p>` : ''}`
    : prox ? `<div class="hero-line"><span class="dot c-${prox.cat}"></span><div class="grow"><div class="muted sm">Próximo, às ${prox.ini}</div><h2 style="font-size:1.25rem">${esc(prox.t)}</h2></div></div>`
      : bl.length ? `<p class="muted">Sem mais blocos hoje. Descanse e prepare o amanhã.</p>` : `<p class="muted">Nenhum bloco para hoje. ${btn('Montar a rotina', 'go', 'rotina', 'sm')}</p>`;

  return head(`${sauda}, ${esc(c.nome)}`, esc(fmtLong(d))) +
    (prin ? `<div class="card soft"><p class="lbl">Princípio do dia</p><p style="font-weight:600">${esc(prin.t)}</p>${prin.a ? `<p class="muted sm">${esc(prin.a)}</p>` : ''}</div>` : '') +
    card('Agora', agora) +
    card('Pendências', P.length ? P.slice(0, 6).map(([m, go]) => `<div class="alert"><div class="grow">${m}</div>${go ? btn('Abrir', 'go', go, 'sm') : ''}</div>`).join('') : '<p class="alert info">Tudo em dia por enquanto. Mantenha o ritmo.</p>') +
    card('Hábitos de hoje', hab.length ? `<div class="list">${hab.map(h => checkRow(h.id, 'togHab', habDone(h, d), h.t, streak(h) ? `Sequência: ${streak(h)} dia${streak(h) > 1 ? 's' : ''}` : '', '', d)).join('')}</div>` + prog(hab.length ? hDone / hab.length * 100 : 0, 'good') : empty('Nenhum hábito para hoje.'), `<span class="pill ${hDone === hab.length && hab.length ? 'good' : ''}">${hDone}/${hab.length}</span>`) +
    card('Tarefas', (tar.length ? `<div class="list">${tar.map(t => checkRow(t.id, 'togTarefa', false, t.t, `${esc(t.cat || '')} · ${t.data < d ? 'atrasada desde ' : 'para '}${fmtD(t.data)}`)).join('')}</div>` : empty('Nada vencendo hoje.')) + `<div class="row"><input id="qTask" type="text" class="grow" style="flex:1" placeholder="Nova tarefa para hoje" data-enter="addTarefaHoje" aria-label="Nova tarefa para hoje">${btn('Adicionar', 'addTarefaHojeBtn', '', 'sm')}</div>`) +
    card('Check-in de hoje', `<div class="col"><div class="fld"><label for="hSono">Horas dormidas na última noite (meta ${c.metaSono}h)</label><input id="hSono" type="number" step="0.5" inputmode="decimal" value="${dia.sonoH ?? ''}" data-c="sd" data-k="sonoH" data-n="1" data-d="${d}"></div><div class="fld"><span class="lbl">Humor agora (1 ruim, 5 ótimo)</span>${rate('humor', dia.humor, d)}</div><div class="fld"><span class="lbl">Água (meta ${c.metaAgua} copos)</span><div class="cnt">${btn('−', 'agua', '-1', 'sm', `data-d="${d}" aria-label="Menos um copo"`)}<span class="v">${agua}</span>${btn('+', 'agua', '1', 'sm', `data-d="${d}" aria-label="Mais um copo"`)}<span class="muted sm">${agua >= c.metaAgua ? 'Meta batida' : `Faltam ${c.metaAgua - agua}`}</span></div></div></div>`) +
    card('Foco', `<div class="hero-line"><div class="timer" id="timerTxt">${ui.timer ? mmss(ui.timer.end - Date.now()) : '25:00'}</div><div class="sp"></div>${ui.timer ? btn(icon('stop', 16) + ' Parar', 'focoStop', '', 'sm') : btn(icon('play', 16) + ' Iniciar 25 min', 'focoStart', '', 'pri sm')}</div><p class="muted sm">${ui.timer ? 'Celular no silencioso, só a tarefa de agora.' : 'Antes de começar: silencie as notificações e deixe o celular longe.'} Hoje: ${foco.n} bloco${foco.n === 1 ? '' : 's'}, ${foco.min} min.</p>`) +
    card('Dinheiro (pessoal)', `<div class="kpis"><div class="kpi"><div class="n pos">${money(ent)}</div><div class="l">Entrou no mês</div></div><div class="kpi"><div class="n neg">${money(sai)}</div><div class="l">Saiu no mês</div></div><div class="kpi"><div class="n">${money(ent - sai)}</div><div class="l">Saldo do mês</div></div></div>`, btn('Ver', 'go', 'fin', 'sm')) +
    card('Palavra', L ? `<p><b>${esc(L[0])}</b>: ${capsDe(L[0])} de ${L[1]} capítulos lidos. Sequência de leitura: ${streakLeitura()} dia${streakLeitura() === 1 ? '' : 's'}.</p>` + prog(capsDe(L[0]) / L[1] * 100, 'good') : '<p class="muted">Escolha o livro que você está lendo.</p>', btn('Abrir', 'go', 'palavra', 'sm'));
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
      return `<div class="li"><input type="checkbox" class="cb" data-a="togHab" data-p="${h.id}" data-d="${d}" ${habDone(h, d) ? 'checked' : ''} ${h.dias.includes(dow(d)) ? '' : 'disabled'} aria-label="${esc(h.t)}"><div class="grow"><div class="t">${esc(h.t)}</div><div class="row" style="gap:4px">${dots}<span class="muted sm" style="margin-left:6px">${streak(h)} em sequência</span></div><div class="muted sm">${h.dias.length === 7 ? 'Todos os dias' : h.dias.map(i => DOW[i]).join(', ')}</div></div>${edtBtn('editHab', h.id)}</div>`;
    }).join('')}</div>` : empty('Crie seu primeiro hábito.'), add('Hábito', 'novoHab'));
  } else {
    const fl = ['Todas', 'Escola', 'Empresa', 'Pessoal', 'Estudos'];
    const list = S.rotina.tarefas.filter(t => ui.tf === 'Todas' || t.cat === ui.tf).sort((a, b) => (a.done - b.done) || ((a.data || '9') < (b.data || '9') ? -1 : 1));
    body = `<div class="tabs">${fl.map(f => `<button class="chip ${ui.tf === f ? 'on' : ''}" data-a="tf" data-p="${f}">${f}</button>`).join('')}</div>` +
      card('Tarefas, provas e entregas', list.length ? `<div class="list">${list.map(t => `<div class="li ${t.done ? 'dn' : ''}"><input type="checkbox" class="cb" data-a="togTarefa" data-p="${t.id}" ${t.done ? 'checked' : ''} aria-label="${esc(t.t)}"><div class="grow"><div class="t">${esc(t.t)}</div><div class="muted sm">${esc(t.cat)}${t.data ? ' · ' + fmtD(t.data) : ''}${t.pri === 'alta' ? ' · prioridade alta' : ''}</div></div>${!t.done && t.data && t.data < d ? '<span class="pill bad">atrasada</span>' : ''}${edtBtn('editTarefa', t.id)}</div>`).join('')}</div>` : empty('Nenhuma tarefa aqui.'), add('Tarefa', 'novaTarefa'));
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
    body = monthNav + card('Resumo do mês', `<div class="kpis"><div class="kpi"><div class="n pos">${money(ent)}</div><div class="l">Entradas</div></div><div class="kpi"><div class="n neg">${money(sai)}</div><div class="l">Saídas</div></div><div class="kpi"><div class="n ${ent - sai < 0 ? 'neg' : ''}">${money(ent - sai)}</div><div class="l">Saldo do mês</div></div></div><div class="fld"><label for="saldoIni">Saldo inicial da carteira (R$)</label><input id="saldoIni" type="number" step="0.01" inputmode="decimal" value="${Wl.saldoIni || ''}" data-c="saldoIni"></div><p>Saldo em caixa hoje: <b class="${saldoAtual(w) < 0 ? 'neg' : ''}">${money(saldoAtual(w))}</b></p>`) +
      card('Para onde foi o dinheiro', cats.length ? cats.map(([k, v]) => `<div class="col" style="gap:4px"><div class="row"><span class="grow">${esc(k)}</span><b class="tn">${money(v)}</b></div>${prog(v / mx * 100)}</div>`).join('') : empty('Sem saídas neste mês.')) + dz +
      card('Reserva de emergência', `<p class="muted sm">Meta: 6 meses de despesas${media ? ` (média de ${money(media)} por mês)` : ''}.</p><div class="fld"><label for="reserva">Quanto já guardei (R$)</label><input id="reserva" type="number" step="0.01" inputmode="decimal" value="${Wl.reserva || ''}" data-c="reserva"></div>${metaR ? `<p><b class="tn">${money(Wl.reserva || 0)}</b> de <b class="tn">${money(metaR)}</b></p>${prog((Wl.reserva || 0) / metaR * 100, (Wl.reserva || 0) >= metaR ? 'good' : '')}` : '<p class="muted">Lance suas saídas para calcular a meta.</p>'}`);
  } else if (ui.fsub === 'lanc') {
    const l = [...txm].sort((a, b) => a.data < b.data ? 1 : -1);
    body = monthNav + card('Lançamentos', l.length ? `<div class="list">${l.map(x => `<div class="li"><div class="grow"><div class="t">${esc(x.desc || x.cat)}${x.par ? ` <span class="muted sm">(${x.par})</span>` : ''}</div><div class="muted sm">${fmtD(x.data)} · ${esc(x.cat)}${x.cartao ? ' · cartão' : ''}</div></div><b class="tn ${x.tipo === 'e' ? 'pos' : 'neg'}">${x.tipo === 'e' ? '+' : '−'}${money(x.v)}</b>${edtBtn('editLanc', x.id)}</div>`).join('')}</div>` : empty('Nenhum lançamento neste mês.'), add('Lançar', 'novoLanc'));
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
    `<div class="tabs" role="tablist" aria-label="Carteira"><button class="chip ${w === 'pessoal' ? 'on' : ''}" data-a="wal" data-p="pessoal">Pessoal</button><button class="chip ${w === 'empresa' ? 'on' : ''}" data-a="wal" data-p="empresa">Empresa</button></div>` +
    tabs(ui.fsub, subs, 'fsub') + body;
}

/* ---- Palavra ---- */
function vPalavra() {
  const P = S.palavra, sub = ui.psub;
  let body = '';
  if (sub === 'leitura') {
    const L = LIVROS.find(l => l[0] === P.atual), tc = totalCaps();
    const hoje = sum(Object.values(P.lidos), o => Object.values(o).filter(x => x === today()).length);
    const sel = `<div class="fld"><label for="livro">Livro atual</label><select id="livro" data-c="livro"><option value="">Escolha um livro</option><optgroup label="Antigo Testamento">${LIVROS.slice(0, AT_N).map(l => `<option ${P.atual === l[0] ? 'selected' : ''}>${l[0]}</option>`).join('')}</optgroup><optgroup label="Novo Testamento">${LIVROS.slice(AT_N).map(l => `<option ${P.atual === l[0] ? 'selected' : ''}>${l[0]}</option>`).join('')}</optgroup></select></div>`;
    body = card('Leitura livro por livro', sel + (L ? `<p><b>${esc(L[0])}</b>: ${capsDe(L[0])} de ${L[1]} capítulos${capsDe(L[0]) >= L[1] ? ' <span class="pill good">concluído</span>' : ''}</p>${prog(capsDe(L[0]) / L[1] * 100, 'good')}<p class="muted sm">Toque no capítulo que você leu hoje. Toque de novo para desmarcar.</p><div class="caps">${Array.from({ length: L[1] }, (_, i) => `<button class="cap ${(P.lidos[L[0]] || {})[i + 1] ? 'on' : ''}" data-a="togCap" data-p="${i + 1}" aria-pressed="${!!(P.lidos[L[0]] || {})[i + 1]}" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')}</div>` : empty('Escolha o livro que você quer ler agora.'))) +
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
    const B = badges();
    body = card('Conquistas automáticas', `<div class="badges">${B.map(([t, d, ok]) => `<div class="badge ${ok ? 'on' : ''}"><b>${t}</b><span>${d}</span><span class="pill ${ok ? 'good' : ''}" style="align-self:flex-start">${ok ? 'Conquistada' : 'Em andamento'}</span></div>`).join('')}</div>`) +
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
function vPessoas() {
  const L = S.pessoas.lista, d = today();
  const lista = [...L].sort((a, b) => pessoaAtraso(b) - pessoaAtraso(a));
  const niver = L.map(p => ({ p, a: proxAniv(p) })).filter(x => x.a && x.a.em <= 30).sort((a, b) => a.a.em - b.a.em);
  return head('Pessoas', 'Quem importa para você', add('Pessoa', 'novaPessoa')) +
    (niver.length ? card('Aniversários próximos', `<div class="list">${niver.map(x => `<div class="li"><div class="grow t">${esc(x.p.nome)}</div><span class="pill acc">${x.a.em === 0 ? 'hoje' : 'em ' + x.a.em + ' dia' + (x.a.em > 1 ? 's' : '')}</span></div>`).join('')}</div>`) : '') +
    card('Contato', lista.length ? `<div class="list">${lista.map(p => { const at = pessoaAtraso(p); return `<div class="li"><div class="grow"><div class="t">${esc(p.nome)}</div><div class="muted sm">${esc(p.rel || '')}${p.rel ? ' · ' : ''}a cada ${p.cada || 14} dias · ${p.ultimo ? 'último contato ' + fmtD(p.ultimo) : 'ainda sem contato registrado'}</div></div>${p.ultimo && at > 0 ? `<span class="pill ${at > 7 ? 'bad' : 'warn'}">${at}d atrasado</span>` : ''}${btn('Falei hoje', 'falei', p.id, 'sm')}${edtBtn('editPessoa', p.id)}</div>`; }).join('')}</div>` : empty('Adicione família e amigos para lembrar de falar com eles.'));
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
  return head('Revisão semanal', `Semana de ${fmtD(ws)} a ${fmtD(addDays(ws, 6))}`) +
    card('Os números da semana', `<div class="kpis"><div class="kpi"><div class="n">${pct(st.hD, st.hA)}%</div><div class="l">Hábitos feitos</div></div><div class="kpi"><div class="n">${pct(st.bD, st.bA)}%</div><div class="l">Blocos cumpridos</div></div><div class="kpi"><div class="n">${st.sono == null ? '–' : num1(st.sono) + 'h'}</div><div class="l">Sono médio (meta ${c.metaSono}h)</div></div><div class="kpi"><div class="n">${st.treinos}</div><div class="l">Treinos</div></div><div class="kpi"><div class="n">${st.foco} min</div><div class="l">Foco</div></div><div class="kpi"><div class="n">${st.metas}</div><div class="l">Metas concluídas</div></div></div><p class="muted sm">Dinheiro pessoal: entrou ${money(st.e)}, saiu ${money(st.s)}.</p>`) +
    card('Suas respostas', Q.map(([k, l]) => `<div class="fld"><label for="rv_${k}">${l}</label><textarea id="rv_${k}" rows="3" data-c="rev" data-k="${k}" data-p="${ws}">${esc(rv[k] || '')}</textarea></div>`).join('') + '<p class="muted sm">Salva sozinho quando você sai do campo.</p>') +
    (passadas.length ? card('Revisões anteriores', `<div class="list">${passadas.map(k => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">Semana de ${fmtD(k)}</div><p class="muted" style="white-space:pre-wrap">${esc((S.diario.revisoes[k].prox || S.diario.revisoes[k].certo || '').slice(0, 200))}</p></div></div>`).join('')}</div>`) : '');
}

/* ---- Ajustes ---- */
function vAjustes() {
  const c = S.config;
  const f = (k, l, v, step = 'any') => `<div class="fld"><label for="cfg_${k}">${l}</label><input id="cfg_${k}" type="${k === 'nome' ? 'text' : 'number'}" ${k === 'nome' ? '' : `step="${step}" inputmode="decimal"`} value="${esc(v)}" data-c="cfg" data-k="${k}"></div>`;
  return head('Ajustes', 'Metas pessoais, backup e calendário') +
    card('Perfil e metas', f('nome', 'Nome', c.nome) + `<div class="grid2">${f('metaSono', 'Meta de sono (horas)', c.metaSono, '0.5')}${f('metaAgua', 'Meta de água (copos)', c.metaAgua, '1')}${f('metaTela', 'Meta de tela (minutos)', c.metaTela, '5')}${f('dizimoPct', 'Dízimo (% das entradas)', c.dizimoPct, '0.5')}</div>`) +
    card('Calendário', `<p class="muted">Exporta seus blocos e tarefas das próximas 4 semanas em CSV. No Google Agenda, use Configurações, Importar e exportar, e escolha o arquivo.</p>${btn('Exportar para o calendário (.csv)', 'expCsv', '', 'pri')}`) +
    card('Backup', `<p class="muted">Uma cópia de todos os seus dados em um arquivo.</p>${btn('Baixar backup (.json)', 'expJson')}`) +
    card('Rotina', `<p class="muted">Substitui seus blocos e hábitos pelo modelo original. Suas marcações antigas continuam.</p>${btn('Reaplicar modelo da semana', 'reaplicar', '', 'bad')}`) +
    card('Sincronização', `<p>${mode === 'nuvem' ? 'Conectado. Seus dados sincronizam entre os aparelhos em que você abrir o Prumo com a mesma conta.' : 'Modo local: os dados ficam só neste aparelho. Use o backup para não perder nada.'}</p><p class="muted sm">Lembretes funcionam dentro do app (tela Hoje) e pelo calendário exportado. O app não envia notificações por conta própria.</p>`);
}
