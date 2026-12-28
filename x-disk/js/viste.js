/* X-DISK · home, videochiamata e bozze */
const PLANNER_SEL = [['G', 'Giuliano Caratelli'], ['A', 'Alba Galeotti']];
const mm = s => `${String(Math.floor((s || 0) / 60)).padStart(2, '0')}:${String((s || 0) % 60).padStart(2, '0')}`;

/* ================= Home: le tre stanze ================= */
function compiti(giorni){
  const lim = piuGiorni(giorni), l = [];
  DB.clienti.filter(c => c.stato === 'definitivo').forEach(c => (c.checklist || []).forEach((x, i) => { if (!x.ok && x.scad && x.scad <= lim) l.push({...x, c, i}); }));
  return l.sort((a, b) => a.scad.localeCompare(b.scad));
}
function ricorrenze(){
  const o = oggiISO(), lim = piuGiorni(30), y = new Date().getFullYear(), l = [];
  DB.clienti.filter(c => c.consensi?.ricorrenze && c.festa.data && c.festa.data < o).forEach(c => {
    for (const a of [y, y + 1]) { const d = a + c.festa.data.slice(4); if (d >= o && d <= lim) { l.push({c, d, anni:a - +c.festa.data.slice(0, 4)}); break; } }
  });
  return l.sort((a, b) => a.d.localeCompare(b.d));
}
function vHome(){
  ROOT = null; briciole([]);
  const n = s => DB.clienti.filter(c => c.stato === s).length;
  const stanza = (h, num, t, d, k, eti) => `<a class="stanza" href="${h}"><span class="num">${num}</span><h2>${t}</h2><p>${d}</p><div class="conta"><span>${eti}</span><b>${k}</b></div></a>`;
  const ev = eventi().filter(e => e.d >= oggiISO() && e.d <= piuGiorni(14) && e.k !== 'compito').sort((x, y) => x.d.localeCompare(y.d)).slice(0, 8);
  const pag = scadenze().slice(0, 5), fisco = staff() ? [] : scadenzeVicine(20).slice(0, 4);
  const oggi = eventi().filter(e => e.d === oggiISO()), comp = compiti(3).slice(0, 6), ric = ricorrenze();
  const h = new Date().getHours(), I = IMP();
  return `<section class="saluto"><h1>${h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'}, ${esc(I.profilo === 'Staff' ? 'staff' : I.profilo)}</h1>
    <p>Questa è la X-DISK, l'archivio privato di Suprema Event. Ogni festa passa da tre stanze. Si passa da una all'altra con un click e non si cancella niente: la storia della scheda viaggia con lei.</p></section>
  <div class="stanze">
    ${stanza('#call', '1', 'Schede videochiamata', "Il caffè a distanza. Appunti per ogni tipo di festa, domande guida, stile, budget e preventivo presunto prima di chiudere la chiamata. Accanto, il sito e i documenti da mostrare al cliente.", n('call'), 'Schede aperte')}
    ${stanza('#bozze', '2', 'Bozze in approvazione', "Preventivo, briefing e scaletta in bozza, con la stima di quanto conviene. Qui si corregge senza paura finché il cliente non approva il budget e firma.", n('bozza'), 'In attesa del cliente')}
    ${stanza('#def', '3', 'X-DISK definitivo', "Solo feste firmate. CRM, calendario, conti, commercialista, documenti e modulistica, fornitori, ospiti e statistiche. Da qui si aggiorna l'area clienti.", n('definitivo'), 'Feste confermate')}
  </div>
  <div class="flusso"><b>Videochiamata</b><span class="freccia">→</span><span>«Trasferisci in bozza»</span><span class="freccia">→</span><b>Bozza</b><span class="freccia">→</span><span>budget approvato e firma del cliente</span><span class="freccia">→</span><b>Definitivo</b><span>, con PIN e area clienti attivati da soli.</span></div>
  <div class="riquadro mattino"><h3>Il punto di oggi, ${new Date().toLocaleDateString('it-IT', {weekday:'long', day:'numeric', month:'long'})}</h3><div class="mattino-grid">
    ${(() => { const r = nuoveRichieste(), ap = appDaConfermare(); return r.length || ap.length ? `<div><h4>Dai Point dei clienti</h4><ul class="lista">${r.length ? `<li><a href="#def/point">${r.length} ${r.length === 1 ? 'richiesta nuova' : 'richieste nuove'}</a></li>` : ''}${ap.length ? `<li><a href="#def/point">${ap.length} ${ap.length === 1 ? 'appuntamento' : 'appuntamenti'} da confermare</a></li>` : ''}</ul></div>` : ''; })()}
    <div><h4>In agenda oggi</h4>${oggi.length ? `<ul class="lista">${oggi.map(e => `<li><a href="${e.link}">${esc(e.t)}</a></li>`).join('')}</ul>` : '<p class="vuoto">Niente in agenda.</p>'}</div>
    <div><h4>Da fare entro 3 giorni</h4>${comp.length ? `<ul class="lista">${comp.map(x => `<li><a href="#def/c/${x.c.id}/checklist">${esc(x.t)} · ${esc(nome(x.c))}</a><time>${x.scad < oggiISO() ? 'in ritardo' : dIt(x.scad)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Tutto in ordine.</p>'}</div>
    ${staff() ? '' : `<div><h4>Obiettivi dell'anno</h4>${obiettivi()}</div>`}
  </div></div>
  <div class="colonne">
    <div class="riquadro"><h3>Prossimi 14 giorni</h3>${ev.length ? `<ul class="lista">${ev.map(e => `<li><a href="${e.link}">${esc(e.t)}</a><time>${dIt(e.d)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Niente in agenda.</p>'}</div>
    <div class="riquadro"><h3>Pagamenti e tasse</h3>${pag.length || fisco.length ? `<ul class="lista">${pag.map(p => `<li><a href="#def/c/${p.c.id}/pagamenti">${esc(p.voce)} · ${esc(nome(p.c))}</a><time>${p.scaduto ? 'scaduto ' : ''}${dIt(p.data)}</time></li>`).join('')}${fisco.map(s => `<li><a href="#def/commercialista">${esc(s.t)}${s.imp ? ' · ' + eur(s.imp) : ''}</a><time>${dIt(s.d)}</time></li>`).join('')}</ul>` : '<p class="vuoto">Nessun pagamento in sospeso.</p>'}</div>
    <div class="riquadro"><h3>Strumenti</h3><div class="strumenti-home">
      <a class="btn btn-blu" href="#call" data-az="nuovaCall">Nuova videochiamata</a>
      <a class="btn btn-linea" href="#def/documenti">Documenti e modulistica</a>
      <button type="button" class="btn btn-linea" data-az="esporta">Scarica una copia di sicurezza</button>
      <label class="btn btn-linea" style="cursor:pointer">Ripristina da una copia<input type="file" accept="application/json,.json" id="importa" hidden></label>
      ${DB.clienti.some(c => c.esempio) ? '<button type="button" class="btn btn-linea" data-az="togliEsempi">Togli i dati di esempio</button>' : '<button type="button" class="btn btn-linea" data-az="esempi">Carica dati di esempio</button>'}
    </div><p class="nota">I dati restano su questo dispositivo e la X-DISK funziona anche senza internet. La copia automatica su Google Drive arriva quando sarà online.</p></div>
  </div>
  <div class="colonne due">
    <div class="riquadro"><h3>Richieste dal sito</h3><p class="nota" style="margin-top:0">Quando colleghiamo i moduli Tally, ogni richiesta arriverà qui come nuova scheda videochiamata. Per ora incollate qui il testo della richiesta (dall'email di Tally o da WhatsApp) e la scheda si crea da sola.</p>
      <textarea id="tallyTesto" rows="4" class="area-lib" placeholder="Nome: Sofia Rossi&#10;Telefono: 333 1234567&#10;Tipo di festa: Compleanno&#10;Data: 2027-05-20&#10;Ospiti: 50"></textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn btn-blu" data-az="daTally">Crea la scheda</button><a class="btn btn-piccolo" href="#def/impostazioni">Collegamenti Tally</a></div></div>
    <div class="riquadro alison"><h3>Alison <span class="chip oro">In preparazione</span></h3><p style="margin:0">Alison sarà l'assistente di Suprema Event, costruita con Claude di Anthropic. Cosa farà lo decidiamo insieme: per esempio riassumere una videochiamata, proporre le voci del preventivo, preparare messaggi per clienti e fornitori.</p>
      <p class="nota">Già da oggi: in ogni scheda trovate «Copia per Claude», che prepara il riassunto della festa senza telefono né email, da incollare in Claude. I testi preparati con l'intelligenza artificiale li rileggete sempre voi e, se vanno al cliente, lo dichiarate.</p></div>
  </div>
  ${ric.length ? `<div class="riquadro" style="margin-top:18px"><h3>Ricorrenze in arrivo</h3><ul class="lista">${ric.map(r => `<li><a href="${linkCli(r.c)}">${r.anni} ${r.anni === 1 ? 'anno' : 'anni'} dalla festa di ${esc(nome(r.c))} (${esc(r.c.festa.tipo.toLowerCase())})</a><span style="display:flex;gap:8px;align-items:center"><time>${dIt(r.d)}</time>${r.c.cliente.tel ? `<a class="btn btn-piccolo" target="_blank" rel="noopener" href="${wa(r.c.cliente.tel, `Ciao ${nome(r.c)}! Il ${dLungo(r.d)} sono ${r.anni} ${r.anni === 1 ? 'anno' : 'anni'} dalla vostra festa: vi pensiamo con affetto. Un abbraccio da Suprema Event`)}">Auguri su WhatsApp</a>` : ''}</span></li>`).join('')}</ul><p class="nota">Solo per i clienti che hanno dato il consenso ai promemoria delle ricorrenze.</p></div>` : ''}`;
}
function obiettivi(){
  const I = IMP(), y = String(new Date().getFullYear());
  const feste = DB.clienti.filter(c => c.stato === 'definitivo' && String(c.festa.data).startsWith(y)).length;
  const inc = somma(DB.clienti.filter(c => c.stato === 'definitivo').flatMap(c => c.pagamenti || []).filter(p => p.pagato && String(p.data).startsWith(y)), p => p.importo);
  const barra = (v, ob, t) => ob ? `<div class="obiettivo"><span>${t}: ${v} di ${ob}</span><s style="--p:${Math.min(100, v / ob * 100)}%"></s></div>` : '';
  return (barra(feste, +I.obFeste, 'Feste') + barra(Math.round(inc), +I.obIncasso, 'Incassato €')) || '<p class="vuoto">Impostate gli obiettivi nelle <a href="#def/impostazioni">impostazioni</a>.</p>';
}

/* ================= Elenchi ================= */
function vElenco(stato){
  ROOT = null;
  const T = {call:['Schede videochiamata', 'Una scheda per ogni caffè a distanza. Apritela durante la chiamata: a sinistra gli appunti, a destra quello che mostrate al cliente.'],
             bozza:['Bozze in approvazione', 'Preventivi e documenti da far approvare. Diventano definitivi quando il cliente approva il budget e firma.']}[stato];
  briciole([['', T[0]]]);
  const l = DB.clienti.filter(c => c.stato === stato), persi = stato === 'call' ? DB.clienti.filter(c => c.stato === 'perso') : [];
  return `<div class="testa-vista"><div><h1>${T[0]}</h1><p>${T[1]}</p></div>${stato === 'call' ? '<button type="button" class="btn btn-oro" data-az="nuovaCall">Nuova videochiamata</button>' : ''}</div>
  ${l.length ? `<div class="carte">${l.map(carta).join('')}</div>` : `<p class="vuoto">${stato === 'call' ? 'Nessuna scheda aperta. Iniziate una nuova videochiamata.' : 'Nessuna bozza. Le bozze nascono dalle schede videochiamata.'}</p>`}
  ${persi.length ? `<h3 class="sezione-t" style="margin-top:30px">Non andate a buon fine</h3><div class="carte">${persi.map(carta).join('')}</div>` : ''}`;
}
function carta(c){
  const p = c.docs?.preventivo;
  return `<a class="carta" href="${linkCli(c)}"><b>${esc(nome(c))}</b><span>${esc(c.festa.tipo)} · ${dIt(c.festa.data)}${c.festa.ospiti ? ' · ' + c.festa.ospiti + ' ospiti' : ''}</span>
    <small>Aggiornata ${quando(c.mod || c.creato)}</small><span>${c.stato === 'perso' ? `<span class="chip">${esc(c.perso?.motivo || 'Persa')}</span> ` : p ? `<span class="chip ${chipStato(p.stato)}">${esc(p.stato)}</span> ` : ''}${c.esempio ? '<span class="chip esempio">Esempio</span>' : ''}</span></a>`;
}
const chipStato = s => s === 'Firmato' || s === 'Approvato' ? 'verde' : s === 'Bozza' ? '' : 'salvia';
const formPerdi = () => `<div class="perdi"><select id="motivo" aria-label="Motivo">${MOTIVI.map(m => `<option>${m}</option>`).join('')}</select><button type="button" class="btn btn-piccolo" data-az="perdi">Segna come non andata</button></div>`;

/* ================= 1. Videochiamata ================= */
let SCHERMO = {modo:'sito', url:'../index.html', chiave:'inizio'};
function presuntoDi(c){
  c.presunto ||= {righe:righeDalListino(c), scontoPct:0, stabilito:'', iva:IVA_OPZ()[0], accontoPct:30, validita:15};
  return c.presunto;
}
function htmlTotali(p, t){
  const I = IMP();
  return `<div><span>Prezzo indicato (somma delle voci)</span><span>${eur(t.indicato)}</span></div>
    ${t.scontoEur > 0.004 ? `<div><span>Sconto${t.sc ? ' ' + pct(t.sc) : ''}</span><span>${eur(-t.scontoEur)}</span></div>` : ''}
    <div class="grande"><span>Prezzo stabilito</span><span>${eur(t.imp)}</span></div>
    ${t.iva ? `<div><span>IVA ${I.ivaPerc}%</span><span>${eur(t.iva)}</span></div><div><b>Totale con IVA</b><b>${eur(t.tot)}</b></div>` : ''}
    <div><span>Acconto alla firma (${+p.accontoPct || 0}%)</span><span>${eur(t.acconto)}</span></div>
    <div class="info"><span>Carta punti Suprema</span><span>${t.punti} punti</span></div>
    <div class="info"><span>Regalo benessere</span><span>sconto ${I.benessereSconto}%</span></div>`;
}
function campiPrezzo(base){
  return `<div class="campi" style="margin-top:14px">${campo(base + '.scontoPct', 'Sconto %', {type:'number', r:'tot'})}${campo(base + '.stabilito', 'Prezzo stabilito € (lo scrivete voi; vuoto = calcolato)', {type:'number', r:'tot'})}${campo(base + '.iva', 'IVA', {sel:[...new Set([...IVA_OPZ(), getP(ROOT, base + '.iva') || IVA_OPZ()[0]])], r:'tot'})}${campo(base + '.accontoPct', 'Acconto alla firma %', {type:'number', r:'tot'})}</div>
  <div class="totali" id="totali" data-p="${base}"></div>
  <p class="nota">Nel PDF per il cliente compaiono solo le voci, lo sconto in percentuale e il prezzo stabilito. I vostri costi non si stampano mai.</p>`;
}
function vCall(c, tab){
  ROOT = c; briciole([['#call', 'Videochiamata'], ['', nome(c)]]);
  const T = [['cliente','Cliente'],['festa','La festa'],['domande','Domande guida'],['stile','Stile'],['servizi','Servizi'],['budget','Budget'],['presunto','Preventivo presunto'],['scaletta','Scaletta'],['appunti','Appunti']];
  const gr = GRUPPO(c.festa.tipo);
  let corpo = '';
  if (tab === 'cliente') corpo = `<div class="campi">${campo('cliente.nome', 'Nome o nomi', {auto:'name', ph:'Es. Sofia e Marco'})}${campo('cliente.tel', 'Telefono / WhatsApp', {type:'tel', auto:'tel'})}${campo('cliente.email', 'Email', {type:'email', auto:'email'})}${campo('cliente.fonte', 'Come ci ha conosciuto', {sel:FONTI})}${campo('cliente.decide', 'Chi decide con loro', {ph:'Es. i genitori della sposa', pieno:true})}${campo('planner', 'Event planner che segue la festa', {sel:PLANNER_SEL, pieno:true})}</div>`;
  if (tab === 'festa') corpo = `<div class="campi">${campo('festa.tipo', 'Tipo di festa', {sel:TIPI, r:'render'})}${campo('festa.data', 'Data', {type:'date'})}<div class="campo pieno">${spunta('festa.flessibile', 'La data è flessibile')}</div>${campo('festa.ospiti', 'Ospiti', {type:'number'})}${campo('festa.bambini', 'Di cui bambini', {type:'number'})}${campo('festa.momento', 'Momento', {sel:['Mattina','Pranzo','Pomeriggio','Sera','Tutto il giorno']})}${campo('festa.zona', 'Zona o città')}${campo('festa.location', 'Location', {sel:['Da trovare','Già scelta','Hanno delle idee']})}${campo('festa.locNome', 'Nome o idee di location')}<div class="campo pieno">${spunta('festa.aperto', 'Festa all\'aperto, in tutto o in parte', 'render')}</div>${c.festa.aperto ? campo('festa.pianoB', 'Piano B se piove', {area:true, pieno:true, ph:'Es. tensostruttura in giardino, sala interna della villa'}) : ''}</div>`;
  if (tab === 'domande') {
    const blocco = (k, tit) => `<h3 class="sezione-t">${tit}</h3>${DOMANDE[k].map((q, i) => `<label class="domanda"><span>${esc(q)}</span><textarea data-b="domande.${k}_${i}" rows="1">${esc(c.domande[k + '_' + i] || '')}</textarea></label>`).join('')}`;
    corpo = blocco(gr, 'Per ' + c.festa.tipo.toLowerCase()) + blocco('g', 'Per ogni festa') + '<p class="nota">Le domande cambiano con il tipo di festa scelto nella scheda «La festa».</p>';
  }
  if (tab === 'stile') corpo = `<h3 class="sezione-t">Atmosfere</h3><p class="nota" style="margin:-4px 0 10px">Mostratele anche a schermo: il cliente vi dice quali sente sue.</p><div class="mood">${STILI.map(([n, id]) => `<button type="button" class="${c.stile.s.includes(n) ? 'on' : ''}" data-az="stile" data-n="${esc(n)}" aria-pressed="${c.stile.s.includes(n)}" style="background-image:url('../foto/${id}.jpg')"><span>${n}</span></button>`).join('')}</div>
    <h3 class="sezione-t">Colori</h3><div class="colori">${COLORI.map(([n, h]) => `<button type="button" class="${c.stile.c.includes(n) ? 'on' : ''}" data-az="colore" data-n="${esc(n)}" aria-pressed="${c.stile.c.includes(n)}"><i style="background:${h}"></i>${n}</button>`).join('')}</div>
    <h3 class="sezione-t">Foto di ispirazione del cliente</h3><p class="nota" style="margin:-4px 0 10px">Le immagini che il cliente vi manda su WhatsApp o per email.</p>${grigliaFoto('ispirazioni', c.ispirazioni)}
    <div class="campi" style="margin-top:16px">${campo('stile.note', 'Note su stile, fiori, palloncini, materiali', {area:true, pieno:true, mic:true})}</div>`;
  if (tab === 'servizi') corpo = `<p class="nota" style="margin:0 0 12px">Spuntate quello che serve: diventa una riga del preventivo presunto con i prezzi del listino.</p><div class="servizi">${SERVIZI.map(s => `<div class="servizio">${spunta(`servizi.${s}.on`, s)}<input type="text" data-b="servizi.${s}.note" value="${esc(c.servizi[s]?.note || '')}" placeholder="${s === 'Allestimenti con palloncini' ? 'Es. arco all\'ingresso, colonne, colori' : 'Note'}" aria-label="Note su ${s}"></div>`).join('')}</div>
    <div style="margin-top:12px"><button type="button" class="btn btn-piccolo" data-az="modello">Spunta i servizi tipici di: ${esc(c.festa.tipo.toLowerCase())}</button></div>`;
  if (tab === 'budget') corpo = `<div class="campi">${campo('budget.min', 'Budget da €', {type:'number'})}${campo('budget.max', 'Budget fino a €', {type:'number'})}${campo('budget.pacchetto', 'Pacchetto che sembra adatto', {sel:['Essenziale','Sala e palloncini','Festa digitale','Signature','Diciottesimo Experience','Business',"Sigillo d'oro",'Suprema Totale','Da capire']})}${campo('budget.note', 'Note su budget e pagamenti', {area:true, pieno:true, ph:'Es. preferiscono pagare in tre rate'})}</div><p class="nota">Il preventivo presunto si prepara nella scheda accanto, con i prezzi del vostro listino.</p>`;
  if (tab === 'presunto') {
    const p = presuntoDi(c);
    corpo = `<p class="nota" style="margin:0 0 12px">Una cifra da dare al cliente prima di chiudere la chiamata. Le voci arrivano da servizi, ospiti e pacchetto, con i prezzi del <a href="#def/impostazioni">listino</a>: correggetele a voce con lui.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button type="button" class="btn btn-piccolo" data-az="ricalcolaPres">Ricalcola dal listino</button></div>
      ${righe('presunto.righe', 'Aggiungi una voce')}${campiPrezzo('presunto')}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-oro" data-az="modo" data-m="prev">Mostralo al cliente</button><button type="button" class="btn btn-linea" data-az="doc" data-d="presunto">Anteprima PDF</button>${c.cliente.tel ? '<button type="button" class="btn btn-linea" data-az="inviaPres">Mandalo su WhatsApp</button>' : ''}</div>
      <div id="stimaBox" style="margin-top:18px"></div>`;
  }
  if (tab === 'scaletta') corpo = `<p class="nota" style="margin:0 0 12px">Come immagina la giornata il cliente. Diventerà la scaletta proposta nella bozza.</p>${righe('scalettaDes', 'Aggiungi un momento')}`;
  if (tab === 'appunti') corpo = `<div class="campi">${campo('appunti.testo', 'Appunti liberi', {area:true, rows:8, pieno:true, mic:true, id:'appTesto'})}${campo('appunti.prossimi', 'Prossimi passi concordati', {area:true, pieno:true, mic:true})}${campo('appunti.ricontatto', 'Data per risentirsi', {type:'date'})}</div><p class="nota">«Detta» scrive quello che dite, se il browser lo permette (Chrome e Safari). La data per risentirsi compare nel calendario.</p>`;
  const perso = c.stato === 'perso';
  return `${perso ? `<div class="banda">Non andata a buon fine: ${esc(c.perso?.motivo || '')} (${dIt(c.perso?.data)}). <button type="button" class="btn btn-piccolo" data-az="riapri">Riapri la scheda</button></div>` : ''}
  <div class="call">
    <div class="call-sx">
      <div class="call-testa"><input class="nome-grande" data-b="cliente.nome" value="${esc(c.cliente.nome)}" placeholder="Nome del cliente" aria-label="Nome del cliente">
        <div class="timer ${timer ? 'va' : ''}" id="timerBox"><span class="punto"></span><span id="tempo">${mm(c.durata)}</span><button type="button" class="btn btn-piccolo" data-az="timer">${timer ? 'Pausa' : 'Avvia'}</button></div></div>
      <nav class="tabs" aria-label="Schede di appunti">${T.map(([k, t]) => `<a href="#call/${c.id}/${k}" class="${k === tab ? 'on' : ''}">${t}</a>`).join('')}</nav>
      <div>${corpo}</div>
      <div class="call-piede"><span style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-linea" data-az="eliminaCall">Elimina la scheda</button><button type="button" class="btn btn-linea" data-az="perClaude">Copia per Claude</button></span>${perso ? '' : '<button type="button" class="btn btn-oro" data-az="aBozza">Trasferisci in bozza di approvazione</button>'}</div>
      ${perso ? '' : formPerdi()}
    </div>
    <div class="call-dx">${vSchermo(c)}</div>
  </div>`;
}
function vSchermo(c){
  const pag = PAGINA(c.festa.tipo);
  const SITO = [['inizio','La landing','../index.html'],['eventi','Cosa organizziamo','../index.html#eventi'],['pagina','Pagina ' + c.festa.tipo.toLowerCase(),'../' + pag],['galleria','Foto','../index.html#galleria'],['pacchetti','Pacchetti','../index.html#pacchetti'],['punti','Punti e benessere','../index.html#punti'],['calcola','Calcola la festa','../index.html#calcola'],['stile','Il vostro stile','../index.html#stile'],['area','Area clienti','../area-clienti/index.html'],['aziende','Per le aziende','../aziende.html']];
  const DOC = [['briefing','Briefing','../documenti/index.html#briefing'],['preventivo','Preventivo','../documenti/index.html#preventivo'],['scaletta','Scaletta','../documenti/index.html#scaletta'],['fornitori','Checklist fornitori','../documenti/index.html#fornitori']];
  const lista = SCHERMO.modo === 'doc' ? DOC : SITO, interno = SCHERMO.modo === 'riep' || SCHERMO.modo === 'prev';
  return `<div class="schermo-testa"><b>Schermo da condividere</b><div class="modi" role="group" aria-label="Cosa mostrare">
      ${[['riep','Riepilogo'],['prev','Preventivo'],['sito','Sito'],['doc','Documenti']].map(([k, t]) => `<button type="button" class="${SCHERMO.modo === k ? 'on' : ''}" data-az="modo" data-m="${k}">${t}</button>`).join('')}</div></div>
    ${interno ? '' : `<div class="vai">${lista.map(([k, t, u]) => `<button type="button" class="${SCHERMO.chiave === k ? 'on' : ''}" data-az="vai" data-k="${k}" data-u="${u}">${esc(t)}</button>`).join('')}</div>`}
    <div class="schermo" id="schermo">${SCHERMO.modo === 'riep' ? riepilogo(c) : SCHERMO.modo === 'prev' ? presuntoCliente(c) : `<iframe id="ifr" title="Schermo da mostrare al cliente" src="${SCHERMO.url}"></iframe>`}</div>
    <div class="schermo-piede"><button type="button" class="btn btn-piccolo" data-az="intero">Schermo intero</button>${interno ? '<button type="button" class="btn btn-piccolo" data-az="aggRiep">Aggiorna</button>' : '<button type="button" class="btn btn-piccolo" data-az="finestra">Apri in una finestra da condividere</button>'}<span class="nota" style="margin:0;align-self:center">Su Meet condividete questa finestra o la scheda del browser. I vostri costi qui non compaiono mai.</span></div>`;
}
function presuntoCliente(c){
  const p = presuntoDi(c), t = totDi(p), I = IMP();
  return `<div class="riep"><h2>Il vostro preventivo presunto</h2><p class="sotto">${esc(nome(c))} · ${esc(c.festa.tipo)} · ${dLungo(c.festa.data)}${c.festa.ospiti ? ' · ' + esc(c.festa.ospiti) + ' ospiti' : ''}</p>
    <div class="riep-box"><h4>Cosa comprende</h4><ul>${p.righe.filter(r => r.voce).map(r => `<li>${esc(r.voce)}${+r.qta > 1 ? ' · ' + esc(r.qta) + (listino(r.voce.split(':')[0])?.unita === 'a ospite' ? ' ospiti' : '') : ''}</li>`).join('') || '<li>Da definire insieme</li>'}</ul></div>
    <div class="riep-prezzo"><span>Prezzo indicativo per voi</span><b>${eur(t.imp)}</b>${t.sc ? `<small>con lo sconto riservato del ${pct(t.sc)}</small>` : ''}<small>${p.iva.startsWith('Esclusa') ? 'IVA esclusa' : p.iva.startsWith('Inclusa') ? 'IVA inclusa' : p.iva.startsWith('Non applicata') ? 'Senza IVA (regime forfettario)' : 'IVA da definire'}</small></div>
    <div class="riep-grid" style="margin-top:14px"><div class="riep-box"><h4>In regalo</h4><p>Sconto del ${I.benessereSconto}% su un momento di benessere${I.benesserePartner ? ' presso ' + esc(I.benesserePartner) : ' presso i nostri partner'}.</p></div>
    <div class="riep-box"><h4>Carta punti Suprema</h4><p>Con questa festa accumulate circa <b>${t.punti}</b> punti: uno ogni ${I.euroPunto} €.</p></div></div>
    <p class="nota">È una stima, non un preventivo definitivo: lo riceverete per iscritto dopo il briefing. Valida ${+p.validita || 15} giorni.</p></div>`;
}
function riepilogo(c){
  const serv = SERVIZI.filter(s => c.servizi[s]?.on);
  const risposte = Object.entries(c.domande).filter(([, v]) => v && v.trim());
  const domTesto = k => { const [g, i] = k.split('_'); return DOMANDE[g]?.[+i] || ''; };
  return `<div class="riep"><h2>Ecco cosa abbiamo capito</h2><p class="sotto">${esc(nome(c))}: diteci se manca qualcosa, lo sistemiamo insieme adesso.</p>
  <div class="riep-grid">
    <div class="riep-box"><h4>La festa</h4><p>${esc(c.festa.tipo)}<br>${dLungo(c.festa.data)}${c.festa.flessibile ? ' (flessibile)' : ''}<br>${c.festa.ospiti ? esc(c.festa.ospiti) + ' ospiti · ' : ''}${esc(c.festa.momento)}${c.festa.zona ? '<br>' + esc(c.festa.zona) : ''}</p></div>
    <div class="riep-box"><h4>Location</h4><p>${esc(c.festa.location)}${c.festa.locNome ? ': ' + esc(c.festa.locNome) : ''}${c.festa.aperto ? '<br>All\'aperto' + (c.festa.pianoB ? ', piano B: ' + esc(c.festa.pianoB) : '') : ''}</p></div>
    <div class="riep-box"><h4>Il vostro stile</h4><p>${c.stile.s.length ? esc(c.stile.s.join(', ')) : 'Da scegliere insieme'}</p>${c.stile.c.length ? `<div class="pallini">${c.stile.c.map(n => `<i><s style="background:${(COLORI.find(x => x[0] === n) || [, '#ccc'])[1]}"></s>${esc(n)}</i>`).join('')}</div>` : ''}${c.stile.note ? `<p style="margin-top:6px">${esc(c.stile.note)}</p>` : ''}</div>
    <div class="riep-box"><h4>Budget</h4><p>${c.budget.min || c.budget.max ? `${c.budget.min ? 'da ' + eur(c.budget.min) : ''} ${c.budget.max ? 'fino a ' + eur(c.budget.max) : ''}` : 'Da definire'}<br>Pacchetto: ${esc(c.budget.pacchetto)}</p></div>
    <div class="riep-box" style="grid-column:1/-1"><h4>Di cosa ci occupiamo</h4>${serv.length ? `<ul>${serv.map(s => `<li>${esc(s)}${c.servizi[s].note ? ': ' + esc(c.servizi[s].note) : ''}</li>`).join('')}</ul>` : '<p>Da scegliere insieme</p>'}</div>
    ${c.scalettaDes.length ? `<div class="riep-box" style="grid-column:1/-1"><h4>La vostra giornata</h4><ul>${c.scalettaDes.filter(r => r.cosa).map(r => `<li>${esc(r.ora || '')} ${esc(r.cosa)}</li>`).join('')}</ul></div>` : ''}
    ${risposte.length ? `<div class="riep-box" style="grid-column:1/-1"><h4>Quello che ci avete raccontato</h4><ul>${risposte.map(([k, v]) => `<li><b>${esc(domTesto(k))}</b> ${esc(v)}</li>`).join('')}</ul></div>` : ''}
    ${(c.ispirazioni || []).length ? `<div class="riep-box" style="grid-column:1/-1"><h4>Le vostre ispirazioni</h4><div class="foto-griglia piccola">${c.ispirazioni.map(f => `<figure><img src="${f}" alt=""></figure>`).join('')}</div></div>` : ''}
  </div></div>`;
}
function testoPerClaude(c){
  const serv = SERVIZI.filter(s => c.servizi[s]?.on).map(s => s + (c.servizi[s].note ? ` (${c.servizi[s].note})` : ''));
  const risp = Object.entries(c.domande).filter(([, v]) => v && v.trim()).map(([k, v]) => { const [g, i] = k.split('_'); return `- ${DOMANDE[g]?.[+i]} ${v}`; });
  return `Sono un event planner di Suprema Event. Ti passo gli appunti di una videochiamata con un cliente (senza telefono né email). Aiutami a: 1) riassumere in poche righe cosa desidera; 2) proporre le voci del preventivo; 3) suggerire 3 domande da fare al prossimo contatto. Scrivi in italiano semplice.

Festa: ${c.festa.tipo}, ${dLungo(c.festa.data)}${c.festa.flessibile ? ' (data flessibile)' : ''}, ${c.festa.ospiti || '?'} ospiti${c.festa.bambini ? ` di cui ${c.festa.bambini} bambini` : ''}, ${c.festa.momento}, zona ${c.festa.zona || 'da definire'}
Location: ${c.festa.location}${c.festa.locNome ? ' - ' + c.festa.locNome : ''}${c.festa.aperto ? ' (all\'aperto)' : ''}
Stile: ${c.stile.s.join(', ') || 'da definire'}; colori: ${c.stile.c.join(', ') || 'da definire'}${c.stile.note ? '; ' + c.stile.note : ''}
Servizi: ${serv.join('; ') || 'da definire'}
Budget: ${c.budget.min || '?'} - ${c.budget.max || '?'} €, pacchetto ${c.budget.pacchetto}${c.budget.note ? '; ' + c.budget.note : ''}
Scaletta desiderata: ${c.scalettaDes.filter(r => r.cosa).map(r => `${r.ora || ''} ${r.cosa}`).join('; ') || 'da definire'}
Risposte alle domande:
${risp.join('\n') || '- nessuna'}
Appunti: ${c.appunti.testo || '-'}
Prossimi passi: ${c.appunti.prossimi || '-'}`;
}

/* ================= 2. Bozze in approvazione ================= */
function creaDocs(c){
  const pr = c.presunto;
  const righe = pr?.righe?.length ? pr.righe.map(r => ({...r})) : righeDalListino(c);
  return {preventivo:{numero:`${new Date().getFullYear()}-${String(DB.clienti.filter(x => x.docs).length + 1).padStart(3, '0')}`, righe, scontoPct:pr?.scontoPct || 0, stabilito:pr?.stabilito ?? '', iva:pr?.iva || IVA_OPZ()[0], validita:30, accontoPct:pr?.accontoPct || 30, rata2:'', saldo:'', note:'', stato:'Bozza', storia:[], versioni:[]}, briefing:{aggiunte:'', stato:'Bozza'}};
}
function vBozza(c, tab){
  ROOT = c; briciole([['#bozze', 'Bozze in approvazione'], ['', nome(c)]]);
  const p = c.docs.preventivo; p.versioni ||= [];
  const T = [['preventivo','Preventivo'],['briefing','Briefing'],['scaletta','Scaletta proposta'],['firma','Approvazione e firma'],['cliente','Dati del cliente']];
  let corpo = '';
  if (tab === 'preventivo') corpo = `<div class="campi" style="margin-bottom:14px">${campo('docs.preventivo.numero', 'Numero preventivo')}${campo('docs.preventivo.validita', 'Valido per giorni', {type:'number'})}</div>
    ${righe('docs.preventivo.righe', 'Aggiungi una voce')}${campiPrezzo('docs.preventivo')}
    <div class="campi" style="margin-top:14px">${campo('docs.preventivo.rata2', 'Seconda rata entro', {type:'date'})}${campo('docs.preventivo.saldo', 'Saldo entro', {type:'date'})}${campo('docs.preventivo.note', 'Note per il cliente', {area:true, pieno:true})}</div>
    <h3 class="sezione-t">Versioni</h3><p class="nota" style="margin-top:-4px">Salvate una versione prima di cambiare molto: potete tornarci quando volete.</p>
    ${p.versioni.length ? `<ul class="lista">${p.versioni.map((v, i) => `<li><span>Versione ${i + 1} · ${quando(v.t)} · ${eur(v.tot)}</span><button type="button" class="btn btn-piccolo" data-az="ripristinaV" data-i="${i}">Ripristina</button></li>`).join('')}</ul>` : ''}
    <button type="button" class="btn btn-piccolo" data-az="salvaV" style="margin-top:8px">Salva questa versione</button>`;
  if (tab === 'briefing') corpo = `<p class="nota" style="margin:0 0 12px">Il briefing si compone da solo con gli appunti della videochiamata. Aggiungete qui quello che manca.</p>${campo('docs.briefing.aggiunte', 'Aggiunte al briefing', {area:true, rows:6, pieno:true, mic:true})}<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-linea" data-az="doc" data-d="briefing">Vedi il briefing completo</button></div>`;
  if (tab === 'scaletta') corpo = `${righe('scalettaProp', 'Aggiungi un momento')}<div style="margin-top:12px"><button type="button" class="btn btn-linea" data-az="doc" data-d="scaletta">Vedi la scaletta</button></div>`;
  if (tab === 'firma') corpo = `<h3 class="sezione-t">Approvazione del budget</h3>${spunta('appr.budget', 'Il cliente ha approvato il budget del preventivo', 'render')}
    ${c.appr.budget ? `<div class="campi" style="margin-top:10px">${campo('appr.dataBudget', 'Approvato il', {type:'date'})}${campo('appr.come', 'Come', {sel:['In videochiamata','Su WhatsApp','Per email','Di persona']})}</div>` : ''}
    <h3 class="sezione-t">Firma del preventivo</h3>
    ${c.appr.firma ? `<div class="firma-salvata"><img src="${c.appr.firma.img}" alt="Firma di ${esc(c.appr.firma.nome)}"><p class="nota">Firmato da <b>${esc(c.appr.firma.nome)}</b> il ${quando(c.appr.firma.data)}</p><button type="button" class="btn btn-piccolo" data-az="rifaiFirma">Rifai la firma</button></div>`
      : `<div class="firma-box"><p class="nota" style="margin:0">Il cliente firma qui con il dito o con il mouse, di persona o condividendo lo schermo. La firma online dal telefono del cliente arriva quando la X-DISK sarà online.</p>
        <canvas id="firma" aria-label="Spazio per la firma"></canvas>
        <div class="campi"><label class="campo"><span>Nome di chi firma</span><input id="firmaNome" value="${esc(c.cliente.nome)}"></label><label class="spunta" style="align-self:end"><input type="checkbox" id="firmaOk"><span>Accetta il preventivo n. ${esc(p.numero)} e ha letto l'<a href="../privacy.html" target="_blank">informativa privacy</a></span></label></div>
        <fieldset class="consensi"><legend>Consensi facoltativi del cliente</legend>
          <label class="spunta"><input type="checkbox" id="consFoto"><span>Possiamo mostrare le foto della festa sul sito e sui social</span></label>
          <label class="spunta"><input type="checkbox" id="consRic"><span>Possiamo scrivere per gli anniversari della festa</span></label>
          <label class="spunta"><input type="checkbox" id="consNews"><span>Possiamo mandare novità e offerte</span></label></fieldset>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-linea" id="firmaPulisci">Cancella e rifai</button><button type="button" class="btn btn-verde" id="firmaSalva">Salva la firma</button></div></div>`}`;
  if (tab === 'cliente') corpo = `<div class="campi">${campo('cliente.nome', 'Nome o nomi')}${campo('cliente.tel', 'Telefono / WhatsApp', {type:'tel'})}${campo('cliente.email', 'Email', {type:'email'})}${campo('cliente.cf', 'Codice fiscale o P. IVA')}${campo('cliente.indirizzo', 'Indirizzo', {pieno:true})}${campo('cliente.fatturazione', 'Dati per la fattura elettronica (PEC o codice destinatario, ragione sociale)', {pieno:true})}${campo('festa.tipo', 'Tipo di festa', {sel:TIPI})}${campo('festa.data', 'Data', {type:'date'})}${campo('festa.ospiti', 'Ospiti', {type:'number'})}${campo('festa.locNome', 'Location')}${campo('planner', 'Event planner', {sel:PLANNER_SEL})}</div><p class="nota">Questi dati servono per il contratto e per la fattura.</p>`;
  const idx = STATI_DOC.indexOf(p.stato);
  const pronto = c.appr.budget && c.appr.firma;
  return `<div class="testa-vista"><div><h1>${esc(nome(c))}</h1><p>${esc(c.festa.tipo)} · ${dLungo(c.festa.data)}${c.festa.ospiti ? ' · ' + c.festa.ospiti + ' ospiti' : ''}</p></div><a class="btn btn-linea" href="#call/${c.id}" data-az="tornaCall">Riporta in videochiamata</a></div>
  <div class="doppio"><div class="foglio-lavoro">
    <nav class="tabs" aria-label="Documenti in bozza">${T.map(([k, t]) => `<a href="#bozze/${c.id}/${k}" class="${k === tab ? 'on' : ''}">${t}</a>`).join('')}</nav>${corpo}</div>
  <aside class="lato">
    <div class="riquadro"><h3>Bacheca del preventivo</h3><ul class="bacheca">${STATI_DOC.map((s, i) => `<li class="${i <= idx ? 'fatto' : i === idx + 1 ? 'ora' : ''}"><i>${i <= idx ? '✓' : ''}</i>${s}</li>`).join('')}</ul>
      <div style="display:grid;gap:8px;margin-top:12px">
        <button type="button" class="btn btn-linea" data-az="doc" data-d="preventivo">Anteprima per il cliente</button>
        <button type="button" class="btn btn-linea" data-az="inviaWa">Invia su WhatsApp</button>
        <button type="button" class="btn btn-linea" data-az="inviaMail">Invia per email</button>
        ${idx < 2 ? '<button type="button" class="btn btn-piccolo" data-az="segna" data-s="Visto dal cliente">Il cliente l\'ha visto</button>' : ''}
      </div></div>
    ${staff() ? '' : '<div class="riquadro" id="stimaBox"></div>'}
    <div class="riquadro"><h3>Per diventare definitivo</h3><ul class="bacheca condizioni">
      <li class="${c.appr.budget ? 'fatto' : ''}"><i>${c.appr.budget ? '✓' : ''}</i>Budget approvato dal cliente</li>
      <li class="${c.appr.firma ? 'fatto' : ''}"><i>${c.appr.firma ? '✓' : ''}</i>Preventivo firmato</li></ul>
      <button type="button" class="btn btn-verde" style="width:100%;margin-top:12px" data-az="aDef" ${pronto ? '' : 'disabled'}>Trasferisci nella X-DISK definitiva</button>
      <p class="nota">${pronto ? 'Al trasferimento si creano il PIN e l\'area clienti.' : 'Completate i due passi nella scheda «Approvazione e firma».'}</p></div>
    <div class="riquadro"><h3>Se non va in porto</h3>${formPerdi()}<p class="nota">La scheda resta in archivio con il motivo: serve per le statistiche.</p><button type="button" class="btn btn-piccolo" data-az="perClaude" style="margin-top:6px">Copia per Claude</button></div>
    <div class="riquadro"><h3>Storia</h3><ul class="storia">${(c.storia || []).slice(0, 8).map(s => `<li><time>${quando(s.t)}</time><span>${esc(s.testo)}</span></li>`).join('')}</ul></div>
  </aside></div>`;
}
function aggiornaTot(){
  const box = $('totali'), sb = $('stimaBox');
  if (!ROOT?.id) return;
  if (box) {
    const p = getP(ROOT, box.dataset.p); if (!p) return;
    (p.righe || []).forEach((r, i) => { const el = $('rt-' + i); if (el) el.textContent = eur((+r.qta || 0) * (+r.prezzo || 0)); });
    box.innerHTML = htmlTotali(p, totDi(p));
  }
  if (sb && !staff()) sb.innerHTML = boxStima(stimaFesta(ROOT));
  if (SCHERMO.modo === 'prev' && ROOT.stato === 'call' && $('schermo')) $('schermo').innerHTML = presuntoCliente(ROOT);
}

/* Firma */
function attivaFirma(){
  const cv = $('firma'), ctx = cv.getContext('2d');
  const dpr = devicePixelRatio || 1; cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; ctx.scale(dpr, dpr);
  ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#142A4E';
  let giu = false, segni = false;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { giu = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pt(e)); };
  cv.onpointermove = e => { if (!giu) return; ctx.lineTo(...pt(e)); ctx.stroke(); segni = true; };
  cv.onpointerup = cv.onpointercancel = () => giu = false;
  $('firmaPulisci').onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); segni = false; };
  $('firmaSalva').onclick = () => {
    const n = $('firmaNome').value.trim();
    if (!segni) return avviso('Manca la firma');
    if (!n) return avviso('Scrivete il nome di chi firma');
    if (!$('firmaOk').checked) return avviso('Serve la spunta di accettazione');
    const ora = new Date().toISOString();
    ROOT.appr.firma = {img:cv.toDataURL('image/png'), nome:n, data:ora};
    ROOT.consensi = {...(ROOT.consensi || {}), privacy:true, privacyData:ora.slice(0, 10), foto:$('consFoto').checked, ricorrenze:$('consRic').checked, marketing:$('consNews').checked, dataConsensi:ora.slice(0, 10)};
    ROOT.docs.preventivo.stato = 'Firmato'; ROOT.docs.preventivo.storia.push({t:Date.now(), s:'Firmato'});
    storia(ROOT, 'Preventivo firmato da ' + n); salva(); render(); avviso('Firma salvata');
  };
}
