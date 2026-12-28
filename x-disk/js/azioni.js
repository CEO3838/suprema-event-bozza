/* X-DISK · navigazione, pulsanti, dati di esempio */
let timer = null, REC = null;
const rotta = () => { const [v = '', a = '', b = '', c = ''] = decodeURIComponent(location.hash.slice(1)).split('/'); return {v, a, b, c}; };
function briciole(parti){ $('briciole').innerHTML = [['#', 'Le tre stanze'], ...parti].map(([h, t], i, arr) => i === arr.length - 1 ? `<span>${esc(t)}</span>` : `<a href="${h}">${esc(t)}</a><span class="sep">›</span>`).join(''); }
function render(){
  const {v, a, b, c} = rotta();
  if (timer && !(v === 'call' && a)) fermaTimer();
  if (REC) { REC.stop(); REC = null; }
  const s = trova(a)?.stato;
  let html;
  if (v === 'call' && a && (s === 'call' || s === 'perso')) html = vCall(trova(a), b || 'cliente');
  else if (v === 'call') html = vElenco('call');
  else if (v === 'bozze' && a && s === 'bozza') html = vBozza(trova(a), b || 'preventivo');
  else if (v === 'bozze') html = vElenco('bozza');
  else if (v === 'def' && a === 'c' && trova(b)?.stato === 'definitivo') html = vCliente(trova(b), c || 'riepilogo');
  else if (v === 'def') html = vDef(a || 'panoramica');
  else html = vHome();
  $('vista').innerHTML = html;
  dopoRender();
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
function fermaTimer(){ clearInterval(timer); timer = null; }
function dopoRender(){
  const imp = $('importa');
  if (imp) imp.onchange = async () => {
    const f = imp.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!Array.isArray(d.clienti)) throw 0; DB = d; normalizza(); salva(); DB.clienti.filter(c => c.stato === 'definitivo').forEach(syncArea); avviso('Copia ripristinata'); render(); }
    catch { avviso('Questo file non è una copia della X-DISK'); }
  };
  if ($('firma')) attivaFirma();
  aggiornaTot();
}

