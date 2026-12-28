/* X-DISK · documenti stampabili e modulistica, su carta intestata con spazio per timbro e firma */
const V = (x, w = 180) => x !== '' && x != null ? esc(x) : `<span class="linea" style="min-width:${w}px"></span>`;
const intesta = () => `<div class="intesta"><img src="../marchio/sigillo-su-avorio.svg" alt=""><div><b>Suprema Event</b><span>Giuliano Caratelli +39 347 442 9091 · Alba Galeotti +39 388 064 0372 · eventi@supremaofficial.com</span></div></div>`;
const piedeDoc = () => `<div class="piede-doc">${LEGALE}</div>`;
const timbro = () => `<div class="timbro">${IMP().timbroImg ? `<img src="${IMP().timbroImg}" alt="Timbro">` : 'Timbro'}</div>`;
const firme = (sx, dx, imgDx = '') => `<div class="firme"><div>${sx}${timbro()}</div><div>${dx}${imgDx}</div></div>`;
const dataLuogo = () => `<p style="margin-top:26px">Luogo e data: ${V('', 260)}</p>`;
const nl = t => esc(t).replace(/\n/g, '<br>');
const parteSuprema = () => `<b>${AZIENDA.nome}</b>, titolare del marchio ${AZIENDA.marchio}, P. IVA ${AZIENDA.piva}, con sede in ${AZIENDA.sede}, email ${AZIENDA.email} (di seguito «Suprema Event»)`;
const parteCliente = c => `<b>${V(c?.cliente?.nome, 220)}</b>, codice fiscale o P. IVA ${V(c?.cliente?.cf, 170)}, residente o con sede in ${V(c?.cliente?.indirizzo, 260)}, telefono ${V(c?.cliente?.tel, 130)}, email ${V(c?.cliente?.email, 180)} (di seguito «il Cliente»)`;
const festaTesto = c => `${V(c?.festa?.tipo, 140)} del ${c?.festa?.data ? dLungo(c.festa.data) : V('', 140)}, presso ${V(c?.festa?.locNome, 200)}, per circa ${V(c?.festa?.ospiti, 50)} ospiti`;
const notaModello = '<p class="nota-modello">Modello da far verificare a un legale o al commercialista prima dell\'uso.</p>';

