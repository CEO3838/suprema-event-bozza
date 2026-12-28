/* X-DISK · Point: il riflesso dell'area privata di ogni cliente.
   Il Point nasce qui quando la festa passa nel definitivo. Il cliente lo apre con il link e il PIN,
   lo vede in sola lettura e può solo scrivere richieste o fissare un appuntamento. */
const K_RIC = 'se_richieste', K_APP = 'se_appuntamenti', K_NASC = 'se_point_nascosti';
const MAX_RICHIESTE = 3;
const PIN_PROVA = ['404040', '181818'];
const leggiLS = (k, d = []) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const scriviLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const idPoint = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('');
const linkPoint = c => `${areaUrl}#point=${c.point?.id || ''}`;
const msgPoint = c => `Ciao ${nome(c).replace(/^Esempio · /, '')}! La vostra area privata Suprema Event è pronta: ${c.festa.tipo.toLowerCase()} del ${dLungo(c.festa.data)}.\n\nDa qui vedete in tempo reale le vostre scelte, i conti, i documenti e come procedono i preparativi. Se volete cambiare qualcosa, scriveteci dalla sezione «Richieste».\n\nLink: ${linkPoint(c)}\nIl vostro PIN: ${c.pin}\n\nTenete il PIN per voi: è la chiave della vostra area. A presto!`;

/* Richieste e appuntamenti scritti dal cliente nella sua area */
const richiesteDi = pin => leggiLS(K_RIC).filter(r => r.pin === pin).sort((a, b) => b.t - a.t);
const appuntamentiDi = pin => leggiLS(K_APP).filter(a => a.pin === pin).sort((a, b) => b.t - a.t);
const daContare = pin => { const ult = appuntamentiDi(pin)[0]?.t || 0; return richiesteDi(pin).filter(r => r.t > ult).length; };
const nuoveRichieste = () => leggiLS(K_RIC).filter(r => r.stato === 'Nuova');
const appDaConfermare = () => leggiLS(K_APP).filter(a => a.stato === 'Richiesto');
function cambiaRichiesta(id, f){ const l = leggiLS(K_RIC), r = l.find(x => x.id === id); if (r) { f(r); scriviLS(K_RIC, l); } return r; }
function cambiaApp(id, f){ const l = leggiLS(K_APP), a = l.find(x => x.id === id); if (a) { f(a); scriviLS(K_APP, l); } return a; }

/* Tutto quello che il cliente vede: lo genera la X-DISK */
function recordPoint(c){
  const I = IMP(), p = c.docs?.preventivo, t = c.docs ? totPrev(c) : null;
  const pagato = somma((c.pagamenti || []).filter(x => x.pagato), x => x.importo);
  const ck = (c.checklist || []).filter(x => !/questionario/i.test(x.t));
  const docs = [...docDefinitivi(c), {nome:'Informativa privacy', d:'mod', m:'privacy'}, {nome:'Liberatoria foto e video', d:'mod', m:'liberatoria'}, {nome:'Menù e allergie degli ospiti (da compilare)', d:'mod', m:'allergie'}, {nome:'Scheda cliente e fatturazione', d:'mod', m:'anagrafica'}];
  return {pin:c.pin, point:c.point?.id || '', attivo:c.point?.attivo !== false, esempio:!!c.esempio,
    nome:nome(c).replace(/^Esempio · /, ''), evento:c.festa.tipo, data:c.festa.data, ospiti:+c.festa.ospiti || null,
    planner:c.planner || 'G', passo:+c.passo || 3, creato:c.creato, aggiornato:Date.now(), daXdisk:true,
    festa:{momento:c.festa.momento, location:c.festa.locNome || c.festa.location, zona:c.festa.zona, aperto:!!c.festa.aperto, pianoB:c.festa.pianoB, bambini:c.festa.bambini},
    scelte:{servizi:SERVIZI.filter(s => c.servizi[s]?.on).map(s => [s, c.servizi[s].note || '']), stili:c.stile?.s || [], colori:c.stile?.c || [], noteStile:c.stile?.note || '', pacchetto:c.budget?.pacchetto || ''},
    voci:(p?.righe || []).filter(r => r.voce).map(r => [r.voce, r.qta]),
    conti:t ? {numero:p.numero, sconto:t.sc, imp:t.imp, iva:t.iva, tot:t.tot, ivaTesto:p.iva, acconto:t.acconto, pagato, residuo:Math.max(0, t.tot - pagato), punti:t.punti} : null,
    scaletta:(c.scaletta || []).filter(r => r.cosa).map(r => [r.ora || '', r.cosa]),
    fornitori:(c.fornEv || []).map(f => [f.cat || f.nome || 'Fornitore', f.stato === 'Confermato', f.stato]),
    pagamenti:(c.pagamenti || []).map(x => [x.voce, x.data, !!x.pagato, +x.importo || 0]),
    preparativi:ck.map(x => [x.t, !!x.ok, x.scad || '']),
    documenti:docs.map(d => ({nome:d.nome, html:documento(c, d.d, d.i, d.m)})),
    agg:(c.agg || []).map(a => [a.data, a.testo]), galleria:c.dopo?.galleria || '',
    ospitiConf:(c.ospiti || []).filter(o => o.conf === 'Sì').length, ospitiTot:(c.ospiti || []).length,
    punti:puntiCliente(c).anno, euroPunto:+I.euroPunto || 10,
    benessere:`Sconto del ${I.benessereSconto}% su un momento di benessere${I.benesserePartner ? ' presso ' + I.benesserePartner : ' presso i nostri partner (in definizione)'}. Stato: ${(c.benessere?.stato || 'da proporre').toLowerCase()}.`};
}
function creaPoint(c){ c.point ||= {id:idPoint(), creato:Date.now(), attivo:true}; c.point.attivo = true; }