/* ================= Azioni ================= */
function segnaDoc(c, s){ const p = c.docs.preventivo; if (STATI_DOC.indexOf(s) > STATI_DOC.indexOf(p.stato)) { p.stato = s; p.storia.push({t:Date.now(), s}); storia(c, 'Preventivo: ' + s.toLowerCase()); } }
async function copia(t){ try { await navigator.clipboard.writeText(t); avviso('Copiato'); } catch { prompt('Copiate da qui:', t); } }
function testoScaletta(c){ return `Scaletta ${c.festa.tipo} ${nome(c)}, ${dLungo(c.festa.data)}${c.festa.locNome ? ', ' + c.festa.locNome : ''}:\n` + (c.scaletta || []).filter(r => r.cosa).map(r => `${r.ora || '--:--'}  ${r.cosa}${r.chi ? ' (' + r.chi + ')' : ''}`).join('\n'); }
const apri = u => { if (!open(u, '_blank')) location.href = u; };
function sceltaModulo(m){
  const vc = document.querySelector(`[data-mod-c="${m}"]`)?.value, vf = document.querySelector(`[data-mod-f="${m}"]`)?.value;
  const c = vc ? trova(vc) : null, f = vf !== undefined && vf !== '' ? DB.fornitori[+vf] : null;
  return {c, f, fe:c && f ? (c.fornEv || []).find(x => x.nome === f.nome) : null};
}
function daTally(testo){
  const c = nuovoCliente(); c.cliente.fonte = 'Sito web'; const extra = [];
  testo.split(/\n/).forEach(r => {
    const m = r.match(/^\s*([^:]{2,40}):\s*(.+)$/); if (!m) { if (r.trim()) extra.push(r.trim()); return; }
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (/nome/.test(k) && !c.cliente.nome) c.cliente.nome = v;
    else if (/telefono|cellulare|whatsapp/.test(k)) c.cliente.tel = v;
    else if (/mail/.test(k)) c.cliente.email = v;
    else if (/tipo|occasione|evento|festa/.test(k)) c.festa.tipo = TIPI.find(t => v.toLowerCase().includes(t.toLowerCase().split(' ')[0])) || 'Altro';
    else if (/data|quando/.test(k)) { const d = v.match(/(\d{4})-(\d{2})-(\d{2})/) || v.match(/(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/); c.festa.data = d ? (d[1].length === 4 ? `${d[1]}-${d[2]}-${d[3]}` : `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`) : ''; if (!d) extra.push(r.trim()); }
    else if (/ospiti|persone|invitati/.test(k)) c.festa.ospiti = parseInt(v) || '';
    else if (/zona|citt|dove|luogo/.test(k)) c.festa.zona = v;
    else if (/budget|spesa/.test(k)) c.budget.note = v;
    else extra.push(r.trim());
  });
  c.appunti.testo = extra.join('\n'); storia(c, 'Scheda creata da una richiesta del sito'); salva(); return c;
}

document.addEventListener('click', e => {
  const tr = e.target.closest('tr[data-vai]'); if (tr && !e.target.closest('a,button,input,select')) { location.hash = tr.dataset.vai; return; }
  const add = e.target.closest('[data-add]');
  if (add) { const p = add.dataset.add, l = getP(ROOT, p) || []; const cols = COLS[p.split('.').at(-1)]; const r = {}; cols.forEach(c => { if (!c.calc && !c.az) r[c.k] = c.d ?? (c.sel ? c.sel[0] : c.t === 'chk' ? false : ''); }); l.push(r); setP(ROOT, p, l); salva(); if (ROOT.stato === 'definitivo') syncArea(ROOT); render(); return; }
  const rm = e.target.closest('[data-rm]');
  if (rm) { getP(ROOT, rm.dataset.rm).splice(+rm.dataset.i, 1); salva(); if (ROOT.stato === 'definitivo') syncArea(ROOT); render(); return; }
  const b = e.target.closest('[data-az]'); if (!b) return;
  const c = ROOT && ROOT.id ? ROOT : null;
  switch (b.dataset.az) {
    case 'nuovaCall': { e.preventDefault(); const n = nuovoCliente(); SCHERMO = {modo:'sito', url:'../index.html', chiave:'inizio'}; location.hash = `#call/${n.id}/cliente`; break; }
    case 'timer': if (timer) { fermaTimer(); salva(); } else { timer = setInterval(() => { c.durata = (c.durata || 0) + 1; const t = $('tempo'); if (t) t.textContent = mm(c.durata); if (c.durata % 15 === 0) salva(); }, 1000); }
      $('timerBox').classList.toggle('va', !!timer); b.textContent = timer ? 'Pausa' : 'Avvia'; break;
    case 'stile': case 'colore': { const k = b.dataset.az === 'stile' ? 's' : 'c', n = b.dataset.n, l = c.stile[k]; c.stile[k] = l.includes(n) ? l.filter(x => x !== n) : [...l, n]; salva(); b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); break; }
    case 'modo': SCHERMO.modo = b.dataset.m; if (b.dataset.m === 'doc') { SCHERMO.url = '../documenti/index.html#briefing'; SCHERMO.chiave = 'briefing'; } if (b.dataset.m === 'sito') { SCHERMO.url = '../index.html'; SCHERMO.chiave = 'inizio'; } render(); if (b.dataset.m === 'prev' && innerWidth < 1100) $('schermo')?.scrollIntoView({behavior:'smooth'}); break;
    case 'vai': SCHERMO.url = b.dataset.u; SCHERMO.chiave = b.dataset.k; { const f = $('ifr'); if (f) { f.src = 'about:blank'; setTimeout(() => f.src = b.dataset.u, 30); } } document.querySelectorAll('.vai button').forEach(x => x.classList.toggle('on', x === b)); break;
    case 'aggRiep': render(); break;
    case 'intero': { const s = $('schermo'); (s.requestFullscreen ? s.requestFullscreen() : Promise.reject()).catch(() => avviso('Lo schermo intero non è disponibile qui: usate «Apri in una finestra».')); break; }
    case 'finestra': { const w = open(SCHERMO.url, 'xdisk-schermo', 'width=1280,height=820'); if (!w) avviso('Il browser ha bloccato la finestra: permettete i popup per questo sito.'); break; }
    case 'eliminaCall': conferma(b, 'Tocca di nuovo per eliminare', () => { DB.clienti = DB.clienti.filter(x => x !== c); salva(); location.hash = '#call'; avviso('Scheda eliminata'); }); break;
    case 'aBozza': if (!c.cliente.nome.trim()) { avviso('Scrivete prima il nome del cliente'); location.hash = `#call/${c.id}/cliente`; break; }
      conferma(b, 'Tocca di nuovo per trasferire', () => { fermaTimer(); c.stato = 'bozza'; c.docs ||= creaDocs(c); c.appr ||= {budget:false, firma:null}; c.scalettaProp ||= c.scalettaDes.map(r => ({...r})); storia(c, 'Trasferita in bozza di approvazione'); salva(); location.hash = `#bozze/${c.id}`; avviso('Trasferita nelle bozze'); }); break;
    case 'tornaCall': e.preventDefault(); conferma(b, 'Tocca di nuovo: torna in videochiamata', () => { c.stato = 'call'; storia(c, 'Riportata in videochiamata (bozze conservate)'); salva(); location.hash = `#call/${c.id}`; }); break;
    case 'doc': { const cc = b.dataset.c ? trova(b.dataset.c) : c; apriDoc(cc, b.dataset.d, b.dataset.i != null ? +b.dataset.i : undefined, b.dataset.m); break; }
    case 'inviaWa': { const t = totPrev(c); apri(wa(c.cliente.tel, `Ciao ${nome(c)}, come promesso vi mandiamo il preventivo n. ${c.docs.preventivo.numero} per ${c.festa.tipo.toLowerCase()} del ${dLungo(c.festa.data)}: ${eur(t.tot)}${t.sc ? `, con lo sconto riservato del ${pct(t.sc)}` : ''}. Vi alleghiamo il PDF. Per qualsiasi dubbio siamo qui!`)); segnaDoc(c, 'Inviato'); salva(); render(); break; }
    case 'inviaMail': { const t = totPrev(c); location.href = `mailto:${encodeURIComponent(c.cliente.email || '')}?subject=${encodeURIComponent('Preventivo Suprema Event n. ' + c.docs.preventivo.numero)}&body=${encodeURIComponent(`Ciao ${nome(c)},\n\nvi mandiamo il preventivo per ${c.festa.tipo.toLowerCase()} del ${dLungo(c.festa.data)}: ${eur(t.tot)}. Trovate il PDF in allegato.\n\nA presto,\nSuprema Event`)}`; segnaDoc(c, 'Inviato'); salva(); setTimeout(render, 300); break; }
    case 'inviaPres': { const t = totDi(c.presunto); apri(wa(c.cliente.tel, `Ciao ${nome(c)}, grazie per la chiacchierata! Come d'accordo, il preventivo presunto per ${c.festa.tipo.toLowerCase()} del ${dLungo(c.festa.data)} è di ${eur(t.imp)}${t.sc ? `, con lo sconto riservato del ${pct(t.sc)}` : ''}. È una stima: il preventivo definitivo vi arriva per iscritto dopo il briefing. A presto, Suprema Event`)); storia(c, 'Preventivo presunto mandato su WhatsApp'); salva(); break; }
    case 'segna': segnaDoc(c, b.dataset.s); salva(); render(); break;
    case 'rifaiFirma': conferma(b, 'Tocca di nuovo per rifare', () => { c.appr.firma = null; c.docs.preventivo.stato = c.appr.budget ? 'Approvato' : 'Visto dal cliente'; storia(c, 'Firma annullata per essere rifatta'); salva(); render(); }); break;
    case 'aDef': conferma(b, 'Tocca di nuovo: conferma la festa', () => { trasferisciDef(c); location.hash = `#def/c/${c.id}`; avviso('Festa confermata: PIN ' + c.pin); }); break;
    case 'copiaPin': copia(msgPin(c)); break;
    case 'pubblicaAgg': { const t = $('nuovoAgg').value.trim(); if (!t) { avviso("Scrivete l'aggiornamento"); break; } c.agg.unshift({data:oggiISO(), testo:t}); storia(c, 'Aggiornamento al cliente: ' + t); salva(); syncArea(c); render(); avviso("Pubblicato nell'area clienti"); break; }
    case 'togliAgg': c.agg.splice(+b.dataset.i, 1); salva(); syncArea(c); render(); break;
    case 'copiaScaletta': copia(testoScaletta(c)); break;
    case 'ordine': { const f = c.fornEv[+b.dataset.i], r = DB.fornitori.find(x => x.nome && x.nome === f.nome);
      const t = `Buongiorno${f.nome ? ' ' + f.nome : ''}, sono di Suprema Event. Per ${c.festa.tipo.toLowerCase()} del ${dLungo(c.festa.data)}${c.festa.ospiti ? ', ' + c.festa.ospiti + ' ospiti' : ''}${c.festa.locNome ? ', presso ' + c.festa.locNome : ''}, vi chiediamo: ${f.cat}${f.note ? ' (' + f.note + ')' : ''}.\n\n${testoScaletta(c)}\n\nCi confermate disponibilità e prezzo? Grazie!`;
      if (r?.tel) apri(wa(r.tel, t)); else copia(t);
      if (f.stato === 'Da contattare') { f.stato = 'Richiesto'; salva(); syncArea(c); render(); } break; }
    case 'incarico': { const fe = c.fornEv[+b.dataset.i]; mostraDoc(incarico(c, DB.fornitori.find(x => x.nome && x.nome === fe.nome), fe)); break; }
    case 'promemoria': { const p = c.pagamenti[+b.dataset.i]; apri(wa(c.cliente.tel, `Ciao ${nome(c)}, un piccolo promemoria: ${p.voce.toLowerCase()} di ${eur(p.importo)} per la vostra festa ${p.data < oggiISO() ? 'era previsto per' : 'è previsto entro'} il ${dLungo(p.data)}.${IMP().iban ? ' IBAN: ' + IMP().iban + '.' : ''} Se l'avete già fatto, ignorate pure questo messaggio. Grazie!`)); break; }
    case 'invito': { const o = c.ospiti[+b.dataset.i], t = `Ciao ${o.nome || ''}! ${nome(c)} vi aspetta per ${c.festa.tipo.toLowerCase()} ${dLungo(c.festa.data)}${c.festa.locNome ? ', presso ' + c.festa.locNome : ''}. Ci confermate la vostra presenza rispondendo a questo messaggio? Se avete allergie o esigenze per il menù, scriveteci pure. Grazie, Suprema Event`; if (o.tel) apri(wa(o.tel, t)); else copia(t); break; }
    case 'questionario': apri(wa(c.cliente.tel, `Ciao ${nome(c)}! Speriamo che la vostra festa vi sia rimasta nel cuore. Ci aiutate con due righe?\n1. Da 1 a 5, quanto siete soddisfatti?\n2. Cosa vi è piaciuto di più?\n3. Cosa potevamo fare meglio?\n4. Possiamo pubblicare il vostro commento sul sito? Se sì, con quale nome?\nGrazie di cuore, Suprema Event`)); storia(c, 'Questionario di gradimento inviato'); salva(); break;
    case 'mese': { const d = +b.dataset.d; if (!d) CAL = {y:new Date().getFullYear(), m:new Date().getMonth()}; else { const x = new Date(CAL.y, CAL.m + d, 1); CAL = {y:x.getFullYear(), m:x.getMonth()}; } render(); break; }
    case 'anno': { const d = +b.dataset.d; ANNO = d ? ANNO + d : new Date().getFullYear(); render(); break; }
    case 'togliApp': DB.agenda = DB.agenda.filter(a => a.id !== b.dataset.id); salva(); render(); break;
    case 'esporta': scarica(`x-disk-copia-${oggiISO()}.json`, JSON.stringify(DB, null, 1), 'application/json'); avviso('Copia scaricata'); break;
    case 'csv': scarica(`suprema-event-movimenti-${ANNO}.csv`, csvCommercialista(ANNO), 'text/csv'); avviso('File scaricato: si apre con Excel o Numbers'); break;
    case 'ics': scarica('suprema-event-calendario.ics', icsCalendario(), 'text/calendar'); avviso('Calendario scaricato'); break;
    case 'riepFiscale': mostraDoc(riepilogoFiscale()); break;
    case 'f24': { const s = scadenzeFiscali(ANNO).find(x => x.id === b.dataset.id); if (s) mostraDoc(documentoF24(s)); break; }
    case 'scadFatta': if (b.checked) DB.scadFatte[b.dataset.id] = oggiISO(); else delete DB.scadFatte[b.dataset.id]; salva(); render(); break;
    case 'copiaPoint': navigator.clipboard?.writeText(msgPoint(c)).then(() => avviso('Messaggio copiato: incollatelo su WhatsApp o in una email'), () => avviso('Copia non riuscita')); break;
    case 'statoPoint': c.point.attivo = c.point.attivo === false; storia(c, c.point.attivo ? 'Point riattivato' : 'Point sospeso'); salva(); syncArea(c); render(); avviso(c.point.attivo ? 'Point riattivato' : 'Point sospeso: il cliente non può entrare'); break;
    case 'rispondi': { const t = $('risp-' + b.dataset.id).value.trim(); cambiaRichiesta(b.dataset.id, r => { r.risposta = t; if (r.stato === 'Nuova') r.stato = 'Presa in carico'; r.letta = false; }); if (c) storia(c, 'Risposta a una richiesta del cliente'); salva(); render(); avviso('Risposta inviata nell\'area del cliente'); break; }
    case 'confermaApp': { const a = cambiaApp(b.dataset.id, x => x.stato = 'Confermato'); if (a) { DB.agenda.push({id:uid(), data:a.data, ora:a.ora, titolo:`${a.modo} con ${nome(c)}`}); storia(c, `Appuntamento confermato: ${a.modo}, ${dIt(a.data)} ${a.ora}`); } salva(); render(); avviso('Appuntamento confermato e messo in agenda'); break; }
    case 'azzeraVisite': if (confirm('Azzero il contatore delle visite di questo dispositivo?')) { localStorage.removeItem(K_VIS); render(); avviso('Contatore azzerato'); } break;
    case 'creaPointProva': creaPointProva(); render(); avviso('Point di prova creati: PIN 404040 e 181818'); break;
    case 'togliPointProva': conferma(b, 'Tocca di nuovo per cancellare i Point di prova', () => { togliPointProva(); render(); avviso('Point di prova cancellati'); }); break;
    case 'esempi': caricaEsempi(); render(); avviso('Dati di esempio caricati'); break;
    case 'togliEsempi': conferma(b, 'Tocca di nuovo per togliere gli esempi', () => { for (const k of ['clienti', 'fornitori', 'agenda', 'spese', 'magazzino']) DB[k] = DB[k].filter(x => !x.esempio); salva(); render(); }); break;
    case 'ricalcolaPres': conferma(b, 'Tocca di nuovo: rifà le voci dal listino', () => { c.presunto.righe = righeDalListino(c); salva(); render(); }); break;
    case 'modello': (MODELLI[GRUPPO(c.festa.tipo)] || []).forEach(s => c.servizi[s] = {on:true, note:c.servizi[s]?.note || ''}); salva(); render(); avviso('Servizi tipici spuntati'); break;
    case 'perClaude': copia(testoPerClaude(c)); break;
    case 'perdi': { const mot = $('motivo').value; conferma(b, 'Tocca di nuovo per confermare', () => { c.perso = {motivo:mot, data:oggiISO(), da:c.stato}; c.stato = 'perso'; storia(c, 'Non andata a buon fine: ' + mot); salva(); location.hash = '#call'; }); break; }
    case 'riapri': c.stato = c.perso?.da === 'bozza' && c.docs ? 'bozza' : 'call'; storia(c, 'Scheda riaperta'); salva(); location.hash = linkCli(c); break;
    case 'salvaV': { const p = c.docs.preventivo; p.versioni.push({t:Date.now(), righe:p.righe.map(r => ({...r})), scontoPct:p.scontoPct, stabilito:p.stabilito, iva:p.iva, accontoPct:p.accontoPct, tot:totPrev(c).tot}); storia(c, 'Salvata la versione ' + p.versioni.length + ' del preventivo'); salva(); render(); avviso('Versione salvata'); break; }
    case 'ripristinaV': conferma(b, 'Tocca di nuovo', () => { const p = c.docs.preventivo, v = p.versioni[+b.dataset.i]; Object.assign(p, {righe:v.righe.map(r => ({...r})), scontoPct:v.scontoPct, stabilito:v.stabilito, iva:v.iva, accontoPct:v.accontoPct}); storia(c, 'Ripristinata la versione ' + (+b.dataset.i + 1)); salva(); render(); }); break;
    case 'modulo': { const m = MODULI.find(x => x.k === b.dataset.m); mostraDoc(m.fn(sceltaModulo(m.k))); break; }
    case 'moduloMail': { const m = MODULI.find(x => x.k === b.dataset.m), s = sceltaModulo(m.k), a = s.f?.email || s.c?.cliente.email || '', chi = s.f?.nome || (s.c ? nome(s.c) : '');
      location.href = `mailto:${encodeURIComponent(a)}?subject=${encodeURIComponent('Suprema Event · ' + m.nome)}&body=${encodeURIComponent(`Buongiorno${chi ? ' ' + chi : ''},\n\nvi mandiamo in allegato: ${m.nome.toLowerCase()}. Vi chiediamo di rimandarcelo firmato.\n\nGrazie, a presto\nSuprema Event`)}`;
      avviso('Ricordate di allegare il PDF salvato dalla finestra di stampa'); break; }
    case 'daTally': { const t = $('tallyTesto').value.trim(); if (!t) { avviso('Incollate il testo della richiesta'); break; } const n = daTally(t); location.hash = `#call/${n.id}/cliente`; avviso('Scheda creata dalla richiesta'); break; }
    case 'mic': {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { avviso('Questo browser non supporta la dettatura: usate Chrome o Safari'); break; }
      if (REC) { REC.stop(); REC = null; b.textContent = '🎙 Detta'; break; }
      const p = b.dataset.t, area = b.parentElement.querySelector('textarea, input');
      REC = new SR(); REC.lang = 'it-IT'; REC.continuous = true; REC.interimResults = false;
      REC.onresult = ev => { const t = [...ev.results].slice(ev.resultIndex).map(r => r[0].transcript).join(' ').trim(); const v = ((getP(ROOT, p) || '') + ' ' + t).trim(); setP(ROOT, p, v); if (area) area.value = v; salva(); };
      REC.onend = () => { if (b.isConnected) b.textContent = '🎙 Detta'; REC = null; };
      REC.start(); b.textContent = '■ Ferma'; break; }
    case 'togliFoto': getP(ROOT, b.dataset.p).splice(+b.dataset.i, 1); salva(); render(); break;
    case 'togliTimbro': IMP().timbroImg = ''; salva(); render(); break;
  }
});
document.addEventListener('change', async e => {
  const f = e.target.closest('[data-foto]');
  if (f && ROOT) { const l = getP(ROOT, f.dataset.foto) || []; for (const file of f.files) { try { l.push(await leggiFoto(file)); } catch { avviso('Questa foto non si legge'); } } setP(ROOT, f.dataset.foto, l); salva(); render(); return; }
  if (e.target.matches('[data-timbro]') && e.target.files[0]) { IMP().timbroImg = await leggiFoto(e.target.files[0], 400); salva(); render(); avviso('Timbro caricato'); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'formApp') return; e.preventDefault();
  const f = new FormData(e.target); DB.agenda.push({id:uid(), data:f.get('data'), ora:f.get('ora'), titolo:`${f.get('tipo')}: ${f.get('titolo')}`}); salva(); render(); avviso('Aggiunto al calendario');
});
document.addEventListener('input', e => {
  if (e.target.id === 'cercaQ') { FILTRO.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('cercaQ'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.dataset.ricStato) { cambiaRichiesta(e.target.dataset.ricStato, r => r.stato = e.target.value); render(); return; }
  if (e.target.id === 'cercaTipo') { FILTRO.tipo = e.target.value; render(); }
});

/* ================= Dati di esempio ================= */
function caricaEsempi(){
  const base = () => { const c = nuovoCliente(); DB.clienti.shift(); c.esempio = true; return c; };
  const a = base();
  Object.assign(a.cliente, {nome:'Esempio · Chiara e Luca', fonte:'Instagram', decide:'Anche la mamma di Chiara'});
  Object.assign(a.festa, {tipo:'Matrimonio', data:piuGiorni(260), ospiti:90, zona:'Castelli Romani', location:'Hanno delle idee', locNome:'Villa con giardino', momento:'Sera', aperto:true, pianoB:'Tensostruttura trasparente in giardino'});
  a.stile = {s:['Giardino romantico', 'Luci e stelle'], c:['Verde salvia', 'Avorio'], note:'Fiori di campo, arco di palloncini avorio e salvia all\'ingresso'};
  a.servizi = {Location:{on:true, note:''}, Catering:{on:true, note:'Menù di pesce'}, 'Fiori e allestimento':{on:true, note:''}, 'Allestimenti con palloncini':{on:true, note:'Arco all\'ingresso'}, 'Musica e DJ':{on:true, note:'Band per la cena'}};
  Object.assign(a.budget, {min:18000, max:25000, pacchetto:"Sigillo d'oro"});
  a.scalettaDes = [{ora:'17:00', cosa:'Rito simbolico in giardino'}, {ora:'18:00', cosa:'Aperitivo'}, {ora:'20:00', cosa:'Cena'}, {ora:'23:00', cosa:'Torta e balli'}];
  a.domande = {matrimonio_0:'Simbolico, all\'aperto', g_2:'Niente animazione invadente'};
  a.appunti = {testo:'Molto attenti ai dettagli. Vogliono un matrimonio rilassato.', prossimi:'Mandare 3 proposte di location', ricontatto:piuGiorni(3)};
  presuntoDi(a); a.presunto.scontoPct = 5;
  const b = base();
  Object.assign(b.cliente, {nome:'Esempio · Marta Bianchi', fonte:'Passaparola'});
  Object.assign(b.festa, {tipo:'Compleanno', data:piuGiorni(45), ospiti:40, zona:'Roma', location:'Già scelta', locNome:'Terrazza in centro', momento:'Sera'});
  b.servizi = {Catering:{on:true, note:'Buffet'}, Torta:{on:true, note:''}, 'Allestimenti con palloncini':{on:true, note:'Numeri 40 oro'}, 'Musica e DJ':{on:true, note:''}};
  b.scalettaDes = [{ora:'20:00', cosa:'Arrivo ospiti'}, {ora:'21:00', cosa:'Buffet'}, {ora:'23:00', cosa:'Torta'}];
  b.stato = 'bozza'; b.docs = creaDocs(b); b.appr = {budget:false, firma:null}; b.scalettaProp = b.scalettaDes.map(r => ({...r}));
  b.docs.preventivo.stato = 'Inviato'; storia(b, 'Trasferita in bozza di approvazione');
  const d = base();
  Object.assign(d.cliente, {nome:'Esempio · Sofia e Marco', fonte:'Google', cf:'', indirizzo:'Roma'});
  Object.assign(d.festa, {tipo:'Matrimonio', data:piuGiorni(96), ospiti:120, location:'Già scelta', locNome:'Villa sui colli', momento:'Pomeriggio', aperto:true, pianoB:'Sala interna della villa'});
  d.planner = 'A';
  d.servizi = {Location:{on:true, note:''}, Catering:{on:true, note:''}, 'Fiori e allestimento':{on:true, note:'Peonie bianche'}, 'Foto e video':{on:true, note:''}, 'Musica e DJ':{on:true, note:''}};
  d.budget.pacchetto = "Sigillo d'oro";
  d.scalettaProp = [{ora:'16:00', cosa:'Cerimonia'}, {ora:'17:00', cosa:'Aperitivo in giardino'}, {ora:'19:30', cosa:'Cena'}, {ora:'22:00', cosa:'Torta e brindisi'}];
  d.docs = creaDocs(d); d.docs.preventivo.scontoPct = 5; d.docs.preventivo.rata2 = piuGiorni(30); d.docs.preventivo.stato = 'Firmato';
  d.appr = {budget:true, dataBudget:piuGiorni(-12), come:'In videochiamata', firma:null};
  d.consensi = {privacy:true, foto:true, ricorrenze:true, marketing:false, allergie:true, dataConsensi:piuGiorni(-12)};
  trasferisciDef(d); d.pagamenti[0].pagato = true; d.pagamenti[0].data = piuGiorni(-11);
  d.fornEv[0].nome = 'Villa sui colli (esempio)'; d.fornEv[0].stato = 'Confermato'; d.fornEv[0].scadenza = piuGiorni(30);
  d.fornEv[1].stato = 'Confermato'; d.fornEv[1].scadenza = piuGiorni(90);
  d.checklist.slice(0, 3).forEach(x => x.ok = true);
  d.ospiti = [{nome:'Nonna Lucia', tel:'', gruppo:'Famiglia sposa', conf:'Sì', tavolo:1, menu:'Standard', allergie:''}, {nome:'Paolo Verdi', tel:'', gruppo:'Amici', conf:'Sì', tavolo:2, menu:'Vegetariano', allergie:'Frutta a guscio'}, {nome:'Elena Neri', tel:'', gruppo:'Amici', conf:'In attesa', tavolo:2, menu:'Standard', allergie:''}];
  d.staff = [{nome:'Assistente (esempio)', ruolo:'Assistente di sala', dalle:'14:00', alle:'01:00', costo:180}];
  d.materiali = [{nome:'Candele a LED', qta:40, note:''}];
  d.benessere = {stato:'Proposto', partner:'', data:'', costo:''};
  d.agg.unshift({data:piuGiorni(-2), testo:'Fiorista confermato: peonie bianche e salvia.'});
  const e = base();
  Object.assign(e.cliente, {nome:'Esempio · Giulia Ferri', fonte:'Facebook'});
  Object.assign(e.festa, {tipo:'Battesimo', data:piuGiorni(70), ospiti:35});
  e.stato = 'perso'; e.perso = {motivo:'Prezzo', data:piuGiorni(-5), da:'call'};
  DB.clienti.unshift(d, b, a, e);
  DB.fornitori.push({esempio:true, nome:'Villa sui colli (esempio)', cat:'Location', piva:'', tel:'', email:'', prezzo:'da 1.500 €', voto:'★★★★★', disp:'Sabato pomeriggio'}, {esempio:true, nome:'Fiori di campo (esempio)', cat:'Fiori e allestimento', piva:'', tel:'', email:'', prezzo:'da 800 €', voto:'★★★★', disp:'Tutto l\'anno'});
  DB.agenda.push({esempio:true, id:uid(), data:piuGiorni(5), ora:'11:00', titolo:'Sopralluogo: villa con Sofia e Marco (esempio)'});
  DB.spese.push({esempio:true, voce:'Commercialista (esempio)', importo:120, data:oggiISO().slice(0, 8) + '01', ricorrente:'Ogni mese', pagata:false}, {esempio:true, voce:'Pubblicità sui social (esempio)', importo:150, data:oggiISO().slice(0, 8) + '01', ricorrente:'Ogni mese', pagata:false});
  DB.magazzino.push({esempio:true, nome:'Candele a LED', qta:80, note:''}, {esempio:true, nome:'Pompa elettrica per palloncini', qta:1, note:''});
  salva(); syncArea(d);
}

/* In tempo reale: richieste e appuntamenti scritti dai clienti nella loro area */
addEventListener('storage', e => {
  if (e.key !== K_RIC && e.key !== K_APP) return;
  avviso(e.key === K_RIC ? 'Nuova richiesta da un cliente nel suo Point' : 'Un cliente ha chiesto un appuntamento');
  render();
});

/* I Point di prova ci sono sempre, come nell'area clienti, finché non li cancellate */
if (!DB.clienti.some(c => c.pointProva) && !PIN_PROVA.some(p => leggiLS(K_NASC).includes(p))) creaPointProva();

render();
