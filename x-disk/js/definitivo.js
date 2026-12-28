/* X-DISK · stanza 3: definitivo */
const nomePl = k => (PLANNER[k] || PLANNER.G)[0].split(' ')[0];
function trasferisciDef(c){
  const t = totPrev(c), p = c.docs.preventivo, oggi = oggiISO(), I = IMP();
  c.stato = 'definitivo'; c.pin ||= nuovoPin(); c.passo = 3; c.confermato = Date.now(); creaPoint(c);
  const gr = GRUPPO(c.festa.tipo), chi = nomePl(c.planner);
  const serveCheck = ([x]) => !/palloncini/i.test(x) || c.servizi['Allestimenti con palloncini']?.on || gr === 'palloncini';
  c.checklist = [...CHECKLIST.base, ...CHECKLIST[gr]].filter(serveCheck).map(([x, g]) => ({ok:x.startsWith('Preventivo firmato'), t:x, scad:g == null ? oggi : c.festa.data ? piuGiorni(-g, c.festa.data) : '', chi}));
  c.scaletta = (c.scalettaProp || []).map(r => ({...r, chi:''}));
  c.fornEv = SERVIZI.filter(s => c.servizi[s]?.on).map(s => { const r = (p.righe || []).find(x => x.voce.startsWith(s)); return {cat:s, nome:'', stato:'Da contattare', costo:r ? (+r.costo || 0) * (+r.qta || 1) || '' : '', scadenza:'', pagato:false, voto:'', note:c.servizi[s].note || ''}; });
  const acc = Math.round(t.acconto * 100) / 100, resto = t.tot - acc;
  c.pagamenti = [{voce:'Acconto', data:oggi, importo:acc, pagato:false}];
  if (p.rata2) c.pagamenti.push({voce:'Seconda rata', data:p.rata2, importo:Math.round(resto / 2 * 100) / 100, pagato:false}, {voce:'Saldo', data:p.saldo || c.festa.data, importo:Math.round(resto / 2 * 100) / 100, pagato:false});
  else c.pagamenti.push({voce:'Saldo', data:p.saldo || c.festa.data, importo:Math.round(resto * 100) / 100, pagato:false});
  c.ospiti ||= []; c.staff ||= []; c.costiExtra ||= []; c.materiali ||= []; c.dopo ||= {voto:'', commento:'', pubblica:false, galleria:''};
  c.contatti ||= [{nome:(PLANNER[c.planner] || PLANNER.G)[0], ruolo:'Event planner', tel:(PLANNER[c.planner] || PLANNER.G)[2]}];
  c.benessere ||= {stato:'Da proporre', partner:I.benesserePartner, data:'', costo:''};
  c.sopralluogo ||= {}; c.diario ||= ''; c.diarioFoto ||= []; c.consensi ||= {};
  c.agg = [{data:oggi, testo:'Preventivo firmato: benvenuti in Suprema Event! Da qui seguite ogni passo della vostra festa.'}];
  storia(c, 'Trasferita nella X-DISK definitiva. Point creato, PIN ' + c.pin);
  salva(); syncArea(c);
}
function docDefinitivi(c){
  const l = [];
  if (c.docs) l.push({nome:'Preventivo firmato', d:'preventivo'}, {nome:'Briefing completo', d:'briefing'}, {nome:'Contratto di organizzazione', d:'mod', m:'contratto'});
  if ((c.scaletta || []).length) l.push({nome:'Scaletta del giorno', d:'scaletta'});
  (c.pagamenti || []).forEach((p, i) => p.pagato && l.push({nome:'Ricevuta ' + p.voce.toLowerCase(), d:'ricevuta', i}));
  return l;
}
function eventi(){
  const l = [];
  for (const c of DB.clienti) {
    if (c.stato === 'perso') continue;
    const n = nome(c);
    if (c.festa.data) l.push({d:c.festa.data, t:`${c.festa.tipo}: ${n}`, k:c.stato === 'definitivo' ? 'festa' : 'ipotesi', link:linkCli(c)});
    if (c.stato === 'call' && c.appunti.ricontatto) l.push({d:c.appunti.ricontatto, t:`Risentire ${n}`, k:'contatto', link:linkCli(c)});
    (c.pagamenti || []).forEach(p => p.data && !p.pagato && l.push({d:p.data, t:`${p.voce}: ${n}`, k:'pagamento', link:`#def/c/${c.id}/pagamenti`}));
    (c.fornEv || []).forEach(f => f.scadenza && !f.pagato && f.costo && l.push({d:f.scadenza, t:`Pagare ${f.nome || f.cat}`, k:'uscita', link:`#def/c/${c.id}/fornitori`}));
    (c.checklist || []).forEach(x => x.scad && !x.ok && l.push({d:x.scad, t:`${x.t} (${n})`, k:'compito', link:`#def/c/${c.id}/checklist`}));
  }
  if (typeof appDaConfermare === 'function') appDaConfermare().forEach(a => { const c = DB.clienti.find(x => x.pin === a.pin); if (c) l.push({d:a.data, t:`${a.ora} ${a.modo} con ${nome(c)} (da confermare)`, k:'appuntamento', link:`#def/c/${c.id}/point`}); });
  DB.agenda.forEach(a => l.push({d:a.data, t:(a.ora ? a.ora + ' ' : '') + a.titolo, k:'appuntamento', link:'#def/calendario', id:a.id}));
  if (!staff()) { const y = new Date().getFullYear(); [...scadenzeFiscali(y), ...scadenzeFiscali(y + 1)].filter(s => !DB.scadFatte[s.id]).forEach(s => l.push({d:s.d, t:s.t, k:'fisco', link:'#def/commercialista'})); }
  return l;
}
function scadenze(){
  const l = [], lim = piuGiorni(14), oggi = oggiISO();
  DB.clienti.filter(c => c.stato === 'definitivo').forEach(c => (c.pagamenti || []).forEach((p, i) => { if (!p.pagato && p.data && p.data <= lim) l.push({...p, c, i, scaduto:p.data < oggi}); }));
  return l.sort((a, b) => a.data.localeCompare(b.data));
}
function usciteFornitori(){
  const l = [];
  DB.clienti.filter(c => c.stato === 'definitivo').forEach(c => (c.fornEv || []).forEach(f => { if (!f.pagato && f.costo) l.push({f, c, d:f.scadenza || c.festa.data}); }));
  return l.sort((a, b) => String(a.d).localeCompare(String(b.d)));
}

let CAL = {y:new Date().getFullYear(), m:new Date().getMonth()};
let FILTRO = {q:'', tipo:''};
let ANNO = new Date().getFullYear();
const kpi = l => `<div class="kpi">${l.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
const selAnno = () => `<div class="cal-testa"><button type="button" class="btn btn-piccolo" data-az="anno" data-d="-1" aria-label="Anno precedente">‹</button><h3>Anno ${ANNO}</h3><button type="button" class="btn btn-piccolo" data-az="anno" data-d="0">Quest'anno</button><button type="button" class="btn btn-piccolo" data-az="anno" data-d="1" aria-label="Anno successivo">›</button></div>`;
const MESI = Array.from({length:12}, (_, i) => new Date(2000, i, 1).toLocaleDateString('it-IT', {month:'short'}));