function tabellaVoci(p, conPrezzi){
  return `<table><thead><tr><th>Voce</th><th class="n">Q.tà</th>${conPrezzi ? '<th class="n">Prezzo</th>' : ''}</tr></thead><tbody>${(p.righe || []).filter(r => r.voce).map(r => `<tr><td>${esc(r.voce)}</td><td class="n">${esc(r.qta)}</td>${conPrezzi ? `<td class="n">${r.prezzo === '' ? 'da definire' : eur((+r.qta || 0) * (+r.prezzo || 0))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}
function tabellaPrezzo(c, p, t){
  const I = IMP(), forf = String(p.iva).startsWith('Non applicata (regime');
  return `<table style="margin-top:10px">${t.sc ? `<tr><td>Sconto riservato</td><td class="n">${pct(t.sc)}</td></tr>` : ''}
    <tr><td><b>Prezzo stabilito${p.iva === 'Inclusa nei prezzi' ? ', IVA inclusa' : forf ? ', senza IVA' : p.iva === 'Da definire' ? ', IVA da definire' : ''}</b></td><td class="n"><b>${eur(t.imp)}</b></td></tr>
    ${t.iva ? `<tr><td>IVA ${I.ivaPerc}%</td><td class="n">${eur(t.iva)}</td></tr><tr><td><b>Totale</b></td><td class="n"><b>${eur(t.tot)}</b></td></tr>` : ''}
    <tr><td>Acconto alla firma (${+p.accontoPct || 0}%)</td><td class="n">${eur(t.acconto)}</td></tr>
    ${p.rata2 ? `<tr><td>Seconda rata entro il ${dIt(p.rata2)}</td><td class="n"></td></tr>` : ''}${c.docs && p === c.docs.preventivo ? `<tr><td>Saldo entro il ${dIt(p.saldo || c.festa.data)}</td><td class="n"></td></tr>` : ''}</table>
    ${forf ? `<p class="piccolo">${NOTA_FORF}</p>` : ''}${I.iban ? `<p class="piccolo">Pagamenti con bonifico intestato a ${AZIENDA.nome}, IBAN ${esc(I.iban)}.</p>` : ''}
    <p class="piccolo">In regalo: sconto del ${I.benessereSconto}% su un momento di benessere${I.benesserePartner ? ' presso ' + esc(I.benesserePartner) : ' presso i nostri partner'}. Con questa festa accumulate circa ${t.punti} punti della Carta Suprema (uno ogni ${I.euroPunto} €).</p>`;
}

function documento(c, d, i, m){
  const bozza = c && c.stato !== 'definitivo' ? '<span class="bozza-filigrana">Bozza</span>' : '';
  const testaCli = c ? `<p>${esc(nome(c))}${c.cliente.email ? ' · ' + esc(c.cliente.email) : ''}${c.cliente.tel ? ' · ' + esc(c.cliente.tel) : ''}<br>${esc(c.festa.tipo)} · ${dLungo(c.festa.data)}${c.festa.ospiti ? ' · ' + c.festa.ospiti + ' ospiti' : ''}${c.festa.locNome ? ' · ' + esc(c.festa.locNome) : ''}</p>` : '';
  if (d === 'mod') return MODULI.find(x => x.k === m).fn({c});
  if (d === 'preventivo') {
    const p = c.docs.preventivo, t = totPrev(c);
    return `${intesta()}<h2>Preventivo n. ${esc(p.numero)}${bozza}</h2>${testaCli}<h3>Cosa comprende</h3>${tabellaVoci(p, false)}${tabellaPrezzo(c, p, t)}
    ${p.note ? `<h3>Note</h3><p>${nl(p.note)}</p>` : ''}<p class="piccolo">Preventivo valido ${+p.validita || 30} giorni. In ogni pacchetto il vostro event planner è presente il giorno della festa. Fanno parte del preventivo il briefing e le condizioni del contratto di organizzazione.</p>
    ${firme(`Per Suprema Event<br>${esc((PLANNER[c.planner] || PLANNER.G)[0])}`, 'Per accettazione', c.appr?.firma ? `<img src="${c.appr.firma.img}" alt="Firma"><span style="font-size:12px">${esc(c.appr.firma.nome)}, ${quando(c.appr.firma.data)}</span>` : '')}${piedeDoc()}`;
  }
  if (d === 'presunto') {
    const p = presuntoDi(c), t = totDi(p);
    return `${intesta()}<h2>Preventivo presunto</h2>${testaCli}<h3>Cosa comprende</h3>${tabellaVoci(p, false)}${tabellaPrezzo(c, p, t)}
    <p class="piccolo">È una stima non vincolante, preparata durante il nostro incontro. Il preventivo definitivo arriva per iscritto dopo il briefing. Stima valida ${+p.validita || 15} giorni.</p>${piedeDoc()}`;
  }
  if (d === 'briefing') return briefingCompleto(c);
  if (d === 'scaletta') {
    const l = (c.stato === 'definitivo' ? c.scaletta : c.scalettaProp) || [];
    return `${intesta()}<h2>Scaletta del giorno${bozza}</h2>${testaCli}<table><thead><tr><th>Ora</th><th>Momento</th><th>Chi</th></tr></thead><tbody>${l.map(r => `<tr><td>${esc(r.ora)}</td><td>${esc(r.cosa)}</td><td>${esc(r.chi || '')}</td></tr>`).join('') || '<tr><td colspan="3">Da definire</td></tr>'}</tbody></table>
    ${(c.contatti || []).length ? `<h3>Contatti del giorno</h3><p>${c.contatti.map(x => `${esc(x.nome)} (${esc(x.ruolo)}) ${esc(x.tel)}`).join(' · ')}</p>` : ''}${c.festa.pianoB ? `<h3>Piano B meteo</h3><p>${nl(c.festa.pianoB)}</p>` : ''}${piedeDoc()}`;
  }
  if (d === 'ricevuta') {
    const p = c.pagamenti[i];
    return `${intesta()}<h2>Ricevuta di pagamento</h2><p>Suprema Event dichiara di aver ricevuto da ${esc(nome(c))} l'importo di <b>${eur(p.importo)}</b> come ${esc(p.voce.toLowerCase())} per ${esc(c.festa.tipo.toLowerCase())} del ${dLungo(c.festa.data)}, preventivo n. ${esc(c.docs?.preventivo?.numero || '')}.</p><p>Data del pagamento: ${dIt(p.data)}</p><p>Modalità: ${V('', 200)}</p>
    <p class="piccolo">Ricevuta interna di cortesia: non sostituisce la fattura elettronica, che riceverete tramite il Sistema di Interscambio.</p>${firme('Per Suprema Event', '')}${piedeDoc()}`;
  }
  if (d === 'segnaposto') {
    const o = c.ospiti.filter(x => x.conf !== 'No' && x.nome);
    return `<div class="segnaposti">${o.map(x => `<div class="segnaposto"><img src="../marchio/sigillo-su-avorio.svg" alt=""><b>${esc(x.nome)}</b>${x.tavolo ? `<span>Tavolo ${esc(x.tavolo)}</span>` : ''}</div>`).join('') || '<p>Aggiungete gli ospiti per stampare i segnaposto.</p>'}</div>`;
  }
  if (d === 'tableau') {
    const t = tavoli(c);
    return `<div class="tableau"><img src="../marchio/sigillo-su-avorio.svg" alt=""><h2>${esc(nome(c))}</h2><p>${dLungo(c.festa.data)}</p><div class="tableau-grid">${Object.entries(t).map(([n, l]) => `<div><h3>Tavolo ${esc(n)}</h3>${l.map(x => `<p>${esc(x.nome)}</p>`).join('')}</div>`).join('') || '<p>Assegnate i tavoli agli ospiti.</p>'}</div></div>`;
  }
  if (d === 'menu') {
    const o = c.ospiti.filter(x => x.conf !== 'No'), menu = o.reduce((m, x) => (m[x.menu || 'Standard'] = (m[x.menu || 'Standard'] || 0) + 1, m), {});
    return `${intesta()}<h2>Menù e allergie per il catering</h2>${testaCli}<h3>Quanti menù</h3><table><tbody>${Object.entries(menu).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v}</td></tr>`).join('')}<tr><td><b>Totale ospiti</b></td><td class="n"><b>${o.length}</b></td></tr></tbody></table>
    <h3>Allergie e intolleranze, tavolo per tavolo</h3><table><thead><tr><th>Tavolo</th><th>Ospite</th><th>Menù</th><th>Allergie e note</th></tr></thead><tbody>${o.filter(x => x.allergie || (x.menu && x.menu !== 'Standard')).sort((a, b) => (a.tavolo || 0) - (b.tavolo || 0)).map(x => `<tr><td>${esc(x.tavolo || '—')}</td><td>${esc(x.nome)}</td><td>${esc(x.menu)}</td><td>${esc(x.allergie)}</td></tr>`).join('') || '<tr><td colspan="4">Nessuna allergia segnalata</td></tr>'}</tbody></table>
    <p class="piccolo">Dati sulla salute degli ospiti: usateli solo per preparare i pasti di questa festa e non conservateli dopo. ${c.consensi?.allergie ? 'Il cliente ha autorizzato la comunicazione al catering.' : 'Prima di inviarli, raccogliete il consenso del cliente.'}</p>${firme('Per Suprema Event', 'Per il catering, ricevuto')}${piedeDoc()}`;
  }
  return '';
}
function briefingCompleto(c){
  const vuoto = !c, gr = c ? GRUPPO(c.festa.tipo) : null;
  const r = (t, v, w) => `<tr><th>${t}</th><td>${V(v, w || 300)}</td></tr>`;
  const serv = c ? SERVIZI.filter(s => c.servizi[s]?.on) : [];
  const domande = k => DOMANDE[k].map((q, j) => `<li><b>${esc(q)}</b><br>${V(c?.domande?.[k + '_' + j], 520)}</li>`).join('');
  return `${intesta()}<h2>Briefing completo${c && c.stato !== 'definitivo' ? '<span class="bozza-filigrana">Bozza</span>' : ''}</h2>
  <h3>Il cliente</h3><table class="scheda">${r('Nome o nomi', c?.cliente.nome)}${r('Telefono', c?.cliente.tel)}${r('Email', c?.cliente.email)}${r('Chi decide con il cliente', c?.cliente.decide)}${r('Come ci ha conosciuto', c?.cliente.fonte)}${r('Event planner', c ? (PLANNER[c.planner] || PLANNER.G)[0] : '')}</table>
  <h3>La festa</h3><table class="scheda">${r('Tipo di festa', c?.festa.tipo)}${r('Data', c?.festa.data ? dLungo(c.festa.data) + (c.festa.flessibile ? ' (flessibile)' : '') : '')}${r('Momento', c?.festa.momento)}${r('Ospiti', c?.festa.ospiti)}${r('Di cui bambini', c?.festa.bambini)}${r('Zona', c?.festa.zona)}${r('Location', c ? c.festa.location + (c.festa.locNome ? ': ' + c.festa.locNome : '') : '')}${r('All\'aperto', c ? (c.festa.aperto ? 'Sì' : 'No') : '')}${r('Piano B se piove', c?.festa.pianoB)}</table>
  <h3>Stile</h3><table class="scheda">${r('Atmosfere', c?.stile.s.join(', '))}${r('Colori', c?.stile.c.join(', '))}${r('Note su stile, fiori, palloncini', c?.stile.note)}</table>
  ${(c?.ispirazioni || []).length ? `<div class="foto-doc">${c.ispirazioni.map(f => `<img src="${f}" alt="">`).join('')}</div>` : ''}
  <h3>Servizi</h3>${vuoto ? `<table class="scheda">${SERVIZI.map(s => `<tr><th>☐ ${esc(s)}</th><td>${V('', 300)}</td></tr>`).join('')}</table>` : serv.length ? `<ul>${serv.map(s => `<li>${esc(s)}${c.servizi[s].note ? ': ' + esc(c.servizi[s].note) : ''}</li>`).join('')}</ul>` : '<p>Da definire</p>'}
  <h3>Budget</h3><table class="scheda">${r('Da', c?.budget.min ? eur(c.budget.min) : '')}${r('Fino a', c?.budget.max ? eur(c.budget.max) : '')}${r('Pacchetto', c?.budget.pacchetto)}${r('Note su budget e pagamenti', c?.budget.note)}</table>
  <h3>La giornata desiderata</h3><table><thead><tr><th>Ora</th><th>Momento</th></tr></thead><tbody>${(c?.scalettaDes || []).filter(x => x.cosa).map(x => `<tr><td>${esc(x.ora)}</td><td>${esc(x.cosa)}</td></tr>`).join('') || Array(5).fill(`<tr><td>${V('', 60)}</td><td>${V('', 420)}</td></tr>`).join('')}</tbody></table>
  <h3>Domande per ogni festa</h3><ol class="domande-doc">${domande('g')}</ol>
  ${gr ? `<h3>Domande per ${esc(c.festa.tipo.toLowerCase())}</h3><ol class="domande-doc">${domande(gr)}</ol>` : ''}
  <h3>Appunti e prossimi passi</h3><p>${c?.appunti.testo ? nl(c.appunti.testo) : V('', 600)}</p><p>${c?.appunti.prossimi ? nl(c.appunti.prossimi) : V('', 600)}</p>${c?.docs?.briefing?.aggiunte ? `<h3>Aggiunte</h3><p>${nl(c.docs.briefing.aggiunte)}</p>` : ''}
  ${firme('Per Suprema Event', 'Il cliente, per presa visione')}${piedeDoc()}`;
}