/* ---------- Vista nella scheda del cliente ---------- */
function vPointCliente(c){
  const r = richiesteDi(c.pin), a = appuntamentiDi(c.pin), n = daContare(c.pin), on = c.point?.attivo !== false;
  const stati = ['Nuova', 'Presa in carico', 'Fatta', 'Non possibile'];
  return `<div class="pin-box"><div><span style="font-size:14px;opacity:.8">Point ${on ? 'attivo' : 'sospeso'} · PIN</span><br><b>${esc(c.pin)}</b><br><span style="font-size:13px;opacity:.8;word-break:break-all">${esc(linkPoint(c))}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${on ? `<button type="button" class="btn btn-oro" data-az="copiaPoint">Copia il messaggio con link e PIN</button>${c.cliente.tel ? `<a class="btn btn-filo" href="${wa(c.cliente.tel, msgPoint(c))}" target="_blank" rel="noopener">Manda su WhatsApp</a>` : ''}${c.cliente.email ? `<a class="btn btn-filo" href="mailto:${esc(c.cliente.email)}?subject=${encodeURIComponent('La vostra area Suprema Event')}&body=${encodeURIComponent(msgPoint(c))}">Manda per email</a>` : ''}<a class="btn btn-filo" href="${esc(linkPoint(c))}" target="_blank" rel="noopener">Apri come il cliente</a>` : ''}
    <button type="button" class="btn btn-filo" data-az="statoPoint">${on ? 'Sospendi il Point' : 'Riattiva il Point'}</button></div></div>
  <p class="nota">Il Point è il riflesso di questa scheda: scelte, conti, documenti, preparativi e aggiornamenti arrivano al cliente da soli a ogni modifica. Il cliente lo vede in sola lettura e può solo scrivere richieste. Dopo ${MAX_RICHIESTE} richieste gli proponiamo un appuntamento con ${esc(nomePl(c.planner))}.</p>
  <h3 class="sezione-t">Richieste del cliente <span class="chip ${n >= MAX_RICHIESTE ? 'oro' : ''}">${n} di ${MAX_RICHIESTE} dall'ultimo appuntamento</span></h3>
  ${r.length ? `<div class="richieste">${r.map(x => `<div class="richiesta ${x.stato === 'Nuova' ? 'nuova' : ''}"><div class="r-testa"><b>${esc(x.tipo)}${x.sezione ? ' · ' + esc(x.sezione) : ''}</b><time>${quando(x.t)}</time></div><p>${esc(x.testo)}</p>
    <div class="campi"><label class="campo"><span>Stato</span><select data-ric-stato="${x.id}">${stati.map(s => `<option ${s === x.stato ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="campo pieno"><span>Risposta al cliente (la vede nella sua area)</span><textarea rows="2" id="risp-${x.id}">${esc(x.risposta || '')}</textarea></label></div>
    <div style="margin-top:8px"><button type="button" class="btn btn-piccolo" data-az="rispondi" data-id="${x.id}">Invia la risposta</button></div></div>`).join('')}</div>` : '<p class="vuoto">Nessuna richiesta per ora.</p>'}
  ${(() => { let u = ''; try { u = localStorage.getItem('se_lista_' + c.pin) || ''; } catch {} return `<h3 class="sezione-t">Lista regali del cliente</h3>${u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></p>` : '<p class="vuoto">Il cliente non ha ancora collegato una lista regali.</p>'}`; })()}
  <h3 class="sezione-t">Appuntamenti chiesti dal cliente</h3>
  ${a.length ? `<ul class="lista">${a.map(x => `<li><span><b>${esc(x.modo)}</b> · ${dLungo(x.data)} alle ${esc(x.ora)}${x.nota ? ' · ' + esc(x.nota) : ''}</span>${x.stato === 'Richiesto' ? `<button type="button" class="btn btn-piccolo" data-az="confermaApp" data-id="${x.id}">Conferma</button>` : `<span class="chip verde">${esc(x.stato)}</span>`}</li>`).join('')}</ul>` : '<p class="vuoto">Nessun appuntamento chiesto.</p>'}`;
}

/* ---------- Elenco di tutti i Point ---------- */
function vPointTutti(){
  const l = DB.clienti.filter(c => c.stato === 'definitivo' && c.point);
  const prova = DB.clienti.some(c => c.pointProva);
  return `<p class="nota" style="margin-top:0">Ogni festa confermata ha il suo Point: l'area privata del cliente, generata da qui. Le richieste e gli appuntamenti chiesti dai clienti arrivano in questa pagina.</p>
  <div class="tab-wrap"><table class="tab"><thead><tr><th>Cliente</th><th>Festa</th><th>Data</th><th>PIN</th><th class="n">Richieste nuove</th><th class="n">Appuntamenti da confermare</th><th>Stato</th></tr></thead><tbody>
  ${l.map(c => { const nr = richiesteDi(c.pin).filter(r => r.stato === 'Nuova').length, na = appuntamentiDi(c.pin).filter(a => a.stato === 'Richiesto').length;
    return `<tr class="cliccabile" data-vai="#def/c/${c.id}/point"><td><a href="#def/c/${c.id}/point">${esc(nome(c))}</a>${c.esempio ? ' <span class="chip esempio">Esempio</span>' : ''}</td><td>${esc(c.festa.tipo)}</td><td>${dIt(c.festa.data)}</td><td>${esc(c.pin)}</td><td class="n">${nr ? `<span class="chip oro">${nr}</span>` : '0'}</td><td class="n">${na ? `<span class="chip oro">${na}</span>` : '0'}</td><td><span class="chip ${c.point.attivo !== false ? 'verde' : ''}">${c.point.attivo !== false ? 'Attivo' : 'Sospeso'}</span></td></tr>`; }).join('') || '<tr><td colspan="7" class="vuoto">Nessun Point: nasce da solo quando una festa passa nel definitivo.</td></tr>'}</tbody></table></div>
  <h3 class="sezione-t">Point di prova</h3><p class="nota" style="margin-top:-4px">Due feste complete per provare e mostrare l'area clienti: un compleanno (PIN 404040) e un diciottesimo (PIN 181818). Si cancellano con un tocco.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap">${prova ? '<button type="button" class="btn btn-linea" data-az="togliPointProva">Cancella i Point di prova</button>' : '<button type="button" class="btn btn-blu" data-az="creaPointProva">Crea i Point di prova</button>'}</div>`;
}

/* ---------- Point di prova: compleanno e diciottesimo ---------- */
function creaPointProva(){
  togliPointProva(true);
  const fai = (dati) => {
    const c = nuovoCliente(); DB.clienti.shift(); c.esempio = true; c.pointProva = true; c.pin = dati.pin; c.planner = dati.planner;
    c.point = {id:dati.point, creato:Date.now(), attivo:true};
    Object.assign(c.cliente, dati.cliente); Object.assign(c.festa, dati.festa); c.stile = dati.stile; c.servizi = dati.servizi;
    Object.assign(c.budget, dati.budget); c.scalettaDes = dati.scaletta.map(([ora, cosa]) => ({ora, cosa})); c.scalettaProp = c.scalettaDes.map(r => ({...r}));
    c.domande = dati.domande || {}; c.appunti.testo = dati.appunti || '';
    presuntoDi(c); c.presunto.righe = dati.righe.map(([voce, qta, prezzo, costo]) => ({voce, qta, prezzo, costo}));
    c.presunto.scontoPct = dati.sconto; c.docs = creaDocs(c); Object.assign(c.docs.preventivo, {numero:dati.numero, rata2:piuGiorni(dati.rata2), stato:'Firmato', note:dati.notePrev || ''});
    c.docs.briefing.stato = 'Approvato';
    c.appr = {budget:true, dataBudget:piuGiorni(-dati.firmato), come:'In videochiamata', firma:null};
    c.consensi = {privacy:true, foto:true, ricorrenze:true, marketing:false, allergie:true, dataConsensi:piuGiorni(-dati.firmato)};
    trasferisciDef(c);
    c.confermato = Date.now() - dati.firmato * 864e5;
    c.pagamenti[0].pagato = true; c.pagamenti[0].data = piuGiorni(-dati.firmato + 1);
    dati.forn.forEach(([cat, n, stato]) => { const f = c.fornEv.find(x => x.cat === cat); if (f) { f.nome = n; f.stato = stato; } });
    c.checklist.slice(0, dati.fatti).forEach(x => x.ok = true);
    c.scaletta = dati.scalettaDef.map(([ora, cosa, chi]) => ({ora, cosa, chi:chi || ''}));
    c.ospiti = dati.ospiti.map(([n, conf, tavolo, menu, allergie]) => ({nome:n, tel:'', gruppo:'', conf, tavolo, menu, allergie:allergie || ''}));
    c.agg = dati.agg.map(([g, testo]) => ({data:piuGiorni(g), testo}));
    c.benessere = {stato:'Proposto', partner:'', data:'', costo:''};
    c.storia.push({t:Date.now(), testo:'Point di prova creato'});
    DB.clienti.unshift(c); return c;
  };
  const a = fai({pin:'404040', point:'provacompleanno', planner:'G', numero:'PROVA-040', sconto:5, rata2:15, firmato:20, fatti:6,
    cliente:{nome:'Esempio · Giulia Romano', fonte:'Instagram', decide:'Il marito Andrea', cf:'RMNGLI86A41H501X', indirizzo:'Via dei Gelsomini 12, 00100 Roma', email:'giulia.romano@esempio.it', tel:'+39 333 000 0040'},
    festa:{tipo:'Compleanno', data:piuGiorni(40), ospiti:60, bambini:6, zona:'Roma', location:'Già scelta', locNome:'Terrazza sul lago (esempio)', momento:'Sera', aperto:true, pianoB:'Veranda chiusa della terrazza, già prenotata'},
    stile:{s:['Elegante', 'Luci e stelle'], c:['Oro', 'Avorio', 'Verde salvia'], note:'Numeri 4 e 0 in palloncini oro, arco organico avorio e salvia all\'ingresso, candele sui tavoli'},
    servizi:{Location:{on:true, note:'Terrazza con vista lago'}, Catering:{on:true, note:'Apericena a buffet con angolo crudi'}, Torta:{on:true, note:'Due piani, crema chantilly e frutti di bosco'}, 'Allestimenti con palloncini':{on:true, note:'Numeri 40 oro e arco organico'}, 'Musica e DJ':{on:true, note:'DJ set anni 2000'}, 'Foto e video':{on:true, note:'Fotografo per 4 ore'}},
    budget:{min:6000, max:8000, pacchetto:'Signature'},
    scaletta:[['20:00', 'Arrivo degli ospiti e aperitivo'], ['21:00', 'Apericena a buffet'], ['22:30', 'Video a sorpresa degli amici'], ['23:00', 'Torta e brindisi'], ['23:30', 'DJ set']],
    domande:{g_0:'Festa elegante ma rilassata, tanta musica', g_2:'Niente animazione invadente'},
    appunti:'Vuole una sorpresa video preparata dagli amici. Il marito Andrea tiene i contatti con gli amici.',
    righe:[['Coordinamento Sigillo d\'oro ed event planner presente il giorno della festa', 1, 900, 0], ['Location: terrazza sul lago, uso esclusivo serale', 1, 1500, 1200], ['Catering: apericena a buffet', 60, 38, 30], ['Torta personalizzata a due piani', 1, 280, 190], ['Allestimenti con palloncini: numeri 40 oro e arco organico', 1, 520, 230], ['Musica e DJ: DJ set 4 ore', 1, 650, 450], ['Foto e video: fotografo 4 ore', 1, 700, 480]],
    forn:[['Location', 'Terrazza sul lago (esempio)', 'Confermato'], ['Catering', 'Sapori di casa (esempio)', 'Confermato'], ['Allestimenti con palloncini', 'Laboratorio interno Suprema', 'Confermato'], ['Torta', 'Pasticceria Aurora (esempio)', 'Richiesto']],
    scalettaDef:[['18:00', 'Allestimento palloncini e tavoli', 'Staff Suprema'], ['19:30', 'Prova luci e musica', 'DJ'], ['20:00', 'Arrivo degli ospiti e aperitivo', 'Catering'], ['21:00', 'Apericena a buffet', 'Catering'], ['22:30', 'Video a sorpresa degli amici', 'Event planner'], ['23:00', 'Torta e brindisi', 'Pasticceria'], ['23:30', 'DJ set', 'DJ'], ['01:30', 'Fine festa e ritiro allestimenti', 'Staff Suprema']],
    ospiti:[['Andrea Romano', 'Sì', 1, 'Standard'], ['Marta Gentile', 'Sì', 1, 'Vegetariano'], ['Luca Ferri', 'In attesa', 2, 'Standard'], ['Sara Conti', 'Sì', 2, 'Senza glutine', 'Celiachia']],
    agg:[[-1, 'La pasticceria ci manda domani le prove di colore per la torta.'], [-6, 'Catering confermato: apericena con angolo crudi.'], [-12, 'Location confermata. Abbiamo bloccato anche la veranda come piano B se piove.'], [-19, 'Preventivo firmato e acconto ricevuto. Benvenuti in Suprema Event!']]});
  const b = fai({pin:'181818', point:'provadiciottesimo', planner:'A', numero:'PROVA-018', sconto:0, rata2:25, firmato:14, fatti:4,
    cliente:{nome:'Esempio · Famiglia Russo per Matteo', fonte:'Passaparola', decide:'Matteo sceglie musica e tema', cf:'RSSPLA75C10H501Y', indirizzo:'Viale delle Magnolie 8, 00100 Roma', email:'famiglia.russo@esempio.it', tel:'+39 333 000 0018'},
    festa:{tipo:'Diciottesimo', data:piuGiorni(75), ospiti:110, bambini:0, zona:'Castelli Romani', location:'Già scelta', locNome:'Villa con piscina (esempio)', momento:'Sera', aperto:true, pianoB:'Tensostruttura trasparente sul prato'},
    stile:{s:['Moderno', 'Festa in piscina'], c:['Blu notte', 'Oro', 'Argento'], note:'Tema «Notte di stelle»: palloncini blu notte, oro e argento, scritta MATTEO 18 luminosa'},
    servizi:{Location:{on:true, note:'Villa con piscina e prato'}, Catering:{on:true, note:'Finger food e postazione pizza'}, Torta:{on:true, note:'Torta scenografica con il numero 18'}, 'Allestimenti con palloncini':{on:true, note:'Colonne e soffitto di palloncini blu notte e oro'}, 'Musica e DJ':{on:true, note:'DJ e vocalist'}, 'Luci e audio':{on:true, note:'Luci sul prato e in piscina'}, 'Foto e video':{on:true, note:'Photobooth con stampe istantanee'}, 'Hostess e staff':{on:true, note:'Due addetti alla sicurezza'}},
    budget:{min:9000, max:12000, pacchetto:'Signature'},
    scaletta:[['21:00', 'Ingresso e benvenuto'], ['21:30', 'Finger food'], ['23:30', 'Taglio della torta e video dei 18 anni'], ['00:00', 'DJ e vocalist']],
    domande:{g_0:'Festa spettacolare, tema notte di stelle', g_2:'Nessun alcolico per i minorenni'},
    appunti:'Molti invitati ancora minorenni: braccialetti per distinguere chi può bere, niente superalcolici, sicurezza all\'ingresso.',
    righe:[['Coordinamento ed event planner presente il giorno della festa', 1, 1100, 0], ['Location: villa con piscina, uso esclusivo serale', 1, 2200, 1800], ['Catering: finger food e postazione pizza', 110, 28, 21], ['Torta scenografica con il numero 18', 1, 380, 260], ['Allestimenti con palloncini: colonne, soffitto e scritta MATTEO 18', 1, 950, 420], ['Musica e DJ: DJ e vocalist 5 ore', 1, 1200, 850], ['Luci e audio per prato e piscina', 1, 800, 560], ['Photobooth con stampe istantanee', 1, 550, 380], ['Sicurezza: due addetti', 2, 180, 140]],
    forn:[['Location', 'Villa con piscina (esempio)', 'Confermato'], ['Musica e DJ', 'Sound Night (esempio)', 'Confermato'], ['Allestimenti con palloncini', 'Laboratorio interno Suprema', 'Confermato'], ['Catering', 'Forno e Fuoco (esempio)', 'Richiesto']],
    scalettaDef:[['17:00', 'Allestimento palloncini e luci', 'Staff Suprema'], ['20:00', 'Prova audio e luci', 'DJ e tecnico luci'], ['21:00', 'Ingresso, braccialetti e benvenuto', 'Hostess e sicurezza'], ['21:30', 'Finger food e postazione pizza', 'Catering'], ['23:30', 'Taglio della torta e video dei 18 anni', 'Event planner'], ['00:00', 'DJ e vocalist', 'DJ'], ['02:00', 'Fine festa e navetta per gli ospiti', 'Event planner']],
    ospiti:[['Matteo Russo', 'Sì', 1, 'Standard'], ['Giorgia Leone', 'Sì', 1, 'Vegetariano'], ['Davide Marino', 'In attesa', 2, 'Standard'], ['Elisa Fontana', 'Sì', 2, 'Senza lattosio', 'Intolleranza al lattosio']],
    agg:[[-2, 'DJ e vocalist confermati. Matteo ci manda la sua playlist entro due settimane.'], [-8, 'Villa confermata: piscina illuminata e tensostruttura pronta se piove.'], [-13, 'Preventivo firmato e acconto ricevuto. Benvenuti in Suprema Event!']]});
  // Due richieste di prova sul diciottesimo: una già risolta, una presa in carico. Quelle scritte dai clienti restano.
  const l = leggiLS(K_RIC), prova = [{id:'prova-r1', pin:b.pin, t:Date.now() - 5 * 864e5, tipo:'Modifica', sezione:'Stile e colori', testo:'Possiamo aggiungere l\'argento ai colori dei palloncini?', stato:'Fatta', risposta:'Fatto! Abbiamo aggiunto l\'argento: lo vedete nelle vostre scelte.', letta:true},
    {id:'prova-r2', pin:b.pin, t:Date.now() - 1 * 864e5, tipo:'Richiesta', sezione:'La giornata', testo:'Vorremmo una navetta a fine festa per gli amici che non guidano.', stato:'Presa in carico', risposta:'Stiamo chiedendo due preventivi, vi aggiorniamo entro venerdì.'}];
  prova.forEach(r => { if (!l.some(x => x.id === r.id)) l.push(r); });
  scriviLS(K_RIC, l);
  scriviLS(K_NASC, leggiLS(K_NASC).filter(p => !PIN_PROVA.includes(p)));
  salva(); [a, b].forEach(syncArea);
  return [a, b];
}
function togliPointProva(silenzioso){
  DB.clienti = DB.clienti.filter(c => !c.pointProva);
  let l; try { l = JSON.parse(localStorage.getItem('se_pin_clienti') || '[]'); } catch { l = []; }
  try { localStorage.setItem('se_pin_clienti', JSON.stringify(l.filter(x => !PIN_PROVA.includes(x.pin)))); } catch {}
  if (!silenzioso) {
    scriviLS(K_RIC, leggiLS(K_RIC).filter(r => !PIN_PROVA.includes(r.pin)));
    scriviLS(K_APP, leggiLS(K_APP).filter(r => !PIN_PROVA.includes(r.pin)));
    scriviLS(K_NASC, [...new Set([...leggiLS(K_NASC), ...PIN_PROVA])]);
  }
  salva();
}

/* Le feste già confermate prima dei Point ricevono il loro */
if (DB.clienti.some(c => c.stato === 'definitivo' && !c.point)) { DB.clienti.filter(c => c.stato === 'definitivo' && !c.point).forEach(creaPoint); try { localStorage.setItem(K, JSON.stringify(DB)); } catch {} }