function vDef(tab){
  ROOT = null;
  const tutte = [['panoramica','Panoramica'],['clienti','Clienti'],['point','Point clienti'],['calendario','Calendario'],['conti','Conti'],['commercialista','Commercialista'],['documenti','Documenti e modulistica'],['fornitori','Fornitori e magazzino'],['statistiche','Statistiche'],['visite','Visite del sito'],['impostazioni','Impostazioni']];
  const T = staff() ? tutte.filter(t => !['conti', 'commercialista'].includes(t[0])) : tutte;
  if (!T.some(t => t[0] === tab)) tab = 'panoramica';
  briciole([['#def', 'X-DISK definitivo'], ['', T.find(t => t[0] === tab)?.[1] || '']]);
  const def = DB.clienti.filter(c => c.stato === 'definitivo');
  let corpo = '';
  if (tab === 'panoramica') {
    const fut = def.filter(c => c.festa.data >= oggiISO()).sort((a, b) => a.festa.data.localeCompare(b.festa.data));
    const tot = somma(def, c => c.docs ? totPrev(c).tot : 0), inc = somma(def.flatMap(c => c.pagamenti || []).filter(p => p.pagato), p => p.importo);
    const sc = scadenze(), us = usciteFornitori().slice(0, 6), fis = staff() ? [] : scadenzeVicine(30);
    corpo = `${kpi([[def.length, 'Feste confermate'], [fut[0] ? dIt(fut[0].festa.data) : '—', 'Prossima festa' + (fut[0] ? ': ' + esc(nome(fut[0])) : '')], [staff() ? '—' : eur(tot), 'Valore dei preventivi firmati'], [staff() ? '—' : eur(inc), 'Già incassato']])}
    <div class="colonne due">
      <div class="riquadro"><h3>Prossime feste</h3>${fut.length ? `<ul class="lista">${fut.slice(0, 8).map(c => `<li><a href="#def/c/${c.id}">${esc(nome(c))} · ${esc(c.festa.tipo)}</a><time>${dIt(c.festa.data)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Nessuna festa in arrivo.</p>'}</div>
      <div class="riquadro"><h3>Incassi da seguire</h3>${sc.length ? `<ul class="lista">${sc.map(p => `<li><a href="#def/c/${p.c.id}/pagamenti">${esc(p.voce)} · ${esc(nome(p.c))} · ${eur(p.importo)}</a><time>${p.scaduto ? 'scaduto ' : ''}${dIt(p.data)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Nessun pagamento nei prossimi 14 giorni.</p>'}<p class="nota">I promemoria automatici partiranno quando la X-DISK sarà online. Per ora «Promemoria» prepara il messaggio WhatsApp.</p></div>
      <div class="riquadro"><h3>Da pagare ai fornitori</h3>${us.length ? `<ul class="lista">${us.map(x => `<li><a href="#def/c/${x.c.id}/fornitori">${esc(x.f.nome || x.f.cat)} · ${esc(nome(x.c))} · ${eur(x.f.costo)}</a><time>${dIt(x.d)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Niente da pagare.</p>'}</div>
      ${staff() ? '' : `<div class="riquadro"><h3>Tasse e scadenze nei prossimi 30 giorni</h3>${fis.length ? `<ul class="lista">${fis.map(s => `<li><a href="#def/commercialista">${esc(s.t)}${s.imp ? ' · ' + eur(s.imp) : ''}</a><time>${dIt(s.d)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Nessuna scadenza fiscale vicina.</p>'}</div>`}
    </div>`;
  }
  if (tab === 'point') corpo = vPointTutti();
  if (tab === 'visite') corpo = vVisite();
  if (tab === 'clienti') {
    const q = FILTRO.q.toLowerCase(), y = new Date().getFullYear();
    const l = DB.clienti.filter(c => (!q || [nome(c), c.cliente.tel, c.cliente.email, c.festa.locNome].join(' ').toLowerCase().includes(q)) && (!FILTRO.tipo || c.festa.tipo === FILTRO.tipo));
    const statoT = {call:'Videochiamata', bozza:'Bozza', definitivo:'Definitivo', perso:'Non andata'};
    corpo = `<div class="cerca"><input type="search" id="cercaQ" placeholder="Cerca per nome, telefono, email, location" value="${esc(FILTRO.q)}" aria-label="Cerca clienti"><select id="cercaTipo" aria-label="Filtra per tipo"><option value="">Tutti i tipi</option>${TIPI.map(t => `<option ${FILTRO.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="tab-wrap"><table class="tab"><thead><tr><th>Cliente</th><th>Festa</th><th>Data</th><th>Telefono</th><th>Stanza</th><th class="n">Valore</th><th class="n">Punti ${y}</th><th>Fonte</th></tr></thead><tbody>${l.map(c => { const pu = puntiCliente(c), v = c.docs ? totPrev(c).tot : c.presunto ? totDi(c.presunto).tot : 0; return `<tr class="cliccabile" data-vai="${linkCli(c)}"><td><a href="${linkCli(c)}">${esc(nome(c))}</a>${c.esempio ? ' <span class="chip esempio">Esempio</span>' : ''}</td><td>${esc(c.festa.tipo)}</td><td>${dIt(c.festa.data)}</td><td>${esc(c.cliente.tel)}</td><td><span class="chip ${c.stato === 'definitivo' ? 'verde' : c.stato === 'bozza' ? 'salvia' : ''}">${statoT[c.stato]}</span></td><td class="n">${v ? eur(v) : '—'}</td><td class="n">${c.stato === 'definitivo' ? `${pu.anno}<small> di ${pu.previsti}</small>` : pu.previsti ? `<small>circa ${pu.previsti}</small>` : '—'}</td><td>${esc(c.cliente.fonte)}</td></tr>`; }).join('') || '<tr><td colspan="8" class="vuoto">Nessun cliente trovato.</td></tr>'}</tbody></table></div>
    <p class="nota">Punti: uno ogni ${IMP().euroPunto} € pagati nell'anno in corso. «di» indica i punti che il cliente avrà a festa saldata.</p>`;
  }
  if (tab === 'calendario') {
    const {y, m} = CAL, primo = new Date(y, m, 1), vuote = (primo.getDay() + 6) % 7, giorni = new Date(y, m + 1, 0).getDate();
    const ev = eventi(), meseP = `${y}-${String(m + 1).padStart(2, '0')}`;
    let celle = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(g => `<div class="gs">${g}</div>`).join('') + '<div class="g vuota"></div>'.repeat(vuote);
    for (let d = 1; d <= giorni; d++) { const s = `${meseP}-${String(d).padStart(2, '0')}`; celle += `<div class="g ${s === oggiISO() ? 'oggi' : ''}"><b>${d}</b>${ev.filter(e => e.d === s).map(e => `<a class="ev ${e.k}" href="${e.link}" title="${esc(e.t)}">${esc(e.t)}</a>`).join('')}</div>`; }
    const delMese = ev.filter(e => e.d.startsWith(meseP)).sort((a, b) => a.d.localeCompare(b.d));
    corpo = `<div class="cal-testa"><button type="button" class="btn btn-piccolo" data-az="mese" data-d="-1" aria-label="Mese precedente">‹</button><h3>${primo.toLocaleDateString('it-IT', {month:'long', year:'numeric'})}</h3><button type="button" class="btn btn-piccolo" data-az="mese" data-d="0">Oggi</button><button type="button" class="btn btn-piccolo" data-az="mese" data-d="1" aria-label="Mese successivo">›</button></div>
    <div class="cal">${celle}</div>
    <div class="legenda"><span class="ev festa">Festa confermata</span><span class="ev ipotesi">In trattativa</span><span class="ev pagamento">Incasso</span><span class="ev uscita">Pagare un fornitore</span><span class="ev compito">Da fare</span>${staff() ? '' : '<span class="ev fisco">Tasse</span>'}<span class="ev contatto">Da risentire</span><span class="ev appuntamento">Appuntamento</span></div>
    <div class="colonne due">
      <div class="riquadro"><h3>In questo mese</h3>${delMese.length ? `<ul class="lista">${delMese.map(e => `<li><a href="${e.link}">${esc(e.t)}</a><span style="display:flex;gap:6px;align-items:center"><time>${dIt(e.d)}</time>${e.id ? `<button type="button" class="x-riga" data-az="togliApp" data-id="${e.id}" aria-label="Togli l'appuntamento">×</button>` : ''}</span></li>`).join('')}</ul>` : '<p class="vuoto">Niente in questo mese.</p>'}</div>
      <form class="riquadro" id="formApp"><h3>Nuovo appuntamento</h3><div class="campi">
        <label class="campo"><span>Giorno</span><input type="date" name="data" required value="${oggiISO()}"></label><label class="campo"><span>Ora</span><input type="time" name="ora"></label>
        <label class="campo pieno"><span>Cosa</span><input name="titolo" required placeholder="Es. Sopralluogo in villa con Sofia e Marco"></label>
        <label class="campo pieno"><span>Tipo</span><select name="tipo"><option>Videochiamata</option><option>Sopralluogo</option><option>Prova menù</option><option>Incontro con fornitore</option><option>Commercialista</option><option>Altro</option></select></label></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-blu">Aggiungi al calendario</button><button type="button" class="btn btn-linea" data-az="ics">Scarica per Google Calendar</button></div>
        <p class="nota">Il file si importa in Google Calendar da Impostazioni › Importa. La sincronizzazione automatica arriva con la X-DISK online.</p></form>
    </div>`;
  }
  if (tab === 'conti') corpo = vConti(def);
  if (tab === 'commercialista') corpo = vCommercialista();
  if (tab === 'documenti') corpo = vDocumenti(def);
  if (tab === 'fornitori') { ROOT = DB; const us = usciteFornitori();
    corpo = `<h3 class="sezione-t">Rubrica fornitori</h3><p class="nota" style="margin:-4px 0 12px">Prezzi indicativi, valutazioni e disponibilità. Il voto dato dopo ogni festa aggiorna la rubrica. Nelle schede delle feste li scegliete da qui.</p>${righe('fornitori', 'Aggiungi un fornitore')}
    <h3 class="sezione-t">Da pagare ai fornitori</h3>${us.length ? `<div class="tab-wrap"><table class="tab"><thead><tr><th>Fornitore</th><th>Festa</th><th>Entro</th><th class="n">Importo</th></tr></thead><tbody>${us.map(x => `<tr class="cliccabile" data-vai="#def/c/${x.c.id}/fornitori"><td>${esc(x.f.nome || x.f.cat)}</td><td>${esc(nome(x.c))}</td><td>${dIt(x.d)}</td><td class="n">${eur(x.f.costo)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vuoto">Niente da pagare.</p>'}
    <h3 class="sezione-t">Magazzino</h3><p class="nota" style="margin:-4px 0 12px">Materiali vostri: vasi, candele, tovagliati, pompa e basi per i palloncini. Nella scheda della festa segnate cosa portare.</p>${righe('magazzino', 'Aggiungi un materiale')}`; }
  if (tab === 'statistiche') {
    const barre = o => { const e = Object.entries(o).filter(([k]) => k).sort((a, b) => b[1] - a[1]); const max = Math.max(1, ...e.map(x => x[1])); return e.length ? `<div class="barre">${e.map(([k, v]) => `<div class="barra-s"><span>${esc(k)}</span><s style="width:${v / max * 100}%"></s><b>${v}</b></div>`).join('')}</div>` : '<p class="vuoto">Ancora pochi dati.</p>'; };
    const conta = (l, f) => l.reduce((o, c) => { const k = f(c); o[k] = (o[k] || 0) + 1; return o; }, {});
    const tutti = DB.clienti, persi = tutti.filter(c => c.stato === 'perso');
    const conv = def.length + persi.length ? Math.round(def.length / (def.length + persi.length) * 100) : 0;
    const medio = def.length ? somma(def, c => c.docs ? totPrev(c).tot : 0) / def.length : 0;
    const esempi = def.filter(c => c.consensi?.foto);
    corpo = `${kpi([[tutti.length, 'Schede totali'], [tutti.filter(c => c.stato === 'call').length + ' · ' + tutti.filter(c => c.stato === 'bozza').length, 'In videochiamata · in bozza'], [conv + '%', 'Confermate tra quelle chiuse'], [staff() ? '—' : eur(medio), 'Valore medio di una festa']])}
    <div class="colonne"><div class="riquadro"><h3>Feste per tipo</h3>${barre(conta(def, c => c.festa.tipo))}</div>
    <div class="riquadro"><h3>Mesi più richiesti</h3>${barre(conta(def.filter(c => c.festa.data), c => new Date(c.festa.data + 'T00:00:00').toLocaleDateString('it-IT', {month:'long'})))}</div>
    <div class="riquadro"><h3>Da dove arrivano i clienti</h3>${barre(conta(tutti, c => c.cliente.fonte || 'Non indicato'))}</div>
    <div class="riquadro"><h3>Perché non sono andate</h3>${barre(conta(persi, c => c.perso?.motivo || 'Altro'))}</div>
    <div class="riquadro"><h3>Servizi più scelti</h3>${barre(def.flatMap(c => SERVIZI.filter(s => c.servizi[s]?.on)).reduce((o, s) => (o[s] = (o[s] || 0) + 1, o), {}))}</div>
    <div class="riquadro"><h3>Feste da mostrare come esempio</h3>${esempi.length ? `<ul class="lista">${esempi.map(c => `<li><a href="#def/c/${c.id}/dopo">${esc(nome(c))} · ${esc(c.festa.tipo)}</a><time>${dIt(c.festa.data)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Nessun cliente ha ancora dato il consenso per le foto.</p>'}<p class="nota">Solo feste con il consenso del cliente a mostrare le foto.</p></div></div>`;
  }
  if (tab === 'impostazioni') corpo = vImpostazioni();
  return `<div class="testa-vista"><div><h1>X-DISK definitivo</h1><p>Le feste approvate e firmate, e tutto quello che serve per organizzarle e tenere i conti.</p></div></div>
  <nav class="tabs" aria-label="Sezioni">${T.map(([k, t]) => `<a href="#def/${k}" class="${k === tab ? 'on' : ''}">${t}</a>`).join('')}</nav>${corpo}`;
}

/* ---------- Conti ---------- */
function vConti(def){
  const I = IMP(), r = contiAnno(ANNO), ax = contiAnno(ANNO, 'srl');
  ROOT = DB;
  const maxM = Math.max(1, ...r.M.map(x => Math.max(x.entrate, x.uscite + x.spese + x.tasse)));
  const feste = def.filter(c => String(c.festa.data).startsWith(String(ANNO))).map(c => ({c, s:stimaFesta(c)}));
  const lim = I.regime === 'forfettario' ? `<div class="riquadro avviso-box"><h3>Limite del forfettario</h3><div class="obiettivo"><span>Incassi previsti ${eur(r.ent)} su 85.000 €</span><s style="--p:${Math.min(100, r.ent / 850)}%"></s></div>
    <p class="nota">Sopra 85.000 € incassati nell'anno si esce dal forfettario dall'anno dopo; sopra 100.000 € subito. Nel forfettario contano tutti gli incassi, anche la parte che poi pagate ai fornitori, e i costi non si scaricano. Chiedete al commercialista se conviene far fatturare i fornitori direttamente ai clienti.</p></div>` : '';
  return `${selAnno()}<p class="avviso-stime">${AVVISO_STIME}</p>
  ${kpi([[eur(r.ent), 'Entrate previste'], [eur(r.uscite + r.spese), 'Uscite: fornitori, staff, spese'], [eur(r.tasse), 'Tasse e contributi stimati'], [eur(r.soci), 'Ai soci, dopo tasse e reinvestimento']])}
  ${lim}
  <div class="riquadro"><h3>Mese per mese</h3><div class="grafico">${r.M.map((x, i) => `<div class="col-m" title="${MESI[i]}: entrate ${eur(x.entrate)}, uscite e tasse ${eur(x.uscite + x.spese + x.tasse)}"><div class="barre-m"><s class="e" style="height:${x.entrate / maxM * 100}%"></s><s class="u" style="height:${(x.uscite + x.spese + x.tasse) / maxM * 100}%"></s></div><span>${MESI[i]}</span></div>`).join('')}</div>
    <div class="legenda"><span class="ev festa">Entrate</span><span class="ev uscita">Uscite e tasse</span></div>
    <div class="tab-wrap"><table class="tab"><thead><tr><th>Mese</th><th class="n">Entrate</th><th class="n">Già incassato</th><th class="n">Fornitori e staff</th><th class="n">Spese generali</th><th class="n">Tasse da mettere da parte</th><th class="n">Utile dopo tasse</th><th class="n">Resta nell'attività</th><th class="n">Giuliano</th><th class="n">Alba</th><th class="n">In trattativa</th></tr></thead>
    <tbody>${r.M.map((x, i) => `<tr><td>${MESI[i]}</td><td class="n">${eur(x.entrate)}</td><td class="n">${eur(x.incassate)}</td><td class="n">${eur(x.uscite)}</td><td class="n">${eur(x.spese)}</td><td class="n">${eur(x.tasse)}</td><td class="n">${eur(x.dopo)}</td><td class="n">${eur(x.reinv)}</td><td class="n">${eur(x.qG)}</td><td class="n">${eur(x.qA)}</td><td class="n">${x.trattativa ? eur(x.trattativa) : '—'}</td></tr>`).join('')}
    <tr class="totale"><td>Anno</td><td class="n">${eur(r.ent)}</td><td class="n">${eur(r.incassate)}</td><td class="n">${eur(r.uscite)}</td><td class="n">${eur(r.spese)}</td><td class="n">${eur(r.tasse)}</td><td class="n">${eur(r.dopo)}</td><td class="n">${eur(r.reinv)}</td><td class="n">${eur(r.qG)}</td><td class="n">${eur(r.qA)}</td><td class="n">${eur(r.trattativa)}</td></tr></tbody></table></div>
    <p class="nota">Entrate e uscite seguono le date dei pagamenti delle feste confermate. «In trattativa» sono le bozze: non entrano nei totali. Le tasse del mese sono la parte da mettere da parte, non quello che pagate quel mese: le date vere sono nella scheda Commercialista.</p></div>
  <div class="colonne due">
    <div class="riquadro"><h3>Come si divide l'utile dell'anno</h3><div class="totali">
      <div><span>Utile prima delle tasse</span><span>${eur(r.utile)}</span></div>
      ${r.voci.map(([t, v]) => `<div><span>${t}</span><span>${eur(-v)}</span></div>`).join('')}
      ${r.iva ? `<div class="info"><span>IVA da versare (non è un costo: è dello Stato)</span><span>${eur(r.iva)}</span></div>` : ''}
      <div><b>Utile dopo le tasse</b><b>${eur(r.dopo)}</b></div>
      <div><span>Resta nell'attività (${I.reinvest}% ${I.baseReinvest === 'dopo' ? 'dell\'utile dopo le tasse' : 'dell\'utile prima delle tasse'})</span><span>${eur(-r.reinv)}</span></div>
      ${r.ritDiv ? `<div><span>Ritenuta sui dividendi (${I.divRit}%)</span><span>${eur(-r.ritDiv)}</span></div>` : ''}
      <div class="grande"><span>Ai soci</span><span>${eur(r.soci)}</span></div>
      <div><span>Giuliano (${I.quotaG}%)</span><span>${eur(r.qG)} · ${eur(r.qG / 12)} al mese</span></div><div><span>Alba (${I.quotaA}%)</span><span>${eur(r.qA)} · ${eur(r.qA / 12)} al mese</span></div></div>
      ${I.regime !== 'srl' ? '<p class="nota">Con la ditta individuale l\'utile è tutto del titolare: la quota di Alba va regolata in modo corretto (per esempio con una sua partita IVA che vi fattura, oppure con una società). Decidetelo con il commercialista.</p>' : ''}</div>
    <div class="riquadro"><h3>Dividendi ${I.regime === 'srl' ? 'della SRL' : 'se foste una SRL'}</h3><div class="totali">
      <div><span>Utile della società</span><span>${eur(ax.utile)}</span></div>
      <div><span>IRES e IRAP</span><span>${eur(-ax.tasse)}</span></div>
      <div><span>Riserva nell'attività (${I.reinvest}%)</span><span>${eur(-ax.reinv)}</span></div>
      <div><b>Dividendi lordi</b><b>${eur(ax.daDividere)}</b></div>
      <div><span>Ritenuta del ${I.divRit}%</span><span>${eur(-ax.ritDiv)}</span></div>
      <div class="grande"><span>Netto ai soci</span><span>${eur(ax.soci)}</span></div>
      <div><span>Giuliano</span><span>${eur(ax.qG)}</span></div><div><span>Alba</span><span>${eur(ax.qA)}</span></div></div>
      <p class="nota">In una SRL i dividendi si decidono una volta l'anno, dopo l'approvazione del bilancio. Ogni mese i soci possono ricevere un compenso da amministratori, che ha regole e contributi suoi. Senza contare compensi e costi della società (notaio, commercialista, bilancio).</p></div>
  </div>
  <div class="riquadro" style="margin-top:18px"><h3>Le feste dell'anno</h3>${feste.length ? `<div class="tab-wrap"><table class="tab"><thead><tr><th>Festa</th><th>Data</th><th class="n">Prezzo</th><th class="n">Costi</th><th class="n">Tasse stimate</th><th class="n">Utile dopo tasse</th><th>Giudizio</th></tr></thead><tbody>${feste.map(({c, s}) => `<tr class="cliccabile" data-vai="#def/c/${c.id}/conti"><td>${esc(nome(c))}</td><td>${dIt(c.festa.data)}</td><td class="n">${eur(s.ricavo)}</td><td class="n">${eur(s.costi)}</td><td class="n">${eur(s.tasse)}</td><td class="n">${eur(s.dopo)}</td><td><span class="chip ${s.giudizio[0] === 'buono' ? 'verde' : s.giudizio[0] === 'medio' ? 'oro' : ''}">${s.giudizio[1]}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="vuoto">Nessuna festa confermata in questo anno.</p>'}</div>
  <div class="riquadro" style="margin-top:18px"><h3>Spese generali</h3><p class="nota" style="margin-top:0">Quelle che non dipendono da una festa: telefono, sito, pubblicità, commercialista, assicurazione, auto, materiali.</p>${righe('spese', 'Aggiungi una spesa')}</div>`;
}

/* ---------- Commercialista ---------- */
function vCommercialista(){
  const I = IMP(), r = contiAnno(ANNO), L = scadenzeFiscali(ANNO);
  const fissi = I.regime !== 'srl' && I.inpsTipo !== 'separata' ? Math.min(r.inps || 0, +I.inpsFissi || 0) : 0;
  const perc = I.regime === 'forfettario' ? stima(1000, 0).tasse / 10 : r.ent ? Math.max(0, r.tasse - fissi) / r.ent * 100 : 0;
  const conf = REGIMI.map(([k, t]) => [t, contiAnno(ANNO, k, true)]);
  return `${selAnno()}<p class="avviso-stime">${AVVISO_STIME}</p>
  <div class="colonne due-larga">
    <div class="riquadro"><h3>Quanto mettere da parte</h3><p style="margin:0">Regime impostato: <b>${esc(nomeRegime(I.regime))}</b>. <a href="#def/impostazioni">Cambia</a></p>
      <div class="cifra-grande">${pct(perc)}</div><p class="nota" style="margin-top:0">di ogni incasso, da tenere da parte per tasse e contributi${fissi ? `, più i contributi INPS fissi di ${eur(fissi)} l'anno che si pagano in 4 rate anche senza incassi` : ''}. Nel ${ANNO}, in tutto: circa ${eur(r.tasse)} su ${eur(r.ent)} di entrate previste.</p>
      <ul class="lista">${r.voci.map(([t, v]) => `<li><span>${t}</span><b>${eur(v)}</b></li>`).join('')}${r.iva ? `<li><span>IVA da versare</span><b>${eur(r.iva)}</b></li>` : ''}</ul>
      <p class="nota">Le tasse del ${ANNO} si pagano soprattutto nel ${ANNO + 1}: saldo a giugno e acconti a giugno e novembre. Per questo conviene un conto separato dove spostare la quota a ogni incasso.</p></div>
    <div class="riquadro"><h3>Scadenze ${ANNO}</h3><div class="tab-wrap"><table class="tab"><thead><tr><th>Entro</th><th>Cosa</th><th>Codice</th><th class="n">Stima</th><th></th><th>Fatto</th></tr></thead><tbody>${L.map(s => `<tr class="${DB.scadFatte[s.id] ? 'fatta' : ''}"><td>${dIt(s.d)}</td><td>${esc(s.t)}<br><small>${esc(s.cosa)}</small></td><td>${esc(s.cod || '—')}</td><td class="n">${s.imp == null ? '—' : eur(s.imp)}</td><td>${s.k === 'paga' ? `<button type="button" class="btn btn-piccolo" data-az="f24" data-id="${esc(s.id)}">Promemoria F24</button>` : ''}</td><td><input type="checkbox" data-az="scadFatta" data-id="${esc(s.id)}" ${DB.scadFatte[s.id] ? 'checked' : ''} aria-label="Fatto"></td></tr>`).join('')}</tbody></table></div>
      <p class="nota">Le date che cadono di sabato, domenica o in un giorno festivo slittano al primo giorno lavorativo. Proroghe e codici cambiano: verificateli ogni anno. Gli importi «—» li calcola il commercialista.</p></div>
  </div>
  <div class="colonne due">
    <div class="riquadro"><h3>Come si fanno i pagamenti</h3><ol class="passi">
      <li>Con la partita IVA le tasse si pagano con il modello <b>F24 telematico</b>: dall'home banking (voce «F24» o «Pagamento tasse»), dal sito dell'Agenzia delle Entrate con le credenziali SPID, oppure lo invia il commercialista.</li>
      <li>Per ogni scadenza premete «Promemoria F24»: trovate sezione, codice tributo, anno di riferimento e importo stimato, da controllare con il commercialista prima di pagare.</li>
      <li>I contributi INPS fissi si pagano nella sezione INPS dell'F24, con il codice sede e la matricola che trovate nel Cassetto previdenziale INPS.</li>
      <li>Le fatture ai clienti si emettono elettroniche e passano dal Sistema di Interscambio: dal portale Fatture e Corrispettivi o da un programma di fatturazione. Le ricevute della X-DISK non sostituiscono la fattura.</li>
      <li>Tenete ogni quietanza dell'F24: spuntate «Fatto» qui accanto quando avete pagato.</li></ol></div>
    <div class="riquadro"><h3>Confronto tra regimi nel ${ANNO}</h3><div class="tab-wrap"><table class="tab"><thead><tr><th>Regime</th><th class="n">Tasse e contributi</th><th class="n">Ai soci</th></tr></thead><tbody>${conf.map(([t, x]) => `<tr><td>${esc(t)}</td><td class="n">${eur(x.tasse)}</td><td class="n">${eur(x.soci)}</td></tr>`).join('')}</tbody></table></div>
      <p class="nota">Con le stesse feste e gli stessi costi. Serve per capire quando può convenire passare a una società: la scelta va fatta con il commercialista, perché contano anche costi fissi, compensi e requisiti.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn btn-blu" data-az="csv">Scarica entrate e uscite per il commercialista</button><button type="button" class="btn btn-linea" data-az="riepFiscale">Stampa il riepilogo dell'anno</button></div></div>
  </div>`;
}

/* ---------- Documenti e modulistica ---------- */
function vDocumenti(def){
  const l = def.flatMap(c => docDefinitivi(c).map(d => ({...d, c})));
  const opzC = DB.clienti.filter(c => c.stato !== 'perso').map(c => `<option value="${c.id}">${esc(nome(c))} · ${esc(c.festa.tipo)}</option>`).join('');
  const opzF = DB.fornitori.map((f, i) => `<option value="${i}">${esc(f.nome || 'Senza nome')}</option>`).join('');
  return `<h3 class="sezione-t">Documenti definitivi</h3><p class="nota" style="margin:-4px 0 12px">Preventivi firmati, briefing, contratti, scalette e ricevute delle feste confermate. Le bozze restano nella stanza 2.</p>
    <div class="tab-wrap"><table class="tab"><thead><tr><th>Documento</th><th>Cliente</th><th>Festa</th><th></th></tr></thead><tbody>${l.map(d => `<tr><td>${esc(d.nome)}</td><td><a href="#def/c/${d.c.id}">${esc(nome(d.c))}</a></td><td>${esc(d.c.festa.tipo)} · ${dIt(d.c.festa.data)}</td><td><button type="button" class="btn btn-piccolo" data-az="doc" data-d="${d.d}" data-c="${d.c.id}" ${d.i != null ? `data-i="${d.i}"` : ''} ${d.m ? `data-m="${d.m}"` : ''}>Apri</button></td></tr>`).join('') || '<tr><td colspan="4" class="vuoto">Ancora nessun documento definitivo.</td></tr>'}</tbody></table></div>
    <h3 class="sezione-t">Modulistica</h3><p class="nota" style="margin:-4px 0 12px">Ogni modulo esce su carta intestata con logo, dati di Suprema e spazio per timbro e firma. Scegliete un cliente o un fornitore per compilarlo da solo, oppure stampatelo in bianco da compilare a mano. Dalla finestra di stampa scegliete «Salva come PDF» e allegatelo all'email.</p>
    <div class="moduli">${MODULI.map(m => `<div class="modulo"><b>${esc(m.nome)}</b><span>${esc(m.desc)}</span>
      ${m.per === 'cliente' ? `<select data-mod-c="${m.k}" aria-label="Cliente"><option value="">In bianco</option>${opzC}</select>` : m.per === 'fornitore' ? `<select data-mod-f="${m.k}" aria-label="Fornitore"><option value="">In bianco</option>${opzF}</select>${m.anche ? `<select data-mod-c="${m.k}" aria-label="Festa"><option value="">Festa: in bianco</option>${opzC}</select>` : ''}` : ''}
      <div class="modulo-az"><button type="button" class="btn btn-piccolo" data-az="modulo" data-m="${m.k}">Apri e stampa</button><button type="button" class="btn btn-piccolo" data-az="moduloMail" data-m="${m.k}">Prepara l'email</button></div></div>`).join('')}</div>
    <p class="nota">I modelli di contratto e privacy sono una base di partenza: fateli rileggere a un avvocato o al commercialista prima di usarli. La fattura elettronica non si fa qui.</p>
    <h3 class="sezione-t">Registro dei consensi</h3><div class="tab-wrap"><table class="tab"><thead><tr><th>Cliente</th><th>Privacy</th><th>Foto</th><th>Ricorrenze</th><th>Novità</th><th>Recensione</th><th>Data</th></tr></thead><tbody>${DB.clienti.filter(c => c.consensi && Object.keys(c.consensi).length).map(c => { const k = c.consensi, s = v => v ? 'Sì' : 'No'; return `<tr class="cliccabile" data-vai="${linkCli(c)}"><td>${esc(nome(c))}</td><td>${s(k.privacy)}</td><td>${s(k.foto)}</td><td>${s(k.ricorrenze)}</td><td>${s(k.marketing)}</td><td>${s(c.dopo?.pubblica)}</td><td>${dIt(k.dataConsensi || k.privacyData)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="vuoto">I consensi si registrano alla firma del preventivo e nella scheda di ogni festa.</td></tr>'}</tbody></table></div>`;
}

/* ---------- Impostazioni ---------- */
function vImpostazioni(){
  ROOT = DB; const I = IMP();
  const profilo = `<h3 class="sezione-t">Chi sta usando la X-DISK</h3><div class="campi">${campo('impostazioni.profilo', 'Profilo', {sel:['Giuliano', 'Alba', 'Staff'], r:'render'})}</div><p class="nota">Con il profilo Staff spariscono conti, tasse e margini. È una comodità, non una protezione: l'accesso con codice per lo staff arriva con la X-DISK online.</p>`;
  if (staff()) return profilo;
  return `${profilo}
  <h3 class="sezione-t">Regime fiscale e aliquote</h3><p class="avviso-stime">Valori di partenza da far confermare al commercialista: cambiateli e tutti i conti si aggiornano.</p>
  <div class="campi">${campo('impostazioni.regime', 'Regime', {sel:REGIMI, r:'render'})}${campo('impostazioni.annoInizio', 'Anno di inizio con questo regime', {type:'number'})}
  ${I.regime === 'forfettario' ? campo('impostazioni.coeff', 'Coefficiente di redditività % (67 per le attività con codice ATECO 82.30)', {type:'number'}) + campo('impostazioni.aliqSost', 'Imposta sostitutiva % (5 per i primi 5 anni se ne avete i requisiti, poi 15)', {type:'number'}) : ''}
  ${I.regime === 'ordinario' ? campo('impostazioni.irpefAdd', 'Addizionali regionale e comunale % (stima)', {type:'number'}) : ''}
  ${I.regime === 'srl' ? campo('impostazioni.ires', 'IRES %', {type:'number'}) + campo('impostazioni.irap', 'IRAP %', {type:'number'}) : ''}
  ${I.regime !== 'srl' ? campo('impostazioni.inpsTipo', 'Gestione INPS', {sel:[['commercianti', 'Commercianti (con contributi fissi)'], ['separata', 'Gestione separata']]}) + campo('impostazioni.inpsPerc', 'Contributi INPS % ' + (I.inpsTipo === 'separata' ? '(circa 26)' : 'oltre il minimale (circa 24)'), {type:'number'}) + (I.inpsTipo !== 'separata' ? campo('impostazioni.inpsFissi', 'Contributi INPS fissi all\'anno € (riduzione del 35% possibile nel forfettario)', {type:'number'}) : '') : ''}
  ${I.regime !== 'forfettario' ? campo('impostazioni.ivaPerc', 'IVA %', {type:'number'}) + campo('impostazioni.ivaPeriodo', 'Liquidazione IVA', {sel:['mensile', 'trimestrale']}) : ''}
  ${campo('impostazioni.divRit', 'Ritenuta sui dividendi % (SRL)', {type:'number'})}</div>
  <h3 class="sezione-t">Dati dell'anno scorso dalla dichiarazione</h3><p class="nota" style="margin-top:-4px">Servono per saldo e acconti. Se li lasciate vuoti, la X-DISK li stima dai dati che ha.</p>
  <div class="campi">${campo('impostazioni.impostaPrec', `${I.regime === 'srl' ? 'IRES' : I.regime === 'ordinario' ? 'IRPEF' : 'Imposta sostitutiva'} ${new Date().getFullYear() - 1} €`, {type:'number'})}${I.regime === 'srl' ? campo('impostazioni.irapPrec', `IRAP ${new Date().getFullYear() - 1} €`, {type:'number'}) : campo('impostazioni.inpsPrec', `INPS oltre il minimale ${new Date().getFullYear() - 1} €`, {type:'number'})}</div>
  <h3 class="sezione-t">Soci e divisione dell'utile</h3><div class="campi">${campo('impostazioni.reinvest', 'Quota che resta nell\'attività %', {type:'number'})}${campo('impostazioni.baseReinvest', 'Calcolata su', {sel:[['prima', 'utile prima delle tasse'], ['dopo', 'utile dopo le tasse']]})}${campo('impostazioni.quotaG', 'Quota Giuliano %', {type:'number'})}${campo('impostazioni.quotaA', 'Quota Alba %', {type:'number'})}${campo('impostazioni.sogliaBuona', 'Una festa «conviene» sopra questo margine dopo le tasse %', {type:'number'})}${campo('impostazioni.sogliaBassa', '«Da valutare» sopra questo margine %', {type:'number'})}</div>
  <h3 class="sezione-t">Listino</h3><p class="nota" style="margin-top:-4px">Prezzi al cliente e vostri costi di partenza. Il preventivo presunto della videochiamata li usa da soli. Sono cifre di esempio: mettete le vostre.</p>${righe('listino', 'Aggiungi un servizio')}
  <h3 class="sezione-t">Carta punti e regalo benessere</h3><div class="campi">${campo('impostazioni.euroPunto', 'Euro per un punto', {type:'number'})}${campo('impostazioni.valorePunto', 'Come si usano i punti (quando lo decidete)', {ph:'Es. 100 punti = 50 € di sconto sulla festa successiva'})}${campo('impostazioni.benessereSconto', 'Sconto benessere %', {type:'number'})}${campo('impostazioni.benesserePartner', 'Partner benessere', {ph:'Es. nome del centro benessere'})}${campo('impostazioni.benessereCosto', 'Quanto costa a voi ogni regalo €', {type:'number'})}</div>
  <h3 class="sezione-t">Obiettivi dell'anno</h3><div class="campi">${campo('impostazioni.obFeste', 'Feste confermate', {type:'number'})}${campo('impostazioni.obIncasso', 'Incassato €', {type:'number'})}</div>
  <h3 class="sezione-t">Pagamenti e documenti</h3><div class="campi">${campo('impostazioni.iban', 'IBAN per i bonifici dei clienti (compare su contratti e preventivi)', {pieno:true})}</div>
  <div style="margin-top:10px"><span class="nota">Immagine del timbro (facoltativa, compare nello spazio timbro dei documenti)</span><div class="timbro-carica">${I.timbroImg ? `<img src="${I.timbroImg}" alt="Timbro"><button type="button" class="btn btn-piccolo" data-az="togliTimbro">Togli</button>` : ''}<label class="btn btn-piccolo">Carica il timbro<input type="file" accept="image/*" data-timbro hidden></label></div></div>
  <h3 class="sezione-t">Collegamenti Tally</h3><p class="nota" style="margin-top:-4px">Incollate i link dei moduli Tally quando li creiamo insieme. Per ora sono solo un promemoria: il collegamento automatico arriva con la X-DISK online.</p>
  <div class="campi">${campo('impostazioni.tallyPreventivo', 'Modulo richiesta preventivo', {type:'url', ph:'https://tally.so/r/...'})}${campo('impostazioni.tallyCaffe', 'Modulo caffè in videochiamata', {type:'url', ph:'https://tally.so/r/...'})}${campo('impostazioni.tallyCandidatura', 'Modulo lavora con noi', {type:'url', ph:'https://tally.so/r/...'})}</div>`;
}

/* ---------- Scheda di una festa confermata ---------- */
function vCliente(c, tab){
  ROOT = c; briciole([['#def', 'X-DISK definitivo'], ['#def/clienti', 'Clienti'], ['', nome(c)]]);
  c.materiali ||= []; c.contatti ||= []; c.sopralluogo ||= {}; c.benessere ||= {stato:'Da proporre'}; c.consensi ||= {}; c.diarioFoto ||= [];
  const tutte = [['riepilogo','Riepilogo'],['point','Point e richieste'],['checklist','Checklist'],['scaletta','Scaletta'],['fornitori','Fornitori'],['ospiti','Ospiti e tavoli'],['pagamenti','Pagamenti'],['staff','Staff e materiali'],['documenti','Documenti'],['conti','Conti della festa'],['sopralluogo','Sopralluogo'],['giorno','Il giorno della festa'],['dopo','Dopo la festa']];
  const T = staff() ? tutte.filter(t => t[0] !== 'conti') : tutte;
  if (!T.some(t => t[0] === tab)) tab = 'riepilogo';
  const I = IMP(), pu = puntiCliente(c);
  let corpo = '';
  if (tab === 'riepilogo') corpo = `<div class="pin-box"><div><span style="font-size:14px;opacity:.8">PIN dell'area clienti</span><br><b>${esc(c.pin)}</b></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-oro" data-az="copiaPoint">Copia il messaggio con link e PIN</button>${c.cliente.tel ? `<a class="btn btn-filo" href="${wa(c.cliente.tel, msgPoint(c))}" target="_blank" rel="noopener">Manda su WhatsApp</a>` : ''}<a class="btn btn-filo" href="#def/c/${c.id}/point">Point e richieste${richiesteDi(c.pin).filter(r => r.stato === 'Nuova').length ? ' (' + richiesteDi(c.pin).filter(r => r.stato === 'Nuova').length + ' nuove)' : ''}</a></div></div>
    <h3 class="sezione-t" style="margin-top:22px">Aggiorna l'area del cliente</h3>
    <div class="campi">${campo('passo', 'A che punto siamo', {sel:[['1','Briefing in corso'],['2','Preventivo in corso'],['3','Organizzazione in corso'],['4','Il grande giorno è vicino'],['5','Festa conclusa']]})}${campo('planner', 'Event planner', {sel:PLANNER_SEL})}
    <label class="campo pieno"><span>Scrivete un aggiornamento per il cliente</span><textarea id="nuovoAgg" rows="2" placeholder="Es. Il fiorista ha confermato le peonie bianche"></textarea></label></div>
    <div style="margin-top:10px"><button type="button" class="btn btn-blu" data-az="pubblicaAgg">Pubblica nell'area clienti</button></div>
    ${(c.agg || []).length ? `<ul class="storia" style="margin-top:14px">${c.agg.map((a, i) => `<li><time>${dIt(a.data)}</time><span style="flex:1">${esc(a.testo)}</span><button type="button" class="x-riga" data-az="togliAgg" data-i="${i}" aria-label="Togli l'aggiornamento">×</button></li>`).join('')}</ul>` : ''}
    <div class="colonne due" style="margin-top:22px">
      <div class="riquadro"><h3>Carta punti</h3><p class="cifra-grande" style="margin:0">${pu.anno}</p><p class="nota" style="margin-top:0">punti nel ${new Date().getFullYear()}, su ${pu.previsti} a festa saldata (uno ogni ${I.euroPunto} € pagati).${I.valorePunto ? ' ' + esc(I.valorePunto) + '.' : ''} Il cliente li vede nella sua area.</p></div>
      <div class="riquadro"><h3>Regalo benessere</h3><div class="campi">${campo('benessere.stato', 'Stato', {sel:['Da proporre', 'Proposto', 'Accettato', 'Usato', 'Non interessa']})}${campo('benessere.data', 'Quando', {type:'date'})}${campo('benessere.partner', 'Presso', {ph:I.benesserePartner || 'Partner da definire'})}${staff() ? '' : campo('benessere.costo', 'Costo per noi €', {type:'number'})}</div><p class="nota">Sconto del ${I.benessereSconto}% compreso in ogni pacchetto.</p></div>
    </div>
    <h3 class="sezione-t">Consensi del cliente</h3><div style="display:grid;gap:8px">${spunta('consensi.privacy', 'Ha ricevuto l\'informativa privacy')}${spunta('consensi.foto', 'Possiamo mostrare le foto della festa')}${spunta('consensi.ricorrenze', 'Possiamo scrivere per gli anniversari')}${spunta('consensi.marketing', 'Possiamo mandare novità e offerte')}${spunta('consensi.allergie', 'Ci autorizza a trattare le allergie degli ospiti e a passarle al catering')}</div>${campo('consensi.dataConsensi', 'Data dei consensi', {type:'date'})}
    <h3 class="sezione-t">Dati</h3><div class="campi">${campo('cliente.nome', 'Nome o nomi')}${campo('cliente.tel', 'Telefono / WhatsApp', {type:'tel'})}${campo('cliente.email', 'Email', {type:'email'})}${campo('cliente.cf', 'Codice fiscale o P. IVA')}${campo('cliente.indirizzo', 'Indirizzo', {pieno:true})}${campo('cliente.fatturazione', 'Dati per la fattura elettronica', {pieno:true})}${campo('festa.tipo', 'Tipo di festa', {sel:TIPI})}${campo('festa.data', 'Data', {type:'date'})}${campo('festa.ospiti', 'Ospiti', {type:'number'})}${campo('festa.locNome', 'Location')}</div>
    <h3 class="sezione-t">Storia della scheda</h3><ul class="storia">${(c.storia || []).map(s => `<li><time>${quando(s.t)}</time><span>${esc(s.testo)}</span></li>`).join('')}</ul>`;
  if (tab === 'point') corpo = vPointCliente(c);
  if (tab === 'checklist') { const f = c.checklist.filter(x => x.ok).length; corpo = `<p class="nota" style="margin:0 0 12px">Creata da sola per ${esc(c.festa.tipo.toLowerCase())}, con le date calcolate dalla data della festa: ${f} su ${c.checklist.length} fatte. Le scadenze compaiono nel calendario e nel punto del mattino.</p>${righe('checklist', 'Aggiungi un compito')}`; }
  if (tab === 'scaletta') corpo = `${righe('scaletta', 'Aggiungi un momento')}<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-linea" data-az="doc" data-d="scaletta">Vedi e stampa</button><button type="button" class="btn btn-linea" data-az="copiaScaletta">Copia la scaletta per i fornitori</button></div><p class="nota">La scaletta compare anche nell'area del cliente.</p>`;
  if (tab === 'fornitori') corpo = `${righe('fornEv', 'Aggiungi un fornitore')}<p class="nota">«Ordine» prepara il messaggio WhatsApp con data, ospiti, location e scaletta. «Incarico» apre la lettera d'incarico da firmare. Il voto dopo la festa aggiorna la <a href="#def/fornitori">rubrica</a>.</p>`;
  if (tab === 'ospiti') {
    const o = c.ospiti, n = k => o.filter(x => x.conf === k).length;
    const menu = o.reduce((m, x) => (x.conf !== 'No' && (m[x.menu || 'Standard'] = (m[x.menu || 'Standard'] || 0) + 1), m), {});
    const tav = tavoli(c);
    corpo = `${kpi([[o.length, 'Invitati'], [n('Sì'), 'Confermati'], [n('In attesa'), 'In attesa'], [n('No'), 'Non vengono']])}
    ${righe('ospiti', 'Aggiungi un ospite')}<p class="nota">«Invito» prepara un messaggio WhatsApp con la richiesta di conferma: segnate qui la risposta.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button type="button" class="btn btn-linea" data-az="doc" data-d="segnaposto">Stampa i segnaposto</button><button type="button" class="btn btn-linea" data-az="doc" data-d="tableau">Stampa il tableau</button><button type="button" class="btn btn-linea" data-az="doc" data-d="menu">Menù e allergie per il catering</button></div>
    <div class="colonne due-larga"><div class="riquadro"><h3>Menù e allergie</h3><ul class="lista">${Object.entries(menu).map(([k, v]) => `<li><span>${esc(k)}</span><b>${v}</b></li>`).join('') || '<li class="vuoto">—</li>'}</ul>${o.filter(x => x.allergie).length ? `<h4 style="margin:14px 0 6px">Allergie</h4><ul class="lista">${o.filter(x => x.allergie).map(x => `<li><span>${esc(x.nome)}</span><span>${esc(x.allergie)}</span></li>`).join('')}</ul>` : ''}</div>
    <div class="riquadro"><h3>Piantina dei tavoli</h3>${Object.keys(tav).length ? `<div class="tavoli">${Object.entries(tav).map(([t, l]) => `<div class="tavolo"><b>Tavolo ${esc(t)}</b>${l.map(x => esc(x.nome)).join('<br>')}</div>`).join('')}</div>` : '<p class="vuoto">Assegnate un numero di tavolo agli ospiti per vedere la piantina.</p>'}</div></div>`;
  }
  if (tab === 'pagamenti') { const tp = c.docs ? totPrev(c).tot : 0, pag = somma(c.pagamenti.filter(p => p.pagato), p => p.importo); corpo = `${kpi([[eur(tp), 'Totale preventivo'], [eur(pag), 'Incassato'], [eur(tp - pag), 'Da incassare'], [c.pagamenti.filter(p => !p.pagato && p.data && p.data < oggiISO()).length, 'Scaduti']])}${righe('pagamenti', 'Aggiungi un pagamento')}<p class="nota">Spuntate «Pagato» e la ricevuta compare tra i documenti; i punti del cliente si aggiornano. «Promemoria» prepara un messaggio gentile.${I.iban ? ' IBAN sui documenti: ' + esc(I.iban) : ' Inserite l\'IBAN nelle impostazioni per mostrarlo sui documenti.'}</p>`; }
  if (tab === 'staff') corpo = `<h3 class="sezione-t">Staff</h3>${righe('staff', 'Aggiungi una persona')}<p class="nota">Turni del giorno della festa. I costi finiscono nei conti. Per chi lavora occasionalmente c'è la ricevuta di prestazione occasionale nella modulistica.</p>
    <h3 class="sezione-t">Materiali da portare</h3>${righe('materiali', 'Aggiungi un materiale')}<p class="nota">I nomi arrivano dal <a href="#def/fornitori">magazzino</a>.</p>`;
  if (tab === 'documenti') { const mods = MODULI.filter(m => m.per === 'cliente');
    corpo = `<ul class="lista">${docDefinitivi(c).map(d => `<li><span>${esc(d.nome)}</span><button type="button" class="btn btn-piccolo" data-az="doc" data-d="${d.d}" ${d.i != null ? `data-i="${d.i}"` : ''} ${d.m ? `data-m="${d.m}"` : ''}>Apri</button></li>`).join('')}</ul><p class="nota">Gli stessi documenti risultano «PDF pronto» nell'area del cliente.</p>
    <h3 class="sezione-t">Moduli già compilati per questa festa</h3><div class="moduli piccoli">${mods.map(m => `<button type="button" class="modulo" data-az="doc" data-d="mod" data-m="${m.k}"><b>${esc(m.nome)}</b><span>${esc(m.desc)}</span></button>`).join('')}</div>
    ${(c.fornEv || []).length ? `<h3 class="sezione-t">Lettere d'incarico ai fornitori</h3><ul class="lista">${c.fornEv.map((f, i) => `<li><span>${esc(f.cat)}${f.nome ? ' · ' + esc(f.nome) : ''}</span><button type="button" class="btn btn-piccolo" data-az="incarico" data-i="${i}">Apri</button></li>`).join('')}</ul>` : ''}`; }
  if (tab === 'conti') { const s = stimaFesta(c);
    corpo = `<div class="colonne due-larga" style="margin-top:0"><div>${boxStima(s, 'Conti della festa')}</div><div class="riquadro"><h3>Da dove arrivano i costi</h3><div class="totali"><div><span>Fornitori</span><span>${eur(s.costiDett.fornitori)}</span></div><div><span>Staff</span><span>${eur(s.costiDett.staff)}</span></div><div><span>Altri costi e regalo benessere</span><span>${eur(s.costiDett.altri)}</span></div></div>${s.costiDett.stimati ? '<p class="nota">Alcuni fornitori non hanno ancora un costo: la stima migliora man mano che li confermate.</p>' : ''}
    <h3 class="sezione-t">Altri costi</h3>${righe('costiExtra', 'Aggiungi un costo')}</div></div><p class="avviso-stime">${AVVISO_STIME}</p>`; }
  if (tab === 'sopralluogo') corpo = `<div class="campi">${campo('sopralluogo.data', 'Data del sopralluogo', {type:'date'})}${campo('sopralluogo.con', 'Con chi', {ph:'Es. referente della villa'})}${campo('sopralluogo.accesso', 'Accesso e scarico merci', {area:true})}${campo('sopralluogo.parcheggio', 'Parcheggio per ospiti e fornitori', {area:true})}${campo('sopralluogo.corrente', 'Prese e corrente (per luci, musica, catering)', {area:true})}${campo('sopralluogo.cucina', 'Cucina o spazio per il catering', {area:true})}${campo('sopralluogo.spazi', 'Spazi e misure (sala, giardino, palco, angolo palloncini)', {area:true})}${campo('sopralluogo.bagni', 'Bagni e accessibilità', {area:true})}${campo('sopralluogo.orari', 'Orari di montaggio, inizio e fine, musica', {area:true})}${campo('sopralluogo.vincoli', 'Regole della location (fiamme libere, coriandoli, palloncini)', {area:true})}${campo('sopralluogo.note', 'Altre note', {area:true, pieno:true, mic:true})}</div>
    <h3 class="sezione-t">Foto del sopralluogo</h3>${grigliaFoto('sopralluogoFoto', c.sopralluogoFoto)}<div style="margin-top:12px"><button type="button" class="btn btn-linea" data-az="doc" data-d="mod" data-m="sopralluogo">Stampa la scheda di sopralluogo</button></div>`;
  if (tab === 'giorno') { const ora = new Date().toTimeString().slice(0, 5), oggi = c.festa.data === oggiISO();
    const fz = (c.fornEv || []).map(f => ({...f, tel:DB.fornitori.find(x => x.nome && x.nome === f.nome)?.tel || ''}));
    corpo = `<div class="giorno-testa"><b>${oggi ? 'È oggi!' : c.festa.data > oggiISO() ? 'Mancano ' + Math.ceil((new Date(c.festa.data) - new Date(oggiISO())) / 864e5) + ' giorni' : 'Festa passata'}</b><span>${dLungo(c.festa.data)}${c.festa.locNome ? ' · ' + esc(c.festa.locNome) : ''}</span></div>
    <div class="colonne due"><div class="riquadro"><h3>Scaletta</h3><ul class="scaletta-giorno">${(c.scaletta || []).filter(r => r.cosa).map(r => `<li class="${oggi && r.ora && r.ora <= ora ? 'passato' : ''}"><time>${esc(r.ora || '--:--')}</time><span>${esc(r.cosa)}${r.chi ? `<small>${esc(r.chi)}</small>` : ''}</span></li>`).join('') || '<li class="vuoto">Scaletta vuota.</li>'}</ul></div>
    <div class="riquadro"><h3>Fornitori</h3><ul class="lista">${fz.map(f => `<li><span>${esc(f.cat)}${f.nome ? ' · ' + esc(f.nome) : ''}</span>${f.tel ? `<a class="btn btn-piccolo" href="tel:${esc(f.tel)}">Chiama</a>` : `<span class="chip">${esc(f.stato)}</span>`}</li>`).join('') || '<li class="vuoto">—</li>'}</ul></div></div>
    <h3 class="sezione-t">Contatti di emergenza</h3>${righe('contatti', 'Aggiungi un contatto')}
    <h3 class="sezione-t">Diario della festa</h3>${campo('diario', 'Cosa succede, cosa ricordare, cosa migliorare', {area:true, rows:5, pieno:true, mic:true})}${grigliaFoto('diarioFoto', c.diarioFoto)}`; }
  if (tab === 'dopo') corpo = `<h3 class="sezione-t">Questionario di gradimento</h3><p class="nota" style="margin:-4px 0 10px">Mandatelo qualche giorno dopo la festa.</p><button type="button" class="btn btn-linea" data-az="questionario">Prepara il messaggio su WhatsApp</button>
    <div class="campi" style="margin-top:14px">${campo('dopo.voto', 'Voto del cliente', {sel:['','1','2','3','4','5']})}${campo('dopo.commento', 'Cosa ci hanno scritto', {area:true, pieno:true})}</div>
    <div style="margin-top:10px">${spunta('dopo.pubblica', 'Il cliente ci autorizza a pubblicare il commento come recensione, con il nome che sceglie')}</div>
    ${c.dopo.pubblica && c.dopo.commento ? `<div class="riquadro" style="margin-top:12px"><h3>Recensione pronta</h3><p style="font-family:var(--serif);font-size:20px;margin:0">«${esc(c.dopo.commento)}»</p>${campo('dopo.firmaRec', 'Firma della recensione', {ph:'Es. Sofia e Marco, matrimonio a Roma'})}</div>` : ''}
    <h3 class="sezione-t">Voto ai fornitori</h3><p class="nota" style="margin-top:-4px">Dalla scheda <a href="#def/c/${c.id}/fornitori">Fornitori</a>, colonna «Voto dopo la festa».</p>
    <h3 class="sezione-t">Galleria privata delle foto</h3>${campo('dopo.galleria', "Link all'album delle foto (Google Foto, Drive)", {type:'url', ph:'https://', pieno:true})}<p class="nota">Il link compare nell'area del cliente, visibile solo con il suo PIN.</p>`;
  return `<div class="testa-vista"><div><h1>${esc(nome(c))}</h1><p>${esc(c.festa.tipo)} · ${dLungo(c.festa.data)}${c.festa.ospiti ? ' · ' + c.festa.ospiti + ' ospiti' : ''} · PIN ${esc(c.pin)}</p></div>${c.esempio ? '<span class="chip esempio">Esempio</span>' : ''}</div>
  <nav class="tabs" aria-label="Sezioni della festa">${T.map(([k, t]) => `<a href="#def/c/${c.id}/${k}" class="${k === tab ? 'on' : ''}">${t}</a>`).join('')}</nav>
  <div class="foglio-lavoro">${corpo}</div>`;
}
const tavoli = c => c.ospiti.filter(x => x.tavolo && x.conf !== 'No').sort((a, b) => a.tavolo - b.tavolo).reduce((m, x) => ((m[x.tavolo] ||= []).push(x), m), {});