/* ---------- Modulistica ---------- */
const MODULI = [
  {k:'briefing', nome:'Briefing completo', desc:'Tutte le voci della festa, compilato o in bianco da usare a mano', per:'cliente', fn:({c}) => briefingCompleto(c)},
  {k:'contratto', nome:'Contratto di organizzazione', desc:'Servizi, prezzo, pagamenti, modifiche, annullamento, privacy, firme', per:'cliente', fn:({c}) => contratto(c)},
  {k:'privacy', nome:'Informativa privacy e consensi', desc:'Per il cliente, con i consensi facoltativi da spuntare', per:'cliente', fn:({c}) => privacy(c)},
  {k:'liberatoria', nome:'Liberatoria foto e video', desc:'Autorizzazione a usare le immagini della festa', per:'cliente', fn:({c}) => liberatoria(c)},
  {k:'anagrafica', nome:'Scheda cliente e fatturazione', desc:'Dati anagrafici e per la fattura elettronica', per:'cliente', fn:({c}) => anagrafica(c)},
  {k:'allergie', nome:'Raccolta menù e allergie', desc:'Da far compilare al cliente per i suoi ospiti', per:'cliente', fn:({c}) => raccoltaAllergie(c)},
  {k:'sopralluogo', nome:'Scheda di sopralluogo', desc:'Accessi, corrente, spazi, orari e regole della location', per:'cliente', fn:({c}) => schedaSopralluogo(c)},
  {k:'verbale', nome:'Verbale di fine festa', desc:'Allestimento, ritiro materiali, eventuali danni, firme', per:'cliente', fn:({c}) => verbale(c)},
  {k:'ricevuta', nome:'Ricevuta di pagamento', desc:'Ricevuta di cortesia da compilare', per:'cliente', fn:({c}) => ricevutaLibera(c)},
  {k:'fornitore', nome:'Scheda fornitore', desc:'Dati, IBAN, assicurazione e certificazioni', per:'fornitore', fn:({f}) => schedaFornitore(f)},
  {k:'incarico', nome:"Lettera d'incarico al fornitore", desc:'Servizio, orari, prezzo, pagamento e condizioni per una festa', per:'fornitore', anche:true, fn:({c, f, fe}) => incarico(c, f, fe)},
  {k:'dati', nome:'Accordo sul trattamento dei dati', desc:'Per i fornitori che ricevono dati degli ospiti (art. 28 GDPR)', per:'fornitore', fn:({f}) => accordoDati(f)},
  {k:'occasionale', nome:'Ricevuta di prestazione occasionale', desc:'Per chi lavora con voi senza partita IVA', per:'nessuno', fn:() => occasionale()},
  {k:'buono', nome:'Buono regalo', desc:'Il buono «Regala una festa» da stampare', per:'nessuno', fn:() => buono()}
];
function contratto(c){
  const p = c?.docs?.preventivo, t = p ? totDi(p) : null, I = IMP();
  const pl = c ? (PLANNER[c.planner] || PLANNER.G) : null;
  const serv = p ? (p.righe || []).filter(r => r.voce) : [];
  const pall = c && (c.servizi?.['Allestimenti con palloncini']?.on || /palloncini/i.test(c.festa.tipo));
  const ivaT = p ? (String(p.iva).startsWith('Esclusa') ? ' più IVA' : String(p.iva).startsWith('Non applicata (regime') ? ', senza IVA (regime forfettario)' : String(p.iva).startsWith('Inclusa') ? ', IVA inclusa' : '') : '';
  const rate = c?.pagamenti?.length ? `<table style="margin:8px 0"><thead><tr><th>Pagamento</th><th>Entro il</th><th class="n">Importo</th></tr></thead><tbody>${c.pagamenti.map(x => `<tr><td>${esc(x.voce)}</td><td>${dIt(x.data)}</td><td class="n">${eur(x.importo)}</td></tr>`).join('')}</tbody></table>` : '';
  return `${intesta()}<h2>Contratto di organizzazione evento</h2>${c && c.stato !== 'definitivo' ? '<span class="bozza-filigrana">Bozza</span>' : ''}
  <p>Tra ${parteSuprema()}<br>e ${parteCliente(c)}</p><p>si conviene quanto segue.</p>
  <ol class="clausole">
    <li><b>Oggetto.</b> Suprema Event organizza e coordina la festa: ${festaTesto(c)}${c?.festa?.momento ? ', momento della giornata: ' + esc(c.festa.momento.toLowerCase()) : ''}, come descritta nel preventivo n. ${V(p?.numero, 80)} e nel briefing.</li>
    <li><b>Documenti del contratto.</b> Fanno parte di questo contratto: il preventivo firmato, il briefing completo, la scaletta del giorno quando sarà definitiva e l'informativa privacy. In caso di differenze prevale quanto scritto in questo contratto, poi il preventivo, poi il briefing.</li>
    <li><b>Servizi compresi.</b> Sono compresi i servizi elencati nel preventivo${serv.length ? `:<ul style="margin:6px 0">${serv.map(r => `<li>${esc(r.voce)}${+r.qta > 1 ? ' (quantità ' + esc(r.qta) + ')' : ''}</li>`).join('')}</ul>` : '. '}Quello che non è indicato è escluso e, se richiesto, viene preventivato a parte e aggiunto solo con l'accordo scritto delle parti.</li>
    <li><b>Event planner.</b> Il referente del Cliente è ${pl ? '<b>' + esc(pl[0]) + '</b> (' + esc(pl[2]) + ')' : V('', 220)}, che segue l'organizzazione dall'inizio alla fine ed è presente il giorno della festa. Se fosse impossibilitato per cause gravi, Suprema Event lo sostituisce con un altro event planner e avvisa subito il Cliente.</li>
    <li><b>Fornitori.</b> Suprema Event sceglie e coordina i fornitori d'accordo con il Cliente, controllando che siano in regola per il servizio che svolgono. Ogni fornitore risponde della propria prestazione. Se concordato per iscritto, alcuni fornitori possono essere pagati o fatturare direttamente al Cliente: in quel caso il loro prezzo non è compreso nel prezzo di questo contratto.</li>
    <li><b>Impegni del Cliente.</b> Il Cliente fornisce informazioni corrette e complete, comunica entro 21 giorni dalla festa il numero definitivo degli ospiti, i menù speciali e le allergie, rispetta il regolamento della location e si assicura che i propri ospiti facciano lo stesso. Per le feste con ospiti minorenni il Cliente indica un adulto responsabile presente per tutta la durata della festa.</li>
    <li><b>Prezzo.</b> Il prezzo concordato è di ${t ? '<b>' + eur(t.imp) + '</b>' : V('', 120)}${ivaT}${t?.sc ? `, comprensivo dello sconto riservato del ${pct(t.sc)}` : ''}${t?.iva ? `, per un totale di ${eur(t.tot)} con IVA` : ''}. Il prezzo comprende il regalo benessere (sconto del ${I.benessereSconto}% presso i partner indicati da Suprema Event) e i punti della Carta Suprema, uno ogni ${I.euroPunto} € pagati nell'anno.</li>
    <li><b>Pagamenti.</b> Acconto del ${V(p?.accontoPct, 40)}% alla firma${p?.rata2 ? `, seconda rata entro il ${dIt(p.rata2)}` : ''}, saldo entro il ${p ? dIt(p.saldo || c.festa.data) : V('', 120)}, con bonifico ${I.iban ? 'sull\'IBAN ' + esc(I.iban) : 'sull\'IBAN ' + V('', 240)} intestato a ${AZIENDA.nome}.${rate} Per ogni pagamento Suprema Event emette fattura elettronica. In caso di ritardo superiore a 15 giorni, Suprema Event può sospendere gli ordini ai fornitori fino al pagamento, dopo averlo comunicato per iscritto al Cliente.</li>
    <li><b>Numero degli ospiti.</b> I servizi calcolati a persona si basano sul numero definitivo comunicato entro 21 giorni dalla festa, anche se poi gli ospiti presenti sono meno. Gli ospiti in più rispetto a quel numero si pagano al prezzo a persona del preventivo, se il fornitore può servirli.</li>
    <li><b>Modifiche.</b> Il Cliente può chiedere modifiche dalla sezione «Richieste» della propria area clienti, per email o per WhatsApp. Una modifica vale solo dopo la conferma scritta di Suprema Event, che indica l'eventuale differenza di prezzo. Dopo tre richieste di modifica Suprema Event propone un incontro con l'event planner, in videochiamata o in agenzia, per decidere insieme.</li>
    ${pall || !c ? `<li><b>Allestimenti con palloncini.</b> Gli allestimenti con palloncini sono realizzati con materiali certificati e montati da personale di Suprema Event o di fornitori incaricati. I palloncini non vengono liberati in cielo. A fine festa Suprema Event smonta e ritira l'allestimento e ne cura lo smaltimento corretto. Il Cliente segnala in anticipo eventuali allergie al lattice tra gli ospiti, così da usare materiali alternativi.</li>` : ''}
    <li><b>Musica, permessi e orari.</b> Suprema Event verifica con la location gli orari e i limiti per la musica e, se servono, si occupa dei permessi e dei diritti d'autore (SIAE), il cui costo è indicato nel preventivo o comunicato prima di procedere.</li>
    <li><b>Meteo e piano B.</b> ${c?.festa?.aperto ? `La festa è prevista all'aperto. Il piano B in caso di maltempo è: ${V(c.festa.pianoB, 300)}.` : 'Se la festa è prevista all\'aperto, le parti concordano per iscritto un piano B in caso di maltempo.'} La decisione di usare il piano B si prende insieme entro 48 ore dalla festa.</li>
    <li><b>Annullamento da parte del Cliente.</b> Il Cliente può annullare la festa per iscritto. Suprema Event trattiene l'acconto a copertura del lavoro svolto e il Cliente rimborsa le spese già sostenute o non più recuperabili verso i fornitori, documentate. Se l'annullamento avviene a meno di 30 giorni dalla festa è dovuto inoltre il ${V('', 50)}% del prezzo concordato. Le parti possono concordare, in alternativa, il rinvio a una nuova data entro 12 mesi.</li>
    <li><b>Annullamento da parte di Suprema Event.</b> Se Suprema Event non potesse organizzare la festa per motivi propri, restituisce entro 15 giorni tutte le somme ricevute e aiuta il Cliente a trovare un'alternativa.</li>
    <li><b>Forza maggiore.</b> Se la festa non può svolgersi per cause non dipendenti dalle parti (eventi naturali, provvedimenti delle autorità, emergenze sanitarie), le parti cercano insieme una nuova data. Le somme già pagate ai fornitori restano regolate dai loro contratti; il resto viene restituito o usato per la nuova data.</li>
    <li><b>Responsabilità e danni.</b> Il Cliente risponde dei danni causati dai propri ospiti alla location, agli allestimenti e ai materiali noleggiati. Suprema Event non risponde di oggetti personali e regali lasciati incustoditi né di ritardi o mancanze dei fornitori pagati direttamente dal Cliente.</li>
    <li><b>Assicurazione.</b> Suprema Event è coperta da assicurazione di responsabilità civile per la propria attività: ${V('', 260)}. Il Cliente può chiedere copia del certificato.</li>
    <li><b>Foto, video e immagini.</b> Le foto e i video della festa si pubblicano sul sito e sui canali di Suprema Event solo con il consenso separato del Cliente, che può revocarlo in ogni momento. Le foto restano disponibili al Cliente nella sua galleria privata.</li>
    <li><b>Privacy.</b> I dati del Cliente e degli ospiti sono trattati da ${AZIENDA.nome} come descritto nell'informativa consegnata al Cliente, solo per organizzare la festa e per gli obblighi di legge. I dati sulla salute degli ospiti (allergie, intolleranze) si usano solo per preparare i pasti, con il consenso del Cliente, e si cancellano dopo la festa.</li>
    <li><b>Area clienti.</b> Il Cliente riceve un link e un PIN personale per la propria area clienti, dove vede in sola lettura le scelte, i conti, i documenti e l'avanzamento dei preparativi. Il PIN è personale e va custodito dal Cliente.</li>
    <li><b>Comunicazioni.</b> Le comunicazioni valgono se inviate per email a ${AZIENDA.email} e all'indirizzo email del Cliente, oppure scritte nell'area clienti. WhatsApp si usa per gli aggiornamenti veloci.</li>
    <li><b>Contratti a distanza.</b> Se il contratto è concluso a distanza (per esempio in videochiamata con firma elettronica), il Cliente consumatore può avere diritto di recesso entro 14 giorni, salvo le esclusioni previste dal Codice del Consumo. Se chiede di iniziare i lavori prima della fine di questo termine, in caso di recesso paga il lavoro già svolto.</li>
    <li><b>Reclami.</b> Eventuali reclami si comunicano per iscritto entro 8 giorni dalla festa. Le parti si impegnano a cercare prima una soluzione amichevole.</li>
    <li><b>Legge e foro.</b> Si applica la legge italiana. Per il Cliente consumatore è competente il foro della sua residenza o del suo domicilio.</li>
    <li><b>Disposizioni finali.</b> Ogni modifica a questo contratto vale solo se scritta. Se una clausola risultasse non valida, le altre restano valide.</li>
  </ol>${dataLuogo()}
  ${firme('Per Suprema Event', 'Il Cliente', c?.appr?.firma ? `<img src="${c.appr.firma.img}" alt="Firma">` : '')}
  <p class="piccolo" style="margin-top:18px">Ai sensi degli articoli 1341 e 1342 del Codice Civile il Cliente approva espressamente le clausole su: numero degli ospiti, annullamento da parte del Cliente, responsabilità e danni, reclami.</p>
  <div class="firme"><div></div><div>Il Cliente</div></div>${notaModello}${piedeDoc()}`;
}
function privacy(c){
  const k = c?.consensi || {}, box = v => v ? '☒' : '☐';
  return `${intesta()}<h2>Informativa sulla privacy e consensi</h2><p>Per ${V(c ? nome(c) : '', 260)}</p>
  <ol class="clausole">
    <li><b>Chi tratta i dati.</b> Il titolare del trattamento è ${AZIENDA.nome}, P. IVA ${AZIENDA.piva}, ${AZIENDA.sede}, ${AZIENDA.email}, che opera con il marchio Suprema Event.</li>
    <li><b>Quali dati e perché.</b> Nome, contatti, dati per la fattura e i dettagli della festa servono per preparare il preventivo e organizzare la festa (esecuzione del contratto) e per gli obblighi fiscali (obbligo di legge). I nomi degli ospiti e le loro allergie o esigenze alimentari servono solo per organizzare tavoli e menù: per le allergie, che sono dati sulla salute, chiediamo il vostro consenso esplicito e vi chiediamo di informare gli ospiti.</li>
    <li><b>A chi li passiamo.</b> Solo ai fornitori che lavorano alla vostra festa, per quanto serve al loro servizio, e al nostro commercialista per gli obblighi fiscali. Non vendiamo dati a nessuno.</li>
    <li><b>Per quanto tempo.</b> I dati della festa fino a 12 mesi dopo l'evento; i documenti fiscali per 10 anni, come richiede la legge; i dati legati ai consensi facoltativi finché non li revocate.</li>
    <li><b>I vostri diritti.</b> Potete chiedere di vedere, correggere o cancellare i vostri dati, limitarne l'uso, opporvi e ricevere una copia scrivendo a ${AZIENDA.email}. Potete anche presentare reclamo al Garante per la protezione dei dati personali.</li>
  </ol>
  <h3>Consensi</h3><p>${box(k.allergie)} Acconsento al trattamento delle allergie e delle esigenze alimentari degli ospiti e alla loro comunicazione al catering. (Necessario solo se ci comunicate allergie.)</p>
  <p>${box(k.foto)} Acconsento a mostrare le foto della festa sul sito e sui social di Suprema Event. (Facoltativo)</p>
  <p>${box(k.ricorrenze)} Acconsento a ricevere auguri e promemoria per gli anniversari della festa. (Facoltativo)</p>
  <p>${box(k.marketing)} Acconsento a ricevere novità e offerte di Suprema Event. (Facoltativo)</p>
  <p class="piccolo">I consensi facoltativi si possono revocare in ogni momento, senza conseguenze sul contratto.</p>${dataLuogo()}${firme('Per Suprema Event', 'Il Cliente')}${notaModello}${piedeDoc()}`;
}
function liberatoria(c){
  return `${intesta()}<h2>Liberatoria per foto e video</h2><p>Il/la sottoscritto/a ${V('', 260)}, nato/a a ${V('', 160)} il ${V('', 110)}, residente in ${V('', 260)},</p>
  <p>presente alla festa: ${festaTesto(c)},</p>
  <p><b>autorizza</b> ${AZIENDA.nome} (marchio Suprema Event) a usare, senza compenso, le foto e i video in cui compare, ripresi durante la festa, per:</p>
  <p>☐ il sito supremaofficial.com &nbsp; ☐ i profili social di Suprema Event &nbsp; ☐ materiale di presentazione stampato</p>
  <p>Le immagini non saranno usate in contesti che ledano la dignità della persona. L'autorizzazione si può revocare in ogni momento scrivendo a ${AZIENDA.email}: le immagini verranno tolte dai canali di Suprema Event. Per i minori firma chi esercita la responsabilità genitoriale.</p>
  ${dataLuogo()}${firme('Per Suprema Event', 'Firma (o del genitore per i minori)')}${notaModello}${piedeDoc()}`;
}
function anagrafica(c){
  const r = (t, v) => `<tr><th>${t}</th><td>${V(v, 320)}</td></tr>`;
  return `${intesta()}<h2>Scheda cliente e dati di fatturazione</h2><table class="scheda">${r('Nome e cognome o ragione sociale', c?.cliente.nome)}${r('Codice fiscale', c?.cliente.cf)}${r('Partita IVA (per le aziende)', '')}${r('Indirizzo', c?.cliente.indirizzo)}${r('Telefono', c?.cliente.tel)}${r('Email', c?.cliente.email)}${r('PEC o codice destinatario per la fattura elettronica', c?.cliente.fatturazione)}${r('Referente il giorno della festa', '')}${r('Telefono del referente', '')}</table>
  <h3>La festa</h3><table class="scheda">${r('Tipo', c?.festa.tipo)}${r('Data', c?.festa.data ? dLungo(c.festa.data) : '')}${r('Location', c?.festa.locNome)}${r('Ospiti', c?.festa.ospiti)}</table>
  <p class="piccolo">I dati servono per il contratto e la fattura, come descritto nell'informativa privacy.</p>${firme('Per Suprema Event', 'Il Cliente')}${piedeDoc()}`;
}
function raccoltaAllergie(c){
  return `${intesta()}<h2>Menù e allergie degli ospiti</h2><p>Festa: ${festaTesto(c)}</p><p class="piccolo">Compilate una riga per ogni ospite con esigenze particolari e restituitecelo entro 21 giorni dalla festa. Usiamo questi dati solo per preparare tavoli e menù e li passiamo solo al catering. Informate gli ospiti di averceli comunicati.</p>
  <table><thead><tr><th>Ospite</th><th>Menù (vegetariano, vegano, bambino, senza glutine…)</th><th>Allergie e intolleranze</th></tr></thead><tbody>${(c?.ospiti || []).filter(x => x.allergie || (x.menu && x.menu !== 'Standard')).map(x => `<tr><td>${esc(x.nome)}</td><td>${esc(x.menu)}</td><td>${esc(x.allergie)}</td></tr>`).join('')}${Array(12).fill(`<tr><td>${V('', 160)}</td><td>${V('', 160)}</td><td>${V('', 200)}</td></tr>`).join('')}</tbody></table>
  <p style="margin-top:14px">☐ Acconsento al trattamento di questi dati e alla loro comunicazione al catering.</p>${firme('Per Suprema Event', 'Il Cliente')}${piedeDoc()}`;
}
function schedaSopralluogo(c){
  const s = c?.sopralluogo || {}, r = (t, v) => `<tr><th>${t}</th><td>${v ? nl(v) : V('', 340)}</td></tr>`;
  return `${intesta()}<h2>Scheda di sopralluogo</h2><p>Festa: ${festaTesto(c)}</p><table class="scheda">${r('Data del sopralluogo', s.data ? dLungo(s.data) : '')}${r('Con chi', s.con)}${r('Accesso e scarico merci', s.accesso)}${r('Parcheggio', s.parcheggio)}${r('Prese e corrente', s.corrente)}${r('Cucina o spazio catering', s.cucina)}${r('Spazi e misure', s.spazi)}${r('Bagni e accessibilità', s.bagni)}${r('Orari', s.orari)}${r('Regole della location', s.vincoli)}${r('Piano B se piove', c?.festa.pianoB)}${r('Note', s.note)}</table>
  ${(c?.sopralluogoFoto || []).length ? `<div class="foto-doc">${c.sopralluogoFoto.map(f => `<img src="${f}" alt="">`).join('')}</div>` : ''}${firme('Per Suprema Event', 'Per la location')}${piedeDoc()}`;
}
function verbale(c){
  return `${intesta()}<h2>Verbale di fine festa</h2><p>Festa: ${festaTesto(c)}</p>
  <table class="scheda"><tr><th>Allestimento completato alle ore</th><td>${V('', 120)}</td></tr><tr><th>Fine della festa alle ore</th><td>${V('', 120)}</td></tr><tr><th>Materiali di Suprema Event ritirati</th><td>${(c?.materiali || []).map(m => `☐ ${esc(m.nome)}${m.qta ? ' × ' + esc(m.qta) : ''}`).join('<br>') || V('', 320)}</td></tr><tr><th>Palloncini e allestimenti smontati</th><td>☐ Sì &nbsp; ☐ No, ritiro il ${V('', 120)}</td></tr><tr><th>Stato della location alla consegna</th><td>${V('', 320)}<br>${V('', 320)}</td></tr><tr><th>Eventuali danni o mancanze</th><td>${V('', 320)}<br>${V('', 320)}</td></tr><tr><th>Note del cliente</th><td>${V('', 320)}</td></tr></table>
  ${dataLuogo()}${firme('Per Suprema Event', 'Il Cliente o la location')}${piedeDoc()}`;
}
function ricevutaLibera(c){
  return `${intesta()}<h2>Ricevuta di pagamento n. ${V('', 60)}</h2><p>Suprema Event dichiara di aver ricevuto da ${V(c ? nome(c) : '', 260)} l'importo di € ${V('', 120)} come ☐ acconto ☐ seconda rata ☐ saldo per ${c ? esc(c.festa.tipo.toLowerCase()) + ' del ' + dLungo(c.festa.data) : V('', 260)}.</p><p>Modalità: ☐ bonifico ☐ carta ☐ contanti (nei limiti di legge) &nbsp; Data: ${V('', 120)}</p>
  <p class="piccolo">Ricevuta interna di cortesia: non sostituisce la fattura elettronica.</p>${firme('Per Suprema Event', '')}${piedeDoc()}`;
}
function schedaFornitore(f){
  const r = (t, v) => `<tr><th>${t}</th><td>${V(v, 320)}</td></tr>`;
  return `${intesta()}<h2>Scheda fornitore</h2><table class="scheda">${r('Ragione sociale', f?.nome)}${r('Servizio', f?.cat)}${r('Partita IVA', f?.piva)}${r('Codice fiscale', '')}${r('Sede', '')}${r('Referente', '')}${r('Telefono', f?.tel)}${r('Email', f?.email)}${r('PEC o codice destinatario', '')}${r('IBAN', '')}${r('Prezzi e listino', f?.prezzo)}${r('Disponibilità', f?.disp)}</table>
  <h3>Documenti</h3><p>☐ Assicurazione di responsabilità civile, scadenza ${V('', 120)}<br>☐ HACCP (per catering e alimenti)<br>☐ Certificazioni degli impianti di luci e audio<br>☐ Permessi SIAE (per la musica, se a carico del fornitore)<br>☐ DURC (se impiega dipendenti)</p>
  ${dataLuogo()}${firme('Per Suprema Event', 'Il fornitore')}${piedeDoc()}`;
}
function incarico(c, f, fe){
  fe ||= {}; const r = (t, v) => `<tr><th>${t}</th><td>${V(v, 320)}</td></tr>`;
  return `${intesta()}<h2>Lettera d'incarico</h2><p>Spett.le ${V(f?.nome || fe.nome, 260)}${f?.piva ? ', P. IVA ' + esc(f.piva) : ''},</p><p>con la presente ${parteSuprema()} vi affida il seguente servizio.</p>
  <table class="scheda">${r('Servizio', fe.cat ? fe.cat + (fe.note ? ': ' + fe.note : '') : '')}${r('Festa', c ? `${c.festa.tipo} · ${nome(c)}` : '')}${r('Data', c?.festa.data ? dLungo(c.festa.data) : '')}${r('Luogo', c?.festa.locNome)}${r('Ospiti', c?.festa.ospiti)}${r('Orario di arrivo e allestimento', '')}${r('Orario di fine servizio e ritiro', '')}${r('Prezzo concordato', fe.costo ? eur(fe.costo) + ' (IVA come per legge)' : '')}${r('Pagamento', fe.scadenza ? 'entro il ' + dIt(fe.scadenza) : '')}${r('Fattura intestata a', '')}</table>
  ${c && (c.scaletta || []).length ? `<h3>Scaletta</h3><table><tbody>${c.scaletta.filter(x => x.cosa).map(x => `<tr><td>${esc(x.ora)}</td><td>${esc(x.cosa)}</td></tr>`).join('')}</tbody></table>` : ''}
  <h3>Condizioni</h3><ol class="clausole"><li>Il fornitore svolge il servizio con propria organizzazione, personale e attrezzature, nel rispetto delle norme di sicurezza, ed è coperto da assicurazione di responsabilità civile.</li><li>Il fornitore rispetta orari e regole della location indicati da Suprema Event e coordina ogni cambiamento con l'event planner.</li><li>In caso di annullamento della festa si applica: ${V('', 300)}.</li><li>I dati degli ospiti ricevuti (nomi, allergie) si usano solo per questo servizio e non si conservano dopo la festa.</li></ol>
  ${dataLuogo()}${firme('Per Suprema Event', 'Il fornitore, per accettazione')}${notaModello}${piedeDoc()}`;
}
function accordoDati(f){
  return `${intesta()}<h2>Accordo sul trattamento dei dati personali</h2><p class="piccolo">Articolo 28 del Regolamento UE 2016/679 (GDPR)</p><p>Tra ${parteSuprema()}, titolare del trattamento, e ${V(f?.nome, 260)}${f?.piva ? ', P. IVA ' + esc(f.piva) : ''}, responsabile del trattamento.</p>
  <ol class="clausole"><li><b>Oggetto.</b> Il fornitore riceve dati degli ospiti delle feste (nomi, tavoli, esigenze alimentari e allergie) solo per svolgere il servizio affidato.</li><li><b>Istruzioni.</b> Usa i dati solo per quel servizio, non li comunica ad altri, non li conserva dopo la festa e li cancella entro 30 giorni.</li><li><b>Riservatezza.</b> Li fa trattare solo a persone autorizzate e tenute alla riservatezza.</li><li><b>Sicurezza.</b> Adotta misure adeguate per proteggerli e avvisa subito Suprema Event in caso di perdita o accesso non autorizzato.</li><li><b>Collaborazione.</b> Aiuta Suprema Event a rispondere alle richieste degli interessati e consente le verifiche necessarie.</li><li><b>Sub-fornitori.</b> Non affida il trattamento ad altri senza autorizzazione scritta.</li></ol>
  ${dataLuogo()}${firme('Per Suprema Event, titolare', 'Il fornitore, responsabile')}${notaModello}${piedeDoc()}`;
}
function occasionale(){
  const forf = IMP().regime === 'forfettario';
  return `${intesta()}<h2>Ricevuta per prestazione occasionale</h2><p>Il/la sottoscritto/a ${V('', 240)}, nato/a a ${V('', 150)} il ${V('', 100)}, codice fiscale ${V('', 190)}, residente in ${V('', 260)},</p>
  <p>dichiara di aver ricevuto da ${AZIENDA.nome} (marchio Suprema Event), P. IVA ${AZIENDA.piva}, il compenso per la prestazione occasionale svolta il ${V('', 110)} come ${V('', 160)} per la festa ${V('', 220)}.</p>
  <table><tbody><tr><td>Compenso lordo</td><td class="n">€ ${V('', 90)}</td></tr><tr><td>Ritenuta d'acconto 20%</td><td class="n">${forf ? 'non applicata: il committente è in regime forfettario e non è sostituto d\'imposta' : '€ ' + V('', 90)}</td></tr><tr><td><b>Netto pagato</b></td><td class="n">€ ${V('', 90)}</td></tr></tbody></table>
  <p class="piccolo">Il/la sottoscritto/a dichiara che la prestazione è occasionale, svolta senza vincolo di orario né continuità, e di non essere titolare di partita IVA per questa attività. Dichiara inoltre se nell'anno ha superato 5.000 € di compensi occasionali (oltre questa soglia si pagano i contributi INPS): ☐ no ☐ sì.</p>
  <p class="piccolo">Marca da bollo da 2 € per importi oltre 77,47 €.</p>${dataLuogo()}${firme('Per Suprema Event', 'Firma del prestatore')}${notaModello}${piedeDoc()}`;
}
function buono(){
  return `<div class="buono-doc"><img src="../marchio/sigillo-su-avorio.svg" alt=""><h2>Buono regalo</h2><p>Una festa organizzata da Suprema Event</p>
  <table class="scheda"><tr><th>Per</th><td>${V('', 280)}</td></tr><tr><th>Da parte di</th><td>${V('', 280)}</td></tr><tr><th>Valore</th><td>€ ${V('', 120)}</td></tr><tr><th>Codice</th><td>${V('', 160)}</td></tr><tr><th>Valido fino al</th><td>${V('', 160)}</td></tr></table>
  <p class="piccolo">Per usarlo scrivete a ${AZIENDA.email} o chiamate ${AZIENDA.tel}. Il buono non è convertibile in denaro.</p>${timbro()}${piedeDoc()}</div>`;
}

/* ---------- Promemoria F24 e riepilogo fiscale ---------- */
function documentoF24(s){
  const sez = /^(CF|CP|P10)$/.test(s.cod) ? 'INPS' : /^38/.test(s.cod) && s.cod !== '3850' ? 'Regioni' : s.cod === '3850' ? 'IMU e altri tributi locali' : 'Erario';
  return `${intesta()}<h2>Promemoria F24</h2><p><b>${esc(s.t)}</b><br>Da pagare entro il ${dLungo(s.d)}</p>
  <table><thead><tr><th>Sezione</th><th>Codice tributo o causale</th><th>Anno di riferimento</th><th class="n">Importo stimato</th></tr></thead><tbody><tr><td>${sez}</td><td>${esc(s.cod || '—')}</td><td>${esc(s.d.slice(0, 4))}${/saldo|4ª rata|4° trimestre|dicembre/i.test(s.t) ? ' o anno precedente' : ''}</td><td class="n">${s.imp == null ? 'dal commercialista' : eur(s.imp)}</td></tr></tbody></table>
  <h3>Come si paga</h3><p>${esc(s.cosa)}. Contribuente: ${AZIENDA.nome}, codice fiscale ${V('', 200)}.${sez === 'INPS' ? ' Servono codice sede e matricola INPS (dal Cassetto previdenziale).' : ''}</p>
  <p class="piccolo">${AVVISO_STIME} Questo foglio non è un modello F24: è il promemoria con i dati da inserire.</p>${piedeDoc()}`;
}
function riepilogoFiscale(){
  const r = contiAnno(ANNO), I = IMP();
  return `${intesta()}<h2>Riepilogo dell'anno ${ANNO} per il commercialista</h2><p>${AZIENDA.nome} · P. IVA ${AZIENDA.piva} · regime impostato: ${esc(nomeRegime(I.regime).toLowerCase())}</p>
  <table><thead><tr><th>Mese</th><th class="n">Entrate</th><th class="n">Fornitori e staff</th><th class="n">Spese generali</th></tr></thead><tbody>${r.M.map((x, i) => `<tr><td>${MESI[i]}</td><td class="n">${eur(x.entrate)}</td><td class="n">${eur(x.uscite)}</td><td class="n">${eur(x.spese)}</td></tr>`).join('')}<tr><td><b>Totale</b></td><td class="n"><b>${eur(r.ent)}</b></td><td class="n"><b>${eur(r.uscite)}</b></td><td class="n"><b>${eur(r.spese)}</b></td></tr></tbody></table>
  <h3>Stima di tasse e contributi</h3><table><tbody>${r.voci.map(([t, v]) => `<tr><td>${t}</td><td class="n">${eur(v)}</td></tr>`).join('')}${r.iva ? `<tr><td>IVA da versare</td><td class="n">${eur(r.iva)}</td></tr>` : ''}<tr><td><b>Totale</b></td><td class="n"><b>${eur(r.tasse)}</b></td></tr></tbody></table>
  <h3>Feste confermate dell'anno</h3><table><thead><tr><th>Cliente</th><th>Data</th><th class="n">Prezzo</th></tr></thead><tbody>${DB.clienti.filter(c => c.stato === 'definitivo' && String(c.festa.data).startsWith(String(ANNO))).map(c => `<tr><td>${esc(nome(c))}</td><td>${dIt(c.festa.data)}</td><td class="n">${eur(totPrev(c).tot)}</td></tr>`).join('') || '<tr><td colspan="3">Nessuna</td></tr>'}</tbody></table>
  <p class="piccolo">${AVVISO_STIME}</p>${piedeDoc()}`;
}

function mostraDoc(html){ $('a4').innerHTML = html; $('stampa').hidden = false; $('stampaChiudi').focus(); }
function apriDoc(c, d, i, m){ mostraDoc(documento(c, d, i, m)); }
$('stampaChiudi').onclick = () => $('stampa').hidden = true;
$('stampaVai').onclick = () => print();
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('stampa').hidden) $('stampa').hidden = true; });
