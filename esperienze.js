/* Suprema Event · strumenti interattivi della landing.
   Usa dalla pagina: $, vaiA, allega, waLink, FOTO, FAQ, PACCHETTI, SERVIZI, sel, calcola. */
(() => {
const q = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
const NUM_G = '393474429091', NUM_A = '393880640372';
const fotoDi = (...tipi) => FOTO.filter(f => tipi.includes(f[2]));
const src = f => `foto/${f[0]}.jpg`;
const seme = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Tavolozza: niente rosso né tonalità vicine */
const COLORI = [['Oro','#C9A45C'],['Champagne','#E8D9B5'],['Avorio','#F6F1E7'],['Bianco','#FFFFFF'],['Argento','#BFC3C9'],['Perla','#D8D6D0'],['Salvia','#8A9A82'],['Smeraldo','#0F5A47'],['Oliva','#6B7A4B'],['Blu notte','#142A4E'],['Azzurro polvere','#9DB7CC'],['Sabbia','#D9C4A1']];
const FORME_P = [
  ['Arco', 'Arco organico', 'Ingresso della sala, tavolo dei festeggiati, cerimonia', 400, 650],
  ['Ingresso', 'Portale d\'ingresso', 'Una cornice di palloncini che accoglie gli ospiti alla porta', 550, 900],
  ['Tunnel', 'Tunnel di archi', 'Un percorso di archi uno dopo l\'altro per l\'ingresso o il corridoio', 900, 1600],
  ['Muro', 'Muro di palloncini', 'Parete fitta dietro la torta o per le foto, anche con scritta', 600, 1100],
  ['Scenografia', 'Scenografia per le foto', 'Fondale con ghirlanda organica e composizione a terra', 700, 1300],
  ['Cornice', 'Cornice tonda', 'Cerchio di palloncini per il tavolo d\'onore o l\'angolo selfie', 450, 750],
  ['Colonne', 'Colonne', 'Una coppia di colonne ai lati di un ingresso o del palco', 250, 450],
  ['Ghirlanda', 'Ghirlanda', 'Ghirlanda morbida lungo tavoli, scale o soffitti', 300, 600],
  ['Soffitto', 'Soffitto di palloncini', 'Palloncini sospesi con nastri, per riempire la sala dall\'alto', 500, 1000],
  ['Centrotavola', 'Centrotavola', 'Piccole composizioni per ogni tavolo (prezzo per 10 tavoli)', 200, 400],
  ['Numeri', 'Numeri e scritte', 'Età, iniziali o una parola giganti fatte di palloncini', 250, 500]
];
const FATT_P = {Piccola: .7, Media: 1, Grande: 1.4};
const schiarisci = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) + (255 - parseInt(hex.slice(i, i + 2), 16)) * k).toString(16).padStart(2, '0')).join('');
const campioni = (id, scelti, max) => `<div class="campioni" id="${id}" data-max="${max}">${COLORI.map(([n, c]) => `<button type="button" title="${n}" aria-label="${n}" data-c="${c}" style="background:${c}" aria-pressed="${scelti.includes(c)}"></button>`).join('')}</div>`;
function legaCampioni(id, cb){
  const box = $(id); box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const max = +box.dataset.max, on = [...box.querySelectorAll('[aria-pressed="true"]')];
    if (b.getAttribute('aria-pressed') === 'true') { if (on.length > 1) b.setAttribute('aria-pressed', 'false'); }
    else { if (on.length >= max) on[0].setAttribute('aria-pressed', 'false'); b.setAttribute('aria-pressed', 'true'); }
    cb();
  };
}
const presi = id => [...$(id).querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.c);
const nomeColore = c => (COLORI.find(x => x[1] === c) || ['', c])[0];
function chips(id, voci, scelta){ return `<div class="esp-chips" id="${id}" role="group">${voci.map(v => `<button type="button" data-v="${esc(v)}" aria-pressed="${v === scelta}">${esc(v)}</button>`).join('')}</div>`; }
function legaChips(id, cb){ $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); cb(b.dataset.v); }; }
const chipScelto = id => $(id).querySelector('[aria-pressed="true"]')?.dataset.v;

/* QR di esempio (non leggibile: solo per mostrare l'idea) */
function qrEsempio(s, px = 96){
  const r = seme(s), n = 21; let p = '';
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#142A4E"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#142A4E"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12); if (!f && r() > .52) p += `<rect x="${x}" y="${y}" width="1" height="1" fill="#142A4E"/>`; }
  return `<svg viewBox="-1 -1 23 23" width="${px}" height="${px}" role="img" aria-label="QR di esempio"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${finder(0, 0)}${finder(14, 0)}${finder(0, 14)}${p}</svg>`;
}

/* ============ Contatore visite (sul dispositivo, senza cookie) ============ */
const K_VIS = 'se_visite';
const sid = (() => { try { let s = sessionStorage.getItem('se_sid'); if (!s) { s = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('se_sid', s); } return s; } catch { return 'x'; } })();
function traccia(tipo, dett = ''){
  try {
    const d = JSON.parse(localStorage.getItem(K_VIS) || '{"v":[],"e":[]}');
    d.e.push({t: Date.now(), s: sid, tipo, dett: String(dett).slice(0, 60)});
    if (d.e.length > 3000) d.e = d.e.slice(-3000);
    localStorage.setItem(K_VIS, JSON.stringify(d));
  } catch {}
}
(() => {
  try {
    if (sessionStorage.getItem('se_vis')) return; sessionStorage.setItem('se_vis', '1');
    const p = new URLSearchParams(location.search);
    let fonte = p.get('utm_source') || '';
    if (!fonte && document.referrer) { try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) fonte = h.replace(/^www\./, ''); } catch {} }
    const d = JSON.parse(localStorage.getItem(K_VIS) || '{"v":[],"e":[]}');
    d.v.push({t: Date.now(), s: sid, fonte: fonte || 'Diretto', tel: matchMedia('(pointer: coarse)').matches, lingua: (navigator.language || '').slice(0, 2), pagina: location.pathname.split('/').pop() || 'index.html'});
    if (d.v.length > 3000) d.v = d.v.slice(-3000);
    localStorage.setItem(K_VIS, JSON.stringify(d));
  } catch {}
})();
const giaTracciato = new Set();
const tracciaUna = (tipo, dett) => { if (giaTracciato.has(tipo + dett)) return; giaTracciato.add(tipo + dett); traccia(tipo, dett); };
document.addEventListener('click', e => {
  const a = e.target.closest('a,button'); if (!a) return;
  const h = a.getAttribute('href') || '';
  if (h.startsWith('#') && h.length > 1) tracciaUna('apre', h.slice(1));
  else if (h.includes('wa.me')) traccia('whatsapp', a.textContent.trim().slice(0, 40));
  else if (h.startsWith('tel:')) traccia('telefono', h.slice(4));
}, true);
$('formCalc')?.addEventListener('input', () => tracciaUna('calcolatore', ''));
$('formPrev')?.addEventListener('submit', () => traccia('preventivo', ''));
$('formMeet')?.addEventListener('submit', () => traccia('caffe', ''));

/* ============ Fogli nuovi ============ */
const foglio = (id, titolo, corpo) => `<dialog class="foglio" id="f-${id}" aria-label="${esc(titolo)}"><div class="foglio-testa"><span>${esc(titolo)}</span><button type="button" class="foglio-x" aria-label="Chiudi">×</button></div><section class="esp" id="${id}"><div class="wrap">${corpo}</div></section></dialog>`;
const allegaBtn = id => `<button type="button" class="esp-btn" id="${id}">Allega alla richiesta di preventivo</button>`;
const TIPI_EV = ['Matrimonio','Compleanno','Diciottesimo','Aperitivo','Cena privata','Battesimo','Comunione o cresima','Laurea','Anniversario','Evento aziendale','Cena di gala'];

document.body.insertAdjacentHTML('beforeend', [
foglio('sala', 'La vostra sala', `<h2>Disegnate la vostra sala</h2><p class="sotto">Ospiti, tavoli, colori e centrotavola: la pianta si ridisegna mentre scegliete. È un'idea di partenza, poi la adattiamo alla location vera.</p>
  <div class="esp-layout"><div class="esp-pannello">
    <label><span>Ospiti: <b id="sOspV">80</b></span><input type="range" id="sOsp" min="10" max="300" step="5" value="80"></label>
    <label>Tavoli${chips('sForma', ['Tondi', 'Imperiali', 'Misti'], 'Tondi')}</label>
    <label>Colore delle tovaglie${campioni('sTov', ['#F6F1E7'], 1)}</label>
    <label>Centrotavola${chips('sCentro', ['Fiori', 'Candele', 'Palloncini', 'Nessuno'], 'Fiori')}</label>
    <div class="esp-spunte"><label><input type="checkbox" id="sPista" checked> Pista da ballo</label><label><input type="checkbox" id="sOnore" checked> Tavolo d'onore</label><label><input type="checkbox" id="sDolci"> Angolo dolci</label><label><input type="checkbox" id="sDj"> Postazione DJ</label></div>
  </div><div><div class="esp-tela" id="sTela"></div><div class="esp-dati" id="sDati"></div><div class="esp-azioni">${allegaBtn('sAllega')}</div></div></div>`),

foglio('palloncini', 'Allestimenti con palloncini', `<h2>Provate i palloncini</h2><p class="sotto">Archi, ingressi, muri, scenografie, soffitti e centrotavola: scegliete la composizione e i colori, vedete subito l'allestimento e una fascia di prezzo indicativa. Poi provatelo sulla foto della vostra sala.</p>
  <div class="esp-layout"><div class="esp-pannello">
    <label>Composizione${chips('pForma', FORME_P.map(f => f[0]), 'Arco')}</label>
    <label id="pNumL" hidden>Numero, iniziali o parola<input id="pNum" value="18" maxlength="6"></label>
    <label>Fino a tre colori${campioni('pCol', ['#C9A45C', '#F6F1E7', '#142A4E'], 3)}</label>
    <label>Misura${chips('pMis', ['Piccola', 'Media', 'Grande'], 'Media')}</label>
  </div><div><div class="esp-tela" id="pTela"></div><div class="esp-dati" id="pDati"></div>
    <h3 style="margin-top:26px;font-size:24px;color:var(--blu)">Nella vostra sala</h3>
    <p class="esp-nota" style="margin-top:4px">Scattate o scegliete una foto della sala, poi spostate l'allestimento con il dito. La foto resta sul vostro telefono: non la riceviamo e non la salviamo.</p>
    <label class="esp-btn chiaro" style="margin-top:8px">Scatta o scegli una foto<input type="file" id="pFoto" accept="image/*" capture="environment" hidden></label>
    <div class="foto-sala" id="pSala" hidden><img id="pSalaImg" alt="La vostra sala"><div class="sovra" id="pSovra"></div></div>
    <label id="pScalaL" hidden style="display:grid;gap:4px;margin-top:10px;font-size:14.5px;color:var(--grigio)">Grandezza<input type="range" id="pScala" min="20" max="100" value="60"></label>
    <div class="esp-azioni">${allegaBtn('pAllega')}</div></div></div>
  <h2 style="margin-top:46px;font-size:clamp(26px,3.6vw,36px)">Tutte le composizioni</h2><p class="sotto">Toccatene una per provarla con i vostri colori. Le illustrazioni si aggiornano con i colori che scegliete; le foto dei nostri allestimenti arriveranno con le prime feste.</p>
  <div class="catalogo-p" id="pCat"></div>`),

foglio('moodboard', 'La vostra moodboard', `<h2>Raccontate la festa, vi diamo la moodboard</h2><p class="sotto">Scrivete o dettate come la immaginate: colori, luogo, atmosfera. In un attimo ricevete palette, foto di riferimento e idee da portare al primo incontro.</p>
  <div class="esp-pannello" style="margin-bottom:16px">
    <label>Come la immaginate?<textarea id="mTesto" rows="3" placeholder="Es. Un matrimonio in giardino a giugno, elegante, oro e salvia, luci calde"></textarea></label>
    <div class="esp-chips" id="mEsempi">${['Matrimonio in giardino, oro e salvia, luci calde', 'Diciottesimo moderno in blu notte e argento', 'Battesimo delicato, avorio e azzurro polvere', 'Aperitivo al tramonto, boho, sabbia e oliva'].map(t => `<button type="button" data-v="${t}">${t}</button>`).join('')}</div>
    <div class="esp-azioni" style="margin-top:4px"><button type="button" class="esp-btn oro" id="mCrea">Crea la moodboard</button><button type="button" class="mic" id="mMic" aria-label="Detta a voce" hidden><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button></div>
  </div>
  <div id="mEsito"></div>
  <p class="esp-nota">La moodboard nasce in automatico dalle parole che scrivete. Per ora è un abbinamento guidato; quando useremo l'intelligenza artificiale lo diremo chiaramente. Foto dimostrative.</p>`),

foglio('tour', 'Tour delle location', `<h2>Guardatevi intorno</h2><p class="sotto">Trascinate la foto a destra e a sinistra per girare nella sala, come se ci foste.</p>
  ${chips('tLuogo', ['Sala ricevimenti', 'Giardino', 'Sala di gala'], 'Sala ricevimenti')}
  <div class="tour" id="tTour" style="margin-top:14px" role="img" aria-label="Vista della location"><span class="eti" id="tEti"></span></div>
  <div class="esp-azioni"><button type="button" class="esp-btn chiaro" id="tSx" aria-label="Gira a sinistra">Gira a sinistra</button><button type="button" class="esp-btn chiaro" id="tDx" aria-label="Gira a destra">Gira a destra</button></div>
  <p class="esp-nota">Foto dimostrative. I tour a 360° veri delle location partner arrivano dopo i sopralluoghi.</p>`),

foglio('anteprima', 'La vostra festa in 30 secondi', `<h2>La vostra festa in 30 secondi</h2><p class="sotto">Scrivete chi festeggia e quando: vi prepariamo un'anteprima animata da guardare e condividere.</p>
  <div class="esp-layout"><div class="esp-pannello">
    <label>Chi festeggia<input id="aChi" placeholder="Es. Giulia e Andrea"></label>
    <label>Che festa<select id="aTipo">${TIPI_EV.map(t => `<option>${t}</option>`).join('')}</select></label>
    <label>Quando<input type="date" id="aData"></label>
    <label>Una frase per voi<input id="aFrase" maxlength="70" placeholder="Es. Il giorno più bello"></label>
    <button type="button" class="esp-btn oro" id="aVai">Guarda l'anteprima</button>
  </div><div><div class="film" id="aFilm"><div class="barra" id="aBarra"></div></div>
    <div class="esp-azioni"><button type="button" class="esp-btn chiaro" id="aCondividi">Condividi</button>${allegaBtn('aAllega')}</div></div></div>
  <p class="esp-nota">Anteprima animata creata in automatico con foto dimostrative. Il video vero della vostra festa lo realizziamo con voi; se useremo l'intelligenza artificiale lo diremo sempre.</p>`),

foglio('alison', 'Alison', `<h2>Alison, la vostra assistente</h2><p class="sotto">Vi fa qualche domanda e prepara la richiesta al posto vostro. Potete scrivere o parlare.</p>
  <div class="chat" id="alChat" aria-live="polite"></div>
  <div class="risposte" id="alRisp" style="margin-top:10px"></div>
  <form class="chat-in" id="alForm"><input class="esp-campo" id="alIn" placeholder="Scrivete qui" autocomplete="off" aria-label="Il vostro messaggio"><button type="button" class="mic" id="alMic" aria-label="Detta a voce" hidden><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="esp-btn">Invia</button></form>
  <p class="esp-nota">Alison è un'assistente digitale con risposte guidate, non una persona. Quello che scrivete resta sul vostro dispositivo finché non scegliete di mandarcelo. La dettatura usa il servizio vocale del vostro browser.</p>`),

foglio('date', 'Date libere', `<h2>Date libere</h2><p class="sotto">Scegliete il giorno: vedete subito se siamo liberi. Le date più richieste si riempiono prima.</p>
  <div class="legenda"><span><i></i>Libera</span><span><i style="background:#f3ead6"></i>Quasi piena</span><span><i style="background:#e4e9f2"></i>Piena</span><span><i style="border-color:var(--oro)"></i>Fine settimana</span></div>
  <div class="esp-azioni" style="margin:0 0 12px"><button type="button" class="esp-btn chiaro" id="dPrima" aria-label="Mesi precedenti">Indietro</button><button type="button" class="esp-btn chiaro" id="dDopo" aria-label="Mesi successivi">Avanti</button></div>
  <div class="mesi" id="dMesi"></div>
  <div id="dScelta" class="consiglio-meteo" hidden></div>
  <p class="esp-nota">Disponibilità di esempio. Quando la X-DISK sarà collegata online, qui vedrete le date vere.</p>`),

foglio('meteo', 'Il meteo della vostra data', `<h2>Che tempo fa, di solito, quel giorno?</h2><p class="sotto">Guardiamo gli ultimi dieci anni nella settimana della vostra data: quante volte ha piovuto e che temperature ci sono state. Così decidiamo insieme il piano B.</p>
  <div class="esp-pannello" style="grid-template-columns:1fr 1fr auto;align-items:end">
    <label>Dove<select id="meZona"><option value="41.6667,13.0333">Montelanico</option><option value="41.9028,12.4964">Roma</option><option value="41.8070,12.6800">Castelli Romani</option><option value="41.4676,12.9036">Latina</option><option value="41.6396,13.3510">Frosinone</option><option value="41.4469,12.6290">Litorale (Anzio)</option></select></label>
    <label>Data<input type="date" id="meData"></label>
    <button type="button" class="esp-btn oro" id="meVai">Controlla</button>
  </div>
  <div id="meEsito" aria-live="polite"></div>
  <p class="esp-nota">Dati storici di Open-Meteo (archivio meteo europeo). Al servizio inviamo solo la zona scelta, nessun dato personale. Sono medie del passato, non una previsione.</p>`),

foglio('confronto', 'Confronta i pacchetti', `<h2>Gli otto pacchetti a confronto</h2><p class="sotto">Tutto quello che c'è in ognuno, riga per riga. Il preventivo vero arriva dopo il briefing.</p>
  <div class="tab-scorri"><table class="confronto" id="coTab"></table></div>
  <p class="esp-nota">Le cifre sono il compenso indicativo dell'event planner; location, catering e fornitori si aggiungono in base alla festa. Provate il <a href="#calcola">calcolatore</a>.</p>`),

foglio('mappa', 'Dove organizziamo', `<h2>Dove organizziamo</h2><p class="sotto">Lavoriamo tra Roma, i Castelli Romani e la provincia, e ci spostiamo volentieri. Filtrate per il tipo di luogo che cercate.</p>
  <div class="esp-pannello" style="margin-bottom:14px"><div class="esp-spunte" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label><input type="checkbox" data-f="giardino"> Con giardino</label><label><input type="checkbox" data-f="piscina"> Con piscina</label><label><input type="checkbox" data-f="coperto"> Al coperto</label><label><input type="checkbox" data-f="vista"> Con vista</label></div>
  <label><span>Ospiti almeno: <b id="maOspV">50</b></span><input type="range" id="maOsp" min="10" max="300" step="10" value="50"></label></div>
  <div class="zone" id="maZone"></div>
  <div class="esp-azioni"><button type="button" class="esp-btn chiaro" id="maMostra">Mostra la mappa delle zone</button></div>
  <div class="mappa-box" id="maMappa" hidden></div>
  <p class="esp-nota">Tipologie di esempio: i nomi delle location partner arrivano dopo i sopralluoghi. La mappa è di Google Maps e si carica solo se la aprite.</p>`),

foglio('inviti', 'Inviti digitali', `<h2>Inviti e «salva la data»</h2><p class="sotto">Create un invito da mandare su WhatsApp. Gli ospiti ricevono una busta chiusa con il fiocco: la toccano, il nastro si scioglie, la busta si apre e l'invito esce. Poi vedono il conto alla rovescia e vi rispondono con un tocco.</p>
  ${chips('iModo', ['Invito', 'Salva la data'], 'Invito')}
  <div class="esp-layout" style="margin-top:14px"><div class="esp-pannello">
    <label>Chi festeggia<input id="iChi" placeholder="Es. Matteo"></label>
    <label>Che festa<select id="iTipo">${TIPI_EV.map(t => `<option>${t}</option>`).join('')}</select></label>
    <label>Data<input type="date" id="iData"></label>
    <label>Ora<input type="time" id="iOra" value="20:00"></label>
    <label>Dove<input id="iDove" placeholder="Es. Villa Belvedere, Frascati"></label>
    <label>Messaggio<input id="iMsg" maxlength="90" placeholder="Es. Festeggia con noi i miei 18 anni"></label>
    <label>Stile${chips('iStile', ['Blu e oro', 'Avorio e salvia', 'Smeraldo e oro'], 'Blu e oro')}</label>
    <label>Il vostro WhatsApp per le risposte<input type="tel" id="iTel" placeholder="Es. 333 123 4567" inputmode="tel"></label>
    <div class="esp-spunte"><label><input type="checkbox" id="iGal" checked> Gli ospiti caricano foto e video (pacchetto digitale)</label></div>
  </div><div><div class="invito-prev" id="iPrev"></div>
    <div class="esp-azioni"><button type="button" class="esp-btn oro" id="iCrea">Crea l'invito con la busta</button></div>
    <div id="iLink" hidden></div></div></div>
  <p class="esp-nota">L'invito vive nel link: non salviamo nomi né numeri. Il numero serve solo per ricevere le risposte su WhatsApp.</p>`),

foglio('diretta', 'Il giorno della festa, in diretta', `<h2>Il giorno della festa, in diretta</h2><p class="sotto">All'ingresso lo staff accoglie gli ospiti con il QR dell'invito. Sui tavoli un QR apre la galleria: gli ospiti caricano le foto e voi le ritrovate nella vostra area clienti.</p>
  <div class="due-demo"><div><div class="telefono-demo"><h4>Ingresso ospiti</h4><p class="esp-nota" id="dvCont" style="margin:0 0 6px"></p><ul id="dvLista"></ul></div>
    <div class="esp-azioni" style="justify-content:center"><button type="button" class="esp-btn" id="dvEntra">Fai entrare un ospite</button></div></div>
  <div><div class="telefono-demo"><h4>Le foto degli ospiti</h4><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">${qrEsempio('galleria', 64)}<span class="esp-nota" style="margin:0">QR di esempio sul tavolo</span></div><div class="live-foto" id="dvFoto"></div></div>
    <div class="esp-azioni" style="justify-content:center"><button type="button" class="esp-btn" id="dvScatta">Arriva una foto</button></div></div></div>
  <p class="esp-nota">Dimostrazione con nomi e foto di esempio. Check-in e galleria veri arrivano con il collegamento online dell'area clienti. <a href="#digitale">Il pacchetto digitale</a></p>`),

foglio('digitale', 'Pacchetto digitale e stazioni foto', `<h2>Tutti i ricordi della festa, in un solo posto</h2><p class="sotto">Ogni ospite ha il suo QR: dall'invito o dal tavolo carica foto e video dal proprio telefono. Dopo la festa ricevete il pacchetto digitale con tutto dentro.</p>
  <ol class="passi-dig"><li><b>Il QR di ogni ospite</b><span>Arriva con l'invito digitale e sui tavoli: niente app da scaricare.</span></li><li><b>Foto e video in diretta</b><span>Gli ospiti scattano e caricano durante la festa, voi li vedete arrivare.</span></li><li><b>Il pacchetto digitale</b><span>Dopo la festa: galleria online da condividere, tutte le foto e i video da scaricare e un video ricordo montato da noi.</span></li><li><b>Nella vostra area clienti</b><span>Tutto resta nel vostro Point, insieme ai documenti della festa.</span></li></ol>
  <div class="esp-azioni"><a class="esp-btn oro" href="#inviti">Create l'invito con la busta</a><a class="esp-btn chiaro" id="dgProva" href="galleria.html" target="_blank" rel="noopener">Provate la galleria degli ospiti</a></div>
  <h2 style="margin-top:44px;font-size:clamp(26px,3.6vw,36px)">Stazioni foto a noleggio</h2><p class="sotto">Le portiamo, le montiamo e le seguiamo noi per tutta la festa. Ogni scatto finisce anche nel pacchetto digitale.</p>
  <div class="stazioni">${[['Cabina fotografica con stampa', 'Foto istantanee stampate con la cornice della festa, da portare a casa.'], ['Video a 360°', 'Una pedana girevole che crea brevi video al rallentatore, pronti per i social.'], ['Specchio selfie', 'Uno specchio interattivo che scatta, firma e stampa.'], ['Libro degli ospiti video', 'Un angolo dove ognuno lascia un messaggio video per i festeggiati.'], ['Angolo fotografico', 'Fondale, luci e accessori nei colori della festa.']].map(([t, d]) => `<div><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  <div class="esp-azioni"><button type="button" class="esp-btn" id="dgAllega">Aggiungi alla richiesta di preventivo</button></div>
  <p class="esp-nota">Prezzi su misura, in base a ore e numero di ospiti. Nel calcolatore trovate una fascia indicativa. Il caricamento vero delle foto arriva con il collegamento online dell'area clienti: per ora la galleria è una prova.</p>`),

`<dialog class="doc-stampa" id="docStampa" aria-label="Documento"><div class="barra-doc"><button type="button" class="esp-btn oro" id="docStampaVai">Stampa o salva in PDF</button><button type="button" class="esp-btn chiaro" style="color:var(--avorio);border-color:rgba(246,241,231,.5)" id="docChiudi">Chiudi</button></div><div class="foglio-a4" id="docCorpo"></div></dialog>`,
`<button type="button" class="alison-bolla" id="alBolla" aria-label="Parla con Alison, l'assistente digitale"><i>A</i>Alison</button>`
].join(''));

document.querySelectorAll('dialog.foglio').forEach(f => { if (f.dataset.legato) return; f.dataset.legato = 1; const x = f.querySelector('.foglio-x'); if (x && !x.onclick) x.onclick = () => f.close(); f.addEventListener('click', e => { if (e.target === f) f.close(); }); });

/* Apertura dei fogli: avvisa lo strumento giusto */
const ALL_APERTURA = {};
const allApri = (id, fn) => ALL_APERTURA[id] = fn;
const ALL_CHIUSURA = {};
document.querySelectorAll('dialog.foglio').forEach(d => new MutationObserver(() => { if (d.open) ALL_APERTURA[d.id.slice(2)]?.(); else ALL_CHIUSURA[d.id.slice(2)]?.(); }).observe(d, {attributes: true, attributeFilter: ['open']}));

/* ============ 1 · Sala virtuale ============ */
function disegnaSala(){
  const o = +$('sOsp').value; $('sOspV').textContent = o;
  const forma = chipScelto('sForma'), tov = presi('sTov')[0] || '#F6F1E7', centro = chipScelto('sCentro');
  const pista = $('sPista').checked, onore = $('sOnore').checked, dolci = $('sDolci').checked, dj = $('sDj').checked;
  const W = $('sTela').clientWidth && $('sTela').clientWidth < 520 ? 480 : 800, x0 = 40, x1 = W - 40; let y = 40, el = '';
  const posti = onore ? Math.max(0, o - 8) : o;
  const tav = [];
  if (forma === 'Tondi') for (let i = 0; i < Math.ceil(posti / 8); i++) tav.push('t');
  else if (forma === 'Imperiali') for (let i = 0; i < Math.ceil(posti / 12); i++) tav.push('i');
  else { const imp = Math.min(4, Math.ceil(posti / 24)); for (let i = 0; i < imp; i++) tav.push('i'); for (let i = 0; i < Math.ceil(Math.max(0, posti - imp * 12) / 8); i++) tav.push('t'); }
  if (onore) { el += `<rect x="${W / 2 - 110}" y="${y}" width="220" height="26" rx="4" fill="${tov}" stroke="#C9A45C" stroke-width="1.5"/>`; for (let k = 0; k < 8; k++) el += `<circle cx="${W / 2 - 96 + k * 27.4}" cy="${y + 36}" r="6" fill="#142A4E"/>`; el += `<text x="${W / 2}" y="${y + 17}" text-anchor="middle" font-size="11" fill="#142A4E">Tavolo d'onore</text>`; y += 62; }
  if (pista) { const pw = Math.min(300, 120 + o), ph = Math.min(150, 70 + o / 3); el += `<rect x="${W / 2 - pw / 2}" y="${y}" width="${pw}" height="${ph}" rx="6" fill="url(#parquet)" stroke="#C9A45C"/><text x="${W / 2}" y="${y + ph / 2 + 5}" text-anchor="middle" font-size="14" fill="#142A4E" font-family="Bodoni Moda,serif">Pista da ballo</text>`;
    if (dj) el += `<rect x="${W / 2 + pw / 2 + 14}" y="${y + 10}" width="70" height="34" rx="4" fill="#142A4E"/><text x="${W / 2 + pw / 2 + 49}" y="${y + 32}" text-anchor="middle" font-size="12" fill="#F6F1E7">DJ</text>`;
    if (dolci) el += `<rect x="${W / 2 - pw / 2 - 104}" y="${y + 10}" width="90" height="34" rx="17" fill="#E8D9B5" stroke="#C9A45C"/><text x="${W / 2 - pw / 2 - 59}" y="${y + 32}" text-anchor="middle" font-size="12" fill="#142A4E">Dolci</text>`;
    y += ph + 26; }
  else { if (dj || dolci) { if (dolci) el += `<rect x="${x0}" y="${y}" width="90" height="34" rx="17" fill="#E8D9B5" stroke="#C9A45C"/><text x="${x0 + 45}" y="${y + 22}" text-anchor="middle" font-size="12" fill="#142A4E">Dolci</text>`; if (dj) el += `<rect x="${x1 - 70}" y="${y}" width="70" height="34" rx="4" fill="#142A4E"/><text x="${x1 - 35}" y="${y + 22}" text-anchor="middle" font-size="12" fill="#F6F1E7">DJ</text>`; y += 54; } }
  const centrino = (cx, cy) => centro === 'Fiori' ? `<circle cx="${cx - 4}" cy="${cy}" r="4" fill="#8A9A82"/><circle cx="${cx + 4}" cy="${cy - 2}" r="4" fill="#F6F1E7" stroke="#8A9A82"/><circle cx="${cx}" cy="${cy + 4}" r="3.5" fill="#E8D9B5"/>` : centro === 'Candele' ? `<circle cx="${cx - 5}" cy="${cy}" r="2.5" fill="#C9A45C"/><circle cx="${cx + 5}" cy="${cy}" r="2.5" fill="#C9A45C"/><circle cx="${cx}" cy="${cy - 4}" r="2.5" fill="#E6CB8B"/>` : centro === 'Palloncini' ? `<circle cx="${cx - 4}" cy="${cy - 2}" r="4.5" fill="#C9A45C"/><circle cx="${cx + 4}" cy="${cy - 3}" r="4.5" fill="#142A4E"/><circle cx="${cx}" cy="${cy + 3}" r="4.5" fill="#F6F1E7" stroke="#C9A45C" stroke-width=".8"/>` : '';
  const tondi = tav.filter(t => t === 't').length, imp = tav.filter(t => t === 'i').length;
  const cellT = 78, colsT = Math.floor((x1 - x0) / cellT), cellIw = 180, colsI = Math.floor((x1 - x0) / cellIw);
  for (let i = 0; i < imp; i++) { const c = i % colsI, r = Math.floor(i / colsI), cx = x0 + c * cellIw + cellIw / 2, cy = y + r * 74 + 30;
    el += `<g class="tav" data-t="${i + 1}"><rect x="${cx - 70}" y="${cy - 13}" width="140" height="26" rx="4" fill="${tov}" stroke="#b9ad92"/>`; for (let k = 0; k < 6; k++) { el += `<circle cx="${cx - 58 + k * 23.2}" cy="${cy - 22}" r="5.5" fill="#142A4E"/><circle cx="${cx - 58 + k * 23.2}" cy="${cy + 22}" r="5.5" fill="#142A4E"/>`; } el += centrino(cx, cy) + `<text x="${cx + 52}" y="${cy + 5}" text-anchor="middle" font-size="9" fill="#4a5263">${i + 1}</text></g>`; }
  if (imp) y += Math.ceil(imp / colsI) * 74 + 6;
  for (let i = 0; i < tondi; i++) { const c = i % colsT, r = Math.floor(i / colsT), cx = x0 + c * cellT + cellT / 2, cy = y + r * cellT + cellT / 2;
    el += `<g class="tav" data-t="${i + 1 + imp}">`;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; el += `<circle cx="${(cx + Math.cos(a) * 31).toFixed(1)}" cy="${(cy + Math.sin(a) * 31).toFixed(1)}" r="5.5" fill="#142A4E"/>`; }
    el += `<circle cx="${cx}" cy="${cy}" r="23" fill="${tov}" stroke="#b9ad92"/>${centrino(cx, cy)}<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="8" fill="#4a5263">${i + 1 + imp}</text></g>`; }
  if (tondi) y += Math.ceil(tondi / colsT) * cellT;
  const H = y + 50;
  $('sTela').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pianta della sala con ${tav.length} tavoli"><defs><pattern id="parquet" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#efe4cc"/><path d="M0 8h16M8 0v8M0 16V8" stroke="#dccaa4" stroke-width="1"/></pattern></defs><rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="10" fill="#fbf8f2" stroke="#142A4E" stroke-width="3"/><rect x="${W / 2 - 40}" y="${H - 13}" width="80" height="6" fill="#fbf8f2"/><text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="11" fill="#4a5263">Ingresso</text>${el}</svg>`;
  const mq = Math.round(o * 1.4 + (pista ? 30 + o / 4 : 0) + (dolci ? 6 : 0) + (dj ? 8 : 0));
  $('sDati').innerHTML = `<div><b>${tav.length}</b>tavoli</div><div><b>${o}</b>ospiti</div><div><b>${mq} m²</b>sala consigliata, circa</div>`;
}
['sOsp', 'sPista', 'sOnore', 'sDolci', 'sDj'].forEach(id => $(id).addEventListener('input', disegnaSala));
legaChips('sForma', disegnaSala); legaChips('sCentro', disegnaSala); legaCampioni('sTov', disegnaSala);
allApri('sala', disegnaSala);
$('sAllega').onclick = () => allega('Dalla sala virtuale', `${$('sOsp').value} ospiti, tavoli ${chipScelto('sForma').toLowerCase()}, tovaglie ${nomeColore(presi('sTov')[0]).toLowerCase()}, centrotavola ${chipScelto('sCentro').toLowerCase()}${$('sPista').checked ? ', pista da ballo' : ''}${$('sOnore').checked ? ", tavolo d'onore" : ''}${$('sDolci').checked ? ', angolo dolci' : ''}${$('sDj').checked ? ', postazione DJ' : ''}`);

/* ============ 2 e 3 · Palloncini ============ */
function svgPalloncini(forma, col, mis, num, W = 600, H = 400, pre = 'p'){
  const r = seme(forma + col.join() + mis + num), base = {Piccola: 12, Media: 16, Grande: 20}[mis] * (W / 600);
  const grad = col.map((c, i) => `<radialGradient id="${pre}g${i}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${schiarisci(c, .55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('');
  let b = '', k = 0;
  const pal = (x, y, s) => { const i = k++ % col.length; b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="url(#${pre}g${i})" stroke="rgba(20,42,78,.12)" stroke-width=".6"/>`; };
  const grappolo = (x, y, f = 1) => { for (let j = 0; j < 4; j++) pal(x + (r() - .5) * base * 1.6 * f, y + (r() - .5) * base * 1.6 * f, base * f * (.7 + r() * .5)); };
  const arco = (cx, cy, R, f = 1, da = Math.PI, a = 0) => { const n = Math.max(6, Math.round(Math.abs(da - a) * R / (base * f * 1.05))); for (let i = 0; i <= n; i++) { const t = da + (a - da) * i / n; grappolo(cx + Math.cos(t) * R, cy - Math.sin(t) * R, f); } };
  const linea = (x1, y1, x2, y2, f = 1) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / (base * f * 1.1))); for (let i = 0; i <= n; i++) grappolo(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, f); };
  const pav = `<rect x="0" y="${H * .955}" width="${W}" height="${H * .045}" fill="#efe7d6"/>`;
  if (forma === 'Arco') { b += pav; arco(W / 2, H * .95, Math.min(W * .4, H * .8)); }
  else if (forma === 'Ingresso') { b += pav + `<rect x="${W * .3}" y="${H * .25}" width="${W * .4}" height="${H * .71}" fill="#e9e2d3"/><text x="${W / 2}" y="${H * .62}" text-anchor="middle" font-family="Jost,sans-serif" font-size="${H * .05}" fill="#4a5263">Benvenuti</text>`; linea(W * .26, H * .94, W * .26, H * .2); linea(W * .74, H * .94, W * .74, H * .2); linea(W * .26, H * .2, W * .74, H * .2); grappolo(W * .26, H * .2, 1.6); grappolo(W * .74, H * .2, 1.6); }
  else if (forma === 'Tunnel') { b += pav; const Rm = Math.min(W * .42, H * .85); [[.5, .55], [.75, .75], [1, 1]].forEach(([R, f]) => arco(W / 2, H * .95, Rm * R, f)); }
  else if (forma === 'Muro') { b += pav; const x0 = W * .18, x1 = W * .82, y0 = H * .1, y1 = H * .93, st = base * 1.5; for (let y = y0; y < y1; y += st * .86) for (let x = x0 + ((y - y0) / (st * .86) % 2 ? st / 2 : 0); x < x1; x += st) pal(x, y, base * .82); if (num) { const t = num.slice(0, 10), w = Math.min(W * .56, H * .09 * t.length + W * .08); b += `<rect x="${W / 2 - w / 2}" y="${H * .41}" width="${w}" height="${H * .2}" rx="${H * .1}" fill="#142A4E" stroke="#C9A45C" stroke-width="2"/><text x="${W / 2}" y="${H * .555}" text-anchor="middle" font-family="Bodoni Moda,Didot,serif" font-size="${H * .13}" fill="#E6CB8B">${esc(t)}</text>`; } }
  else if (forma === 'Scenografia') { b += pav + `<rect x="${W * .18}" y="${H * .12}" width="${W * .64}" height="${H * .84}" rx="${W * .32}" ry="${W * .32}" fill="#e9e2d3"/><rect x="${W * .18}" y="${H * .5}" width="${W * .64}" height="${H * .46}" fill="#e9e2d3"/>`; arco(W / 2, H * .12 + W * .32, W * .32, 1.15, Math.PI * 1.08, Math.PI * .42); arco(W / 2, H * .12 + W * .32, W * .32, .7, Math.PI * .42, Math.PI * .3); for (let i = 0; i < 12; i++) grappolo(W * (.1 + r() * .16), H * (.93 - r() * .3), 1.15 - i * .03); for (let i = 0; i < 7; i++) grappolo(W * (.72 + r() * .16), H * (.93 - r() * .1), .9); }
  else if (forma === 'Cornice') { b += pav + `<rect x="${W / 2 - 4}" y="${H * .5}" width="8" height="${H * .46}" fill="#C9A45C"/>`; arco(W / 2, H * .45, H * .36, 1, Math.PI * .85, Math.PI * -.85); arco(W / 2, H * .45, H * .36, .6, Math.PI * -.85, Math.PI * -1.15); }
  else if (forma === 'Colonne') { b += pav; [W * .22, W * .78].forEach(x => { b += `<rect x="${x - 26}" y="${H * .93}" width="52" height="10" rx="3" fill="#142A4E"/>`; for (let y = H * .9; y > H * .3; y -= base * 1.3) for (let j = 0; j < 4; j++) { const a = j / 4 * Math.PI * 2 + y; pal(x + Math.cos(a) * base * .9, y + Math.sin(a) * base * .4, base * .85); } pal(x, H * .3 - base * 1.6, base * 2.2); }); }
  else if (forma === 'Ghirlanda') { for (let x = 20; x < W - 20; x += base * 1.2) { const y = H * .28 + Math.sin(x / W * Math.PI * 2) * H * .1; grappolo(x, y); if (r() > .82) { b += `<path d="M${x} ${y} q 6 40 0 80" stroke="#BFC3C9" fill="none"/>`; pal(x, y + 88 * W / 600, base * .8); } } }
  else if (forma === 'Soffitto') { b += `<rect x="0" y="0" width="${W}" height="${H * .06}" fill="#e9e2d3"/>`; for (let i = 0; i < 26; i++) { const x = W * (.05 + r() * .9), y = H * (.12 + r() * .22); b += `<path d="M${x} ${y + base} q ${(r() - .5) * 20} ${H * .2} ${(r() - .5) * 10} ${H * (.3 + r() * .25)}" stroke="#C9A45C" stroke-width="1.2" fill="none"/>`; pal(x, y, base * (1 + r() * .4)); } }
  else if (forma === 'Centrotavola') { b += `<ellipse cx="${W / 2}" cy="${H * .84}" rx="${W * .4}" ry="${H * .08}" fill="#F6F1E7" stroke="#d6ccb6"/><rect x="${W * .1}" y="${H * .84}" width="${W * .8}" height="${H * .1}" fill="#F6F1E7"/>`; [[.3, .42], [.5, .3], [.7, .42]].forEach(([x, y]) => { b += `<path d="M${W / 2} ${H * .8} L${W * x} ${H * y}" stroke="#C9A45C" stroke-width="1.5"/>`; grappolo(W * x, H * y, 1.4); }); b += `<rect x="${W / 2 - 22}" y="${H * .74}" width="44" height="${H * .08}" rx="6" fill="#C9A45C"/>`; }
  else { const t = (num || '18').slice(0, 6);
    b += pav + `<text x="${W / 2}" y="${H * .8}" text-anchor="middle" font-family="Bodoni Moda,Didot,serif" font-size="${H * (t.length > 3 ? 2.1 / t.length : .78)}" fill="url(#${pre}pat)" stroke="${col[0]}" stroke-width="2">${esc(t)}</text>`;
    for (let x = 60 * W / 600; x < W - 40; x += base * 2.4) pal(x + (r() - .5) * 10, H * .94 - r() * 10, base * .8); }
  const s = base * 2.2;
  const pat = `<pattern id="${pre}pat" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="${schiarisci(col[0], .7)}"/>${col.map((c, i) => `<circle cx="${(i % 2 ? .75 : .25) * s}" cy="${(i > 1 ? .75 : .3) * s}" r="${s * .26}" fill="url(#${pre}g${i})"/>`).join('')}</pattern>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc((FORME_P.find(f => f[0] === forma) || [, forma])[1])} con palloncini"><defs>${grad}${pat}</defs><g class="galleggia">${b}</g></svg>`;
}
const prezzoP = (f, m) => { const x = FORME_P.find(z => z[0] === f) || FORME_P[0]; return [Math.round(x[3] * FATT_P[m] / 10) * 10, Math.round(x[4] * FATT_P[m] / 10) * 10]; };
function catalogoP(){
  const col = presi('pCol').length ? presi('pCol') : ['#C9A45C'], f0 = chipScelto('pForma');
  $('pCat').innerHTML = FORME_P.map(([f, n, d], i) => { const [a, b] = prezzoP(f, 'Media'); return `<button type="button" data-f="${f}" aria-pressed="${f === f0}">${svgPalloncini(f, col, 'Media', f === 'Muro' ? 'Auguri' : '18', 300, 200, 'c' + i)}<b>${n}</b><span>${d}</span><em>da ${euro(a)} a ${euro(b)}</em></button>`; }).join('');
}
function disegnaPalloncini(){
  const f = chipScelto('pForma'), col = presi('pCol'), m = chipScelto('pMis');
  $('pNumL').hidden = !['Numeri', 'Muro'].includes(f);
  const svg = svgPalloncini(f, col.length ? col : ['#C9A45C'], m, f === 'Muro' || f === 'Numeri' ? $('pNum').value.trim() : '');
  $('pTela').innerHTML = svg; if (!$('pSala').hidden) $('pSovra').innerHTML = svgPalloncini(f, col.length ? col : ['#C9A45C'], m, $('pNum').value.trim(), 600, 400, 's');
  const [a, b] = prezzoP(f, m), x = FORME_P.find(z => z[0] === f);
  $('pDati').innerHTML = `<div><b>${euro(a)} – ${euro(b)}</b>indicativo, montaggio compreso</div><div><b>${x[1]}</b>${x[2]}</div>`;
  catalogoP();
}
$('pCat').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; $('pForma').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === b.dataset.f)); disegnaPalloncini(); $('f-palloncini').scrollTo({top: 0, behavior: fermo ? 'auto' : 'smooth'}); };
legaChips('pForma', disegnaPalloncini); legaChips('pMis', disegnaPalloncini); legaCampioni('pCol', disegnaPalloncini); $('pNum').addEventListener('input', disegnaPalloncini);
allApri('palloncini', disegnaPalloncini);
$('pFoto').onchange = () => {
  const f = $('pFoto').files[0]; if (!f) return;
  const u = URL.createObjectURL(f); $('pSalaImg').src = u; $('pSala').hidden = false; $('pScalaL').hidden = false; disegnaPalloncini(); traccia('palloncini_foto', '');
};
$('pScala').oninput = () => $('pSovra').style.width = $('pScala').value + '%';
{ let tr = null; const s = $('pSovra');
  s.addEventListener('pointerdown', e => { tr = {x: e.clientX, y: e.clientY, l: s.offsetLeft, t: s.offsetTop}; s.setPointerCapture(e.pointerId); });
  s.addEventListener('pointermove', e => { if (!tr) return; const box = $('pSala').getBoundingClientRect(); s.style.left = ((tr.l + e.clientX - tr.x) / box.width * 100) + '%'; s.style.top = ((tr.t + e.clientY - tr.y) / box.height * 100) + '%'; });
  s.addEventListener('pointerup', () => tr = null); s.addEventListener('pointercancel', () => tr = null); }
$('pAllega').onclick = () => allega('Dal simulatore di palloncini', `${chipScelto('pForma')}${['Numeri', 'Muro'].includes(chipScelto('pForma')) && $('pNum').value ? ' «' + $('pNum').value + '»' : ''}, misura ${chipScelto('pMis').toLowerCase()}, colori ${presi('pCol').map(nomeColore).join(', ').toLowerCase()}`);

/* ============ 4 · Moodboard ============ */
const PAROLE = [
  [/oro|dorat|champagne/, ['#C9A45C', '#E8D9B5'], 'Dettagli dorati: posate, cornici e candelieri'],
  [/blu|notte|navy/, ['#142A4E'], 'Tovagliato blu notte e luci calde'],
  [/salvia|verde|green|natura|bosco/, ['#8A9A82', '#6B7A4B'], 'Verde sciolto e foglie di eucalipto'],
  [/smeraldo/, ['#0F5A47'], 'Velluto smeraldo su sedute e runner'],
  [/bianc|avorio|panna|delicat|candid/, ['#F6F1E7', '#FFFFFF'], 'Lino avorio e fiori bianchi'],
  [/azzurr|celest|mare|polvere/, ['#9DB7CC'], 'Accenti azzurro polvere e vetro'],
  [/argent|grigi|perla|modern/, ['#BFC3C9', '#D8D6D0'], 'Metallo argento e linee pulite'],
  [/boho|sabbia|beige|natural|tramonto|rustic/, ['#D9C4A1', '#6B7A4B'], 'Legno, juta e erba della pampa']
];
const TIPO_PAROLE = [[/matrimon|spos|nozze|sì/, 'Matrimoni'], [/diciott|18|compleann|anni/, 'Compleanni'], [/aperitiv|cena|cocktail|tramonto/, 'Aperitivi e cene'], [/giardin|estate|aperto|prato/, 'Feste in giardino'], [/battesim|comunion|cresim/, 'Battesimi e comunioni'], [/laure/, 'Lauree'], [/anniversar/, 'Anniversari'], [/aziend|lavoro|team/, 'Aziende'], [/gala|elegan|lusso/, 'Gala e cerimonie']];
const ATMO = [[/elegan|lusso|gala/, 'Elegante', 'Quartetto d\'archi all\'aperitivo, poi DJ con selezione raffinata'], [/romant/, 'Romantica', 'Luci soffuse, candele e acustico dal vivo'], [/boho|rustic|natural/, 'Naturale', 'Chitarra acustica al tramonto e playlist soul'], [/modern|minimal/, 'Moderna', 'DJ set e luci architetturali'], [/allegr|diciott|18|festa|ballare/, 'Di festa', 'DJ con vocalist e pista luminosa'], [/delicat|intim|battesim/, 'Intima', 'Pianoforte e tavola conviviale']];
function moodboard(){
  const t = $('mTesto').value.toLowerCase(); if (!t.trim()) { $('mTesto').focus(); return; }
  let pal = [], idee = [];
  PAROLE.forEach(([re, c, i]) => { if (re.test(t)) { pal.push(...c); idee.push(i); } });
  pal = [...new Set(pal)]; ['#142A4E', '#C9A45C', '#F6F1E7', '#8A9A82', '#D8D6D0'].forEach(c => pal.length < 5 && !pal.includes(c) && pal.push(c)); pal = pal.slice(0, 5);
  const tipi = TIPO_PAROLE.filter(([re]) => re.test(t)).map(x => x[1]);
  let foto = fotoDi(...(tipi.length ? tipi : ['Matrimoni', 'Feste private'])); const rnd = seme(t); foto = foto.sort(() => rnd() - .5).slice(0, 4);
  if (foto.length < 4) foto = foto.concat(FOTO.filter(f => !foto.includes(f)).slice(0, 4 - foto.length));
  const at = ATMO.find(([re]) => re.test(t)) || [null, 'Calda e accogliente', 'Playlist su misura e un momento musicale a sorpresa'];
  const scuro = c => ['#142A4E', '#0F5A47', '#6B7A4B'].includes(c);
  $('mEsito').innerHTML = `<div class="mood"><img class="grande" src="${src(foto[0])}" alt="${esc(foto[0][1])}"><img src="${src(foto[1])}" alt="${esc(foto[1][1])}"><img src="${src(foto[2])}" alt="${esc(foto[2][1])}">
    <div class="palette">${pal.map(c => `<div style="background:${c};color:${scuro(c) ? '#F6F1E7' : '#142A4E'}">${nomeColore(c)}</div>`).join('')}</div>
    <div class="testo"><b>Atmosfera: ${at[1]}</b><br>${(idee.length ? idee : ['Fiori di stagione e tovagliato avorio']).join('. ')}.<br>Musica: ${at[2]}.</div><img src="${src(foto[3])}" alt="${esc(foto[3][1])}"></div>
    <div class="esp-azioni">${allegaBtn('mAllega')}</div>`;
  $('mAllega').onclick = () => allega('Dalla moodboard', `${$('mTesto').value.trim()}\nPalette: ${pal.map(nomeColore).join(', ')}. Atmosfera: ${at[1].toLowerCase()}.`);
  traccia('moodboard', t.slice(0, 40));
}
$('mCrea').onclick = moodboard;
$('mEsempi').onclick = e => { const b = e.target.closest('button'); if (b) { $('mTesto').value = b.dataset.v; moodboard(); } };

/* ============ 5 · Tour ============ */
const TOUR = {'Sala ricevimenti': fotoDi('Matrimoni')[1], 'Giardino': fotoDi('Feste in giardino')[0], 'Sala di gala': fotoDi('Gala e cerimonie')[0]};
let tPos = 0, tGira = null;
function tour(){ const f = TOUR[chipScelto('tLuogo')] || FOTO[0]; $('tTour').style.backgroundImage = `url(${src(f)})`; $('tEti').textContent = chipScelto('tLuogo') + ' · foto dimostrativa'; }
legaChips('tLuogo', tour);
const tMuovi = d => { tPos += d; $('tTour').style.backgroundPositionX = tPos + 'px'; };
$('tSx').onclick = () => tMuovi(160); $('tDx').onclick = () => tMuovi(-160);
{ let x = null; const t = $('tTour');
  t.addEventListener('pointerdown', e => { x = e.clientX; t.setPointerCapture(e.pointerId); clearInterval(tGira); });
  t.addEventListener('pointermove', e => { if (x === null) return; tMuovi(e.clientX - x); x = e.clientX; });
  t.addEventListener('pointerup', () => x = null); }
allApri('tour', () => { tour(); clearInterval(tGira); if (!fermo) tGira = setInterval(() => $('f-tour').open ? tMuovi(-1) : clearInterval(tGira), 40); });

/* ============ 6 · Anteprima animata ============ */
const FOTO_TIPO = {Matrimonio: 'Matrimoni', Compleanno: 'Compleanni', Diciottesimo: 'Compleanni', Aperitivo: 'Aperitivi e cene', 'Cena privata': 'Aperitivi e cene', Battesimo: 'Battesimi e comunioni', 'Comunione o cresima': 'Battesimi e comunioni', Laurea: 'Lauree', Anniversario: 'Anniversari', 'Evento aziendale': 'Aziende', 'Cena di gala': 'Gala e cerimonie'};
let aTimer = null;
function anteprima(){
  clearTimeout(aTimer);
  const chi = $('aChi').value.trim() || 'La vostra festa', tipo = $('aTipo').value, d = $('aData').value, frase = $('aFrase').value.trim() || 'Voi vi godete la festa, al resto pensiamo noi';
  const dt = d ? new Date(d + 'T12:00').toLocaleDateString('it-IT', {day: 'numeric', month: 'long', year: 'numeric'}) : 'presto';
  let f = fotoDi(FOTO_TIPO[tipo] || 'Feste private'); if (f.length < 4) f = f.concat(fotoDi('Feste private', 'Feste in giardino')); f = f.slice(0, 4);
  const did = ["L'accoglienza", 'La tavola', 'Il brindisi', 'La festa'];
  const scene = [`<div class="scena titolo"><div><img src="marchio/sigillo-su-blu.svg" alt=""><h3>${esc(chi)}</h3><p>${esc(tipo)} · ${esc(dt)}</p></div></div>`, ...f.map((x, i) => `<div class="scena"><img src="${src(x)}" alt=""><div class="didascalia">${did[i]}</div></div>`), `<div class="scena titolo"><div><h3 style="font-size:clamp(24px,4.5vw,40px)">${esc(frase)}</h3><p>Suprema Event</p></div></div>`];
  $('aFilm').innerHTML = `<div class="barra" id="aBarra"></div>` + scene.join('');
  const sc = [...$('aFilm').querySelectorAll('.scena')], dur = 4800, tot = dur * sc.length;
  const b = $('aBarra'); b.style.transition = 'none'; b.style.width = '0'; requestAnimationFrame(() => { b.style.transition = `width ${tot}ms linear`; b.style.width = '100%'; });
  let i = 0; const vai = () => { sc.forEach((s, j) => s.classList.toggle('on', j === i)); if (++i < sc.length) aTimer = setTimeout(vai, dur); };
  vai(); traccia('anteprima', tipo);
}
$('aVai').onclick = anteprima;
allApri('anteprima', () => { if (!$('aFilm').querySelector('.scena')) anteprima(); });
$('aCondividi').onclick = async () => { const t = `Guardate che festa: ${$('aChi').value || 'la nostra festa'} con Suprema Event`; const u = location.href.split('#')[0] + '#anteprima'; try { await navigator.share({title: 'Suprema Event', text: t, url: u}); } catch { open(waLink('', t + ' ' + u).replace('wa.me/?', 'wa.me/?'), '_blank'); } };
$('aAllega').onclick = () => allega("Dall'anteprima animata", `${$('aChi').value}, ${$('aTipo').value}${$('aData').value ? ', ' + $('aData').value : ''}`, $('aTipo').value);

/* ============ 7 e 8 · Alison e dettatura ============ */
const Riconosci = window.SpeechRecognition || window.webkitSpeechRecognition;
function dettatura(btn, campo){
  if (!Riconosci) return; btn.hidden = false; let rec = null;
  btn.onclick = () => {
    if (rec) { rec.stop(); return; }
    rec = new Riconosci(); rec.lang = 'it-IT'; rec.interimResults = true;
    const prima = campo.value ? campo.value.trim() + ' ' : '';
    rec.onresult = e => { campo.value = prima + [...e.results].map(r => r[0].transcript).join(''); campo.dispatchEvent(new Event('input')); };
    rec.onend = () => { rec = null; btn.classList.remove('va'); btn.setAttribute('aria-label', 'Detta a voce'); };
    rec.onerror = () => rec?.stop();
    rec.start(); btn.classList.add('va'); btn.setAttribute('aria-label', 'Ferma la dettatura'); traccia('voce', '');
  };
}
dettatura($('mMic'), $('mTesto')); dettatura($('alMic'), $('alIn'));
{ const ta = $('formPrev')?.elements.messaggio; if (ta && Riconosci) { const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.innerHTML = $('alMic').innerHTML; b.style.cssText = 'margin-top:8px;background:transparent;color:var(--avorio);border-color:rgba(246,241,231,.5)'; ta.after(b); const n = document.createElement('span'); n.textContent = ' Preferite parlare? Toccate il microfono e dettate.'; n.style.cssText = 'font-size:14px;opacity:.8'; b.after(n); dettatura(b, ta); } }

const AL = {passo: 0, dati: {}};
const domande = [
  {k: 'tipo', d: 'Ciao, sono Alison, l\'assistente digitale di Suprema Event. Vi aiuto a raccontare la festa in un minuto. Che festa avete in mente?', r: TIPI_EV.concat('Altro')},
  {k: 'data', d: 'Bellissimo. Avete già una data, anche indicativa?', r: ['Non ancora', 'Entro tre mesi', 'Entro sei mesi', 'Più avanti'], data: true},
  {k: 'ospiti', d: 'Quanti ospiti, più o meno?', r: ['Fino a 30', 'Da 30 a 80', 'Da 80 a 150', 'Oltre 150']},
  {k: 'idea', d: 'Raccontatemi come la immaginate: luogo, colori, atmosfera. Potete anche dettarla con il microfono.', r: ['Non lo so ancora, aiutatemi voi']},
  {k: 'nome', d: 'Come vi chiamate?', r: []}
];
const bolla = (t, chi) => { $('alChat').insertAdjacentHTML('beforeend', `<div class="msg ${chi}">${t}</div>`); $('alChat').scrollTop = 1e6; };
function alDomanda(){
  const d = domande[AL.passo];
  if (!d) return alFine();
  setTimeout(() => { bolla(esc(d.d), 'a'); $('alRisp').innerHTML = (d.data ? `<input type="date" class="esp-campo" id="alData" style="max-width:190px">` : '') + d.r.map(r => `<button type="button" class="esp-btn chiaro" data-r="${esc(r)}">${esc(r)}</button>`).join(''); if (d.data) $('alData').onchange = () => alRisposta($('alData').value); }, 350);
}
function rispostaFaq(t){
  const parole = t.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  let best = null, punti = 0;
  FAQ.forEach(([d, r]) => { const s = parole.filter(w => (d + ' ' + r).toLowerCase().includes(w)).length; if (s > punti) { punti = s; best = r; } });
  return punti >= 2 ? best : null;
}
function alRisposta(t){
  t = String(t).trim(); if (!t) return;
  bolla(esc(t), 'u'); $('alIn').value = ''; $('alRisp').innerHTML = '';
  if (t.includes('?')) { const r = rispostaFaq(t); setTimeout(() => bolla(r ? esc(r) : 'Bella domanda: la giro al vostro event planner, che vi risponde di persona. Intanto continuiamo.', 'a'), 300); setTimeout(alDomanda, 700); return; }
  const d = domande[AL.passo]; AL.dati[d.k] = t; AL.passo++; alDomanda();
}
function alFine(){
  const x = AL.dati;
  const riass = `${x.tipo}, data: ${x.data}, ospiti: ${x.ospiti}. ${x.idea}`;
  setTimeout(() => {
    bolla(`Grazie ${esc(x.nome)}. Ecco la vostra festa in breve:<br><b>${esc(riass)}</b><br>Come preferite andare avanti?`, 'a');
    $('alRisp').innerHTML = `<button type="button" class="esp-btn oro" id="alPrev">Mandala come richiesta</button><a class="esp-btn chiaro" href="#percorso">Prenota il caffè su Meet</a><a class="esp-btn chiaro" target="_blank" rel="noopener" href="${waLink(NUM_G, 'Ciao, sono ' + x.nome + '. ' + riass)}">Scrivi su WhatsApp</a>`;
    $('alPrev').onclick = () => { const f = $('formPrev'); f.elements.nome.value = x.nome; if (/^\d{4}-/.test(x.data)) f.elements.data.value = x.data; const n = (x.ospiti.match(/\d+/g) || []).pop(); if (n) f.elements.ospiti.value = n; allega('Da Alison', riass, TIPI_EV.includes(x.tipo) ? x.tipo : null); };
  }, 350);
}
$('alRisp').onclick = e => { const b = e.target.closest('[data-r]'); if (b) alRisposta(b.dataset.r); };
$('alForm').onsubmit = e => { e.preventDefault(); alRisposta($('alIn').value); };
allApri('alison', () => { if (!$('alChat').children.length) { AL.passo = 0; AL.dati = {}; alDomanda(); } setTimeout(() => $('alIn').focus({preventScroll: true}), 400); });
$('alBolla').onclick = () => { traccia('apre', 'alison'); vaiA('alison'); };

/* ============ 9 · Date libere ============ */
let dMese = 0, dScelta = '';
const occupate = (() => { const m = {}; try { (JSON.parse(localStorage.getItem('se_xdisk') || '{}').clienti || []).filter(c => c.stato === 'definitivo' && c.festa?.data).forEach(c => m[c.festa.data] = (m[c.festa.data] || 0) + 1); } catch {} return m; })();
function statoData(iso, dow){
  const n = occupate[iso] || 0; if (n >= 2) return 'piena'; if (n === 1) return 'poche';
  const r = seme(iso)(); if (dow === 6) return r < .3 ? 'piena' : r < .7 ? 'poche' : ''; if (dow === 5 || dow === 0) return r < .12 ? 'piena' : r < .4 ? 'poche' : ''; return r < .05 ? 'poche' : '';
}
function calendario(){
  const oggi = new Date(); oggi.setHours(0, 0, 0, 0); let h = '';
  for (let m = 0; m < 2; m++) {
    const p = new Date(oggi.getFullYear(), oggi.getMonth() + dMese + m, 1), gg = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate(), off = (p.getDay() + 6) % 7;
    h += `<div class="mese"><h3>${p.toLocaleDateString('it-IT', {month: 'long', year: 'numeric'})}</h3><div class="giorni">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(g => `<span class="gs">${g}</span>`).join('')}${'<span></span>'.repeat(off)}`;
    for (let g = 1; g <= gg; g++) { const d = new Date(p.getFullYear(), p.getMonth(), g), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(g).padStart(2, '0')}`, dow = d.getDay(), st = d <= oggi ? 'passata' : statoData(iso, dow);
      h += `<button type="button" data-d="${iso}" class="${[st, dow === 0 || dow === 6 ? 'we' : ''].join(' ')}" ${st === 'passata' || st === 'piena' ? 'disabled' : ''} aria-pressed="${iso === dScelta}" aria-label="${d.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'})}${st === 'piena' ? ', piena' : st === 'poche' ? ', quasi piena' : st === 'passata' ? '' : ', libera'}">${g}</button>`; }
    h += '</div></div>';
  }
  $('dMesi').innerHTML = h; $('dPrima').disabled = dMese <= 0; $('dDopo').disabled = dMese >= 10;
}
$('dMesi').onclick = e => {
  const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; dScelta = b.dataset.d; calendario();
  const dt = new Date(dScelta + 'T12:00').toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  $('dScelta').hidden = false; $('dScelta').innerHTML = `<b>${dt}</b>: ${b.classList.contains('poche') ? 'quasi piena, meglio fermarla presto.' : 'libera.'}<div class="esp-azioni"><button type="button" class="esp-btn" id="dChiedi">Chiedi questa data</button><button type="button" class="esp-btn chiaro" id="dMeteo">Che tempo fa di solito?</button></div>`;
  $('dChiedi').onclick = () => { $('formPrev').elements.data.value = dScelta; allega('Dalle date libere', `Vorremmo ${dt}`); };
  $('dMeteo').onclick = () => { $('meData').value = dScelta; vaiA('meteo'); meteo(); };
};
$('dPrima').onclick = () => { dMese = Math.max(0, dMese - 2); calendario(); }; $('dDopo').onclick = () => { dMese += 2; calendario(); };
allApri('date', calendario);

/* ============ 13 · Meteo storico ============ */
const meCache = {};
async function meteo(){
  const d = $('meData').value, z = $('meZona').value, out = $('meEsito');
  if (!d) { $('meData').focus(); return; }
  const [lat, lon] = z.split(','), anno = new Date().getFullYear() - 1;
  out.innerHTML = '<p class="esp-nota">Sto guardando gli ultimi dieci anni…</p>';
  try {
    meCache[z] ??= await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${anno - 9}-01-01&end_date=${anno}-12-31&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Europe%2FRome`).then(r => { if (!r.ok) throw 0; return r.json(); });
    const D = meCache[z].daily, [, mm, gg] = d.split('-').map(Number);
    let n = 0, pioggia = 0, tx = 0, tn = 0;
    D.time.forEach((t, i) => { const x = new Date(t + 'T12:00'), rif = new Date(x.getFullYear(), mm - 1, gg, 12); if (Math.abs(x - rif) <= 3 * 864e5 && D.temperature_2m_max[i] != null) { n++; if (D.precipitation_sum[i] >= 1) pioggia++; tx += D.temperature_2m_max[i]; tn += D.temperature_2m_min[i]; } });
    if (!n) throw 0;
    const p = Math.round(pioggia / n * 100), mx = Math.round(tx / n), mn = Math.round(tn / n);
    let c = p > 35 ? 'Piove spesso in questo periodo: prevediamo da subito una sala al coperto o una tensostruttura elegante.' : p > 15 ? 'Qualche rischio di pioggia: teniamo pronto un piano B leggero, come gazebo o una sala vicina.' : 'Di solito il tempo è dalla vostra parte: ottimo per una festa all\'aperto.';
    if (mx >= 30) c += ' Fa caldo: ombra, acqua fresca per gli ospiti e momenti all\'aperto dopo il tramonto.';
    if (mn <= 10) c += ' La sera è fresca: riscaldatori da esterno e coperte per gli ospiti.';
    out.innerHTML = `<div class="meteo-esito"><div><b>${p}%</b>dei giorni con pioggia</div><div><b>${mx}°</b>massima media</div><div><b>${mn}°</b>minima media</div></div><div class="consiglio-meteo">${c}</div><p class="esp-nota">Nella settimana del ${gg} ${new Date(2000, mm - 1, 1).toLocaleDateString('it-IT', {month: 'long'})}, anni ${anno - 9}–${anno}, ${$('meZona').selectedOptions[0].text}.</p>`;
    traccia('meteo', $('meZona').selectedOptions[0].text);
  } catch { out.innerHTML = '<p class="esp-nota">Non riesco a leggere i dati del meteo in questo momento. Riprovate tra poco.</p>'; }
}
$('meVai').onclick = meteo;

/* ============ 11 e 14 · Confronto pacchetti e WhatsApp ============ */
{
  const P = [['essenziale', 'Essenziale'], ['allestimento', 'Sala e palloncini'], ['digitale', 'Festa digitale'], ['signature', 'Signature'], ['diciotto', 'Diciottesimo Experience'], ['business', 'Business'], ['sigillo', "Sigillo d'oro"], ['totale', 'Suprema Totale']];
  const R = [['Per chi', 'Aperitivi e feste piccole', 'Chi ha già la location', 'Da aggiungere a ogni festa', 'Compleanni e feste private', 'Diciottesimi', 'Aziende', 'Matrimoni e gala', 'Senza limiti'],
    ['Event planner il giorno della festa', 1, 'Al montaggio', 'Tecnico in sala', 1, 1, 1, 1, 'Due'],
    ['Location, catering e bevande', 1, 0, 0, 1, 1, 1, 1, 1],
    ['<a href="#palloncini">Palloncini</a>', 'Arco o colonne', 'Una composizione', 0, 'Scenografia', 'Muro con il nome', 'Con il vostro marchio', 'Ingresso o tunnel', 'Tutte'],
    ['<a href="#sala3d">Sala in 3D con le luci</a>', 0, 1, 0, 1, 1, 1, 1, 1],
    ['<a href="#inviti">Invito con la busta animata</a>', 1, 0, 1, 1, 1, 'Invito aziendale', 1, 1],
    ['<a href="#digitale">Galleria degli ospiti e video ricordo</a>', 0, 0, 1, 'Galleria', 1, 1, 1, 1],
    ['<a href="#giochi">Parete foto, giochi e tavoli</a>', 0, 0, 1, 0, 1, 'Accoglienza con QR', 'Trova il tuo tavolo', 1],
    ['<a href="#digitale">Stazioni foto</a>', 0, 0, 0, 0, '360° e specchio selfie', 'Cabina con stampa', 'A scelta', 'Tutte'],
    ['<a href="#tecno-info">Diretta privata e segnaposto NFC</a>', 0, 0, 0, 0, 0, 'Diretta', 1, 1],
    ['Regia completa e tutti i fornitori', 0, 0, 0, 0, 0, 1, 1, 1]];
  const v = x => x === 1 ? '<td class="si">Incluso</td>' : x === 0 ? '<td>—</td>' : `<td>${x}</td>`;
  $('coTab').innerHTML = `<thead><tr><th></th>${P.map(p => `<th>${p[1]}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(v).join('')}</tr>`).join('')}
  <tr><th scope="row">Prezzo del nostro lavoro (indicativo, fornitori a parte)</th>${P.map(p => `<td><b>${euro(PACCHETTI[p[0]][0])} – ${euro(PACCHETTI[p[0]][1])}</b></td>`).join('')}</tr>
  <tr><th scope="row"></th>${P.map(p => `<td><button type="button" class="esp-btn" data-pac="${p[0]}" style="margin-bottom:6px">Calcola con questo</button><br><a class="esp-btn chiaro" target="_blank" rel="noopener" href="${waLink(NUM_G, 'Ciao, vorrei informazioni sul pacchetto ' + p[1])}">Chiedi su WhatsApp</a></td>`).join('')}</tr></tbody>`;
  $('coTab').onclick = e => { const b = e.target.closest('[data-pac]'); if (!b) return; const r = document.querySelector(`[name=cPac][value=${b.dataset.pac}]`); if (r) { r.checked = true; calcola(); } vaiA('calcola'); };
}

/* ============ 15 e 23 · Documenti da stampare ============ */
const LEGALE = 'Suprema Event è un marchio di Suprema Future X di Giuliano Caratelli · P. IVA 17548131006 · Via Mazzini 47, 00030 Montelanico (RM) · eventi@supremaofficial.com';
function apriDoc(titolo, corpo){
  $('docCorpo').innerHTML = `<div class="int"><img src="marchio/sigillo-su-avorio.svg" alt=""><div><h2>${titolo}</h2><div class="piccolo">${new Date().toLocaleDateString('it-IT', {day: 'numeric', month: 'long', year: 'numeric'})}</div></div></div>${corpo}<p class="piccolo" style="margin-top:28px">${LEGALE}</p>`;
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('docStampa').showModal(); $('docStampa').scrollTop = 0;
}
$('docChiudi').onclick = () => $('docStampa').close();
$('docStampaVai').onclick = () => { document.body.classList.add('stampa-doc'); print(); setTimeout(() => document.body.classList.remove('stampa-doc'), 500); traccia('pdf', ''); };
{ const b = $('calcAllega'); if (b) { b.insertAdjacentHTML('afterend', ' <button type="button" class="btn btn-linea" id="calcPdf">Scarica la stima in PDF</button>'); $('calcPdf').onclick = () => {
  const righe = [...$('cVoci').querySelectorAll('li')].map(li => `<tr><td>${li.children[0].textContent}</td><td class="n">${li.children[1].textContent}</td></tr>`).join('');
  apriDoc('Stima indicativa della festa', `<p><b>${esc($('cTipo').value)}</b> · ${$('cOspiti').value} ospiti · pacchetto ${esc(document.querySelector('[name=cPac]:checked').parentElement.textContent.trim())}</p><table>${righe}<tr><td><b>Totale indicativo</b></td><td class="n"><b>${$('cTot').textContent}</b></td></tr></table><p class="piccolo" style="margin-top:14px">${esc($('cPer').textContent)}. È una stima non vincolante, non un preventivo: IVA, location e date possono cambiare le cifre. Il preventivo vero arriva dopo il briefing.</p>`);
}; } }
{ const b = $('bWa'); if (b) { b.insertAdjacentHTML('afterend', '<button type="button" class="btn btn-linea" id="bPdf" style="margin-top:8px">Guarda l\'anteprima in PDF</button><p class="nota-calc" style="color:var(--grigio)">Pagamento online sicuro in arrivo: per ora lo confermiamo noi su WhatsApp.</p>'); $('bPdf').onclick = () => {
  apriDoc('Buono regalo · anteprima', `<div style="border:2px solid #C9A45C;border-radius:14px;padding:28px;text-align:center;background:#142A4E;color:#F6F1E7"><p style="font-family:var(--serif);font-size:30px;margin:0">${esc($('bvPer').textContent)}</p><p style="color:#E6CB8B;font-size:20px">${esc($('bvTipo').textContent)}</p><p>${esc($('bvMsg').textContent)}</p><p>${esc($('bvDa').textContent)}</p></div><p style="margin-top:14px;font-weight:500">Anteprima non valida: il buono diventa valido solo dopo la nostra conferma e il pagamento.</p>`);
}; } }

/* ============ 16 · Mappa delle zone ============ */
const ZONE = [['Villa con giardino', 'Castelli Romani', 200, ['giardino', 'vista']], ['Casale di campagna', 'Monti Lepini, vicino a Montelanico', 150, ['giardino', 'coperto']], ['Terrazza panoramica', 'Roma', 90, ['vista']], ['Sala ricevimenti', 'Valle del Sacco', 300, ['coperto']], ['Villa con piscina', 'Colli Albani', 120, ['giardino', 'piscina']], ['Stabilimento sul mare', 'Litorale di Anzio e Nettuno', 160, ['vista']], ['Dimora storica', 'Ciociaria', 220, ['coperto', 'giardino']], ['Loft per eventi', 'Roma', 120, ['coperto']]];
function zone(){
  const f = [...document.querySelectorAll('#f-mappa [data-f]:checked')].map(c => c.dataset.f), o = +$('maOsp').value; $('maOspV').textContent = o;
  const l = ZONE.filter(z => z[2] >= o && f.every(x => z[3].includes(x)));
  $('maZone').innerHTML = l.length ? l.map(z => `<div class="zona"><b>${z[0]}</b><span>${z[1]} · fino a ${z[2]} ospiti · ${z[3].map(x => ({giardino: 'giardino', piscina: 'piscina', coperto: 'al coperto', vista: 'con vista'})[x]).join(', ')}</span></div>`).join('') : '<p class="esp-nota">Nessuna tipologia con tutti questi filtri. Togliete un filtro o scriveteci: la cerchiamo noi.</p>';
}
document.querySelectorAll('#f-mappa [data-f]').forEach(c => c.onchange = zone); $('maOsp').oninput = zone; allApri('mappa', zone);
$('maMostra').onclick = () => { $('maMappa').hidden = false; $('maMappa').innerHTML = '<iframe title="Mappa delle zone" loading="lazy" src="https://maps.google.com/maps?q=Montelanico%20RM&z=9&output=embed"></iframe>'; $('maMostra').hidden = true; };
{ const w = q('#f-location .wrap'); if (w) w.insertAdjacentHTML('beforeend', '<p style="margin-top:18px"><a class="btn btn-linea" href="#mappa">Dove organizziamo: filtri e mappa</a> <a class="btn btn-linea" href="#tour">Guardatevi intorno</a></p>'); }

/* ============ 17 · Galleria a parole ============ */
{ const fl = $('filtri'); if (fl) {
  fl.insertAdjacentHTML('beforebegin', '<div class="cerca-foto"><input type="search" id="gCerca" placeholder="Cercate a parole: giardino, brindisi, tavola, laurea…" aria-label="Cerca tra le foto"></div><p class="esp-nota" id="gEsito" hidden></p>');
  const SIN = {giardino: 'Feste in giardino estate aperto prato', matrimoni: 'sposi nozze sì elegante oro', compleanni: 'bambini diciottesimo 18 torta festa', aperitivi: 'cocktail tramonto cena drink', battesimi: 'bambini bimbi delicato', aziende: 'lavoro team ufficio natale', gala: 'elegante oro sera lusso', lauree: 'università dottore', anniversari: 'romantico coppia'};
  const testo = f => (f[1] + ' ' + f[2] + ' ' + Object.entries(SIN).filter(([k]) => f[2].toLowerCase().includes(k.slice(0, 6))).map(x => x[1]).join(' ')).toLowerCase();
  $('gCerca').oninput = () => {
    const p = $('gCerca').value.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    if (!p.length) { $('gEsito').hidden = true; mostraFoto('Tutti'); return; }
    const l = FOTO.filter(f => p.some(w => testo(f).includes(w)));
    $('muro').innerHTML = l.map(([id, c, t]) => `<figure><img src="foto/${id}.jpg" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}<span>${esc(t)}</span></figcaption></figure>`).join('');
    $('gEsito').hidden = false; $('gEsito').textContent = l.length ? `${l.length} foto trovate` : 'Nessuna foto per queste parole. Provate: giardino, brindisi, tavola, oro.';
    $('filtri').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  };
} }

/* ============ 18 e 21 · Inviti e salva la data ============ */
const STILI_I = {'Blu e oro': ['#142A4E', '#F6F1E7', '#E6CB8B', 'sigillo-su-blu'], 'Avorio e salvia': ['#F6F1E7', '#142A4E', '#6B7A4B', 'sigillo-su-avorio'], 'Smeraldo e oro': ['#0F5A47', '#F6F1E7', '#E6CB8B', 'sigillo-su-blu']};
const datiInvito = () => ({m: chipScelto('iModo') === 'Salva la data' ? 's' : 'i', c: $('iChi').value.trim(), t: $('iTipo').value, d: $('iData').value, o: $('iOra').value, l: $('iDove').value.trim(), x: $('iMsg').value.trim(), s: chipScelto('iStile'), w: $('iTel').value.replace(/\D/g, ''), g: $('iGal').checked ? 1 : 0});
function invito(){
  const x = datiInvito(), [bg, fg, ac, logo] = STILI_I[x.s];
  const dt = x.d ? new Date(x.d + 'T12:00').toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : 'Data da scegliere';
  $('iPrev').style.cssText = `background:${bg};color:${fg}`;
  $('iPrev').innerHTML = `<img src="marchio/${logo}.svg" alt=""><p style="color:${ac};margin:0">${x.m === 's' ? 'Salva la data' : 'Siete invitati'}</p><h3>${esc(x.c || 'Il vostro nome')}</h3><p style="margin:0">${esc(x.x || x.t)}</p><div class="data" style="color:${ac}">${esc(dt)}${x.m === 'i' && x.o ? ' · ore ' + esc(x.o) : ''}</div>${x.m === 'i' ? `<p style="margin:0">${esc(x.l || 'Il luogo')}</p>` : '<p style="margin:0">Invito ufficiale in arrivo</p>'}`;
  $('iPrev').style.animation = 'none'; void $('iPrev').offsetWidth; $('iPrev').style.animation = '';
}
['iChi', 'iTipo', 'iData', 'iOra', 'iDove', 'iMsg'].forEach(id => $(id).addEventListener('input', invito));
legaChips('iModo', invito); legaChips('iStile', invito); allApri('inviti', invito);
$('iCrea').onclick = () => {
  const x = datiInvito(); if (!x.c || !x.d) { (x.c ? $('iData') : $('iChi')).focus(); $('iLink').hidden = false; $('iLink').innerHTML = '<p class="esp-nota">Scrivete almeno chi festeggia e la data.</p>'; return; }
  const cod = btoa(unescape(encodeURIComponent(JSON.stringify(x)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const u = new URL('invito.html#' + cod, location.href).href;
  const msg = `${x.m === 's' ? 'Salva la data' : 'Sei invitato'}: ${x.c}, ${x.t.toLowerCase()}. Apri l'invito: ${u}`;
  $('iLink').hidden = false;
  $('iLink').innerHTML = `<div class="esp-azioni"><a class="esp-btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Manda su WhatsApp</a><button type="button" class="esp-btn chiaro" id="iCopia">Copia il link</button><a class="esp-btn chiaro" href="${u}" target="_blank" rel="noopener">Apri l'invito</a></div>`;
  $('iCopia').onclick = async () => { try { await navigator.clipboard.writeText(u); $('iCopia').textContent = 'Link copiato'; } catch { prompt('Copiate il link:', u); } };
  traccia('invito', x.m);
};

$('dgAllega').onclick = () => allega('Pacchetto digitale e stazioni foto', 'Ci interessano il pacchetto digitale (foto e video degli ospiti con QR) e le stazioni foto a noleggio.');
$('dgProva').href = 'galleria.html#' + btoa(unescape(encodeURIComponent(JSON.stringify({c: 'Giulia e Andrea', t: 'Matrimonio', d: ''})))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* ============ 19 e 20 · Il giorno della festa in diretta ============ */
const OSPITI_ES = ['Famiglia Bianchi · 4', 'Luca e Sara · 2', 'Zia Paola · 1', 'Famiglia Conti · 3', 'Marco · 1', 'Elena e Davide · 2', 'Nonni · 2', 'Famiglia Ferri · 5'];
let dvDentro = 0, dvFoto = 0;
function diretta(){
  $('dvLista').innerHTML = OSPITI_ES.map((o, i) => `<li class="${i < dvDentro ? 'dentro' : ''}">${o.split(' · ')[0]}<span>${i < dvDentro ? 'entrato' : o.split(' · ')[1] + ' persone'}</span></li>`).join('');
  const tot = OSPITI_ES.reduce((s, o) => s + +o.split(' · ')[1], 0), den = OSPITI_ES.slice(0, dvDentro).reduce((s, o) => s + +o.split(' · ')[1], 0);
  $('dvCont').textContent = `Arrivati ${den} di ${tot}`;
}
$('dvEntra').onclick = () => { dvDentro = dvDentro >= OSPITI_ES.length ? 0 : dvDentro + 1; diretta(); };
$('dvScatta').onclick = () => { const f = FOTO[(dvFoto * 7 + 3) % FOTO.length]; dvFoto++; $('dvFoto').insertAdjacentHTML('afterbegin', `<img src="${src(f)}" alt="Foto di un ospite (esempio)">`); const l = $('dvFoto').children; if (l.length > 6) l[l.length - 1].remove(); };
allApri('diretta', diretta);

/* ============ 22 · Carta punti digitale ============ */
{ const pc = q('.punti-calc'); if (pc) {
  pc.insertAdjacentHTML('afterend', `<div class="carta-digitale" aria-label="Carta punti digitale di esempio"><div class="alto"><img src="marchio/sigillo-su-blu.svg" alt=""><span style="font-family:var(--serif);font-size:19px">Carta punti</span></div><div class="pt"><span id="cdPt">300</span> <small>punti</small></div><div style="display:flex;justify-content:space-between;align-items:end"><span style="font-size:14px;opacity:.85">La vostra carta · ${new Date().getFullYear()}</span>${qrEsempio('carta', 54)}</div></div><p class="nota-prova">Presto anche nel portafoglio del telefono (Apple Wallet e Google Wallet). Intanto i punti si vedono nella vostra area clienti.</p>`);
  const agg = () => $('cdPt').textContent = $('pPunti').textContent; $('pSpesa').addEventListener('input', () => setTimeout(agg)); agg();
} }

/* ============ 10 e 12 · Caffè e richiamata ============ */
{ const s = $('formMeet')?.elements.ora; if (s) { s.innerHTML = ['10:00', '11:30', '15:00', '16:30', '18:00'].map(o => `<option>${o}</option>`).join(''); s.closest('label').firstChild.textContent = 'Orario '; }
  const info = q('#formMeet .info'); if (info) info.textContent = 'Scegliete giorno e orario. Vi mandiamo il link di Google Meet per email e un promemoria il giorno prima.';
  const g = $('formMeet')?.elements.giorno; if (g) { const d = new Date(); d.setDate(d.getDate() + 1); g.min = d.toISOString().slice(0, 10); g.addEventListener('change', () => { if (new Date(g.value + 'T12:00').getDay() === 0) { g.setCustomValidity('La domenica riposiamo: scegliete un altro giorno.'); g.reportValidity(); } else g.setCustomValidity(''); }); }
  const h = new Date().getHours(), qd = $('rQuando'), fs = $('rFascia');
  if (qd && fs) { const agg = () => { [...fs.options].forEach(o => o.disabled = qd.value === 'Oggi' && +o.value.split('–')[1] <= h + 1); if (fs.selectedOptions[0]?.disabled) fs.value = [...fs.options].find(o => !o.disabled)?.value || fs.value; }; if (h >= 17) [...qd.options].find(o => o.value === 'Oggi')?.remove(); qd.addEventListener('change', agg); agg(); }
}

/* ============ 26 · App installabile ============ */
let promptInstalla = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalla = e; });
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-installa]')) return; e.preventDefault(); traccia('installa', '');
  if (promptInstalla) { promptInstalla.prompt(); promptInstalla = null; return; }
  alert(/iphone|ipad/i.test(navigator.userAgent) ? 'Su iPhone: toccate il tasto Condividi in basso e poi «Aggiungi alla schermata Home».' : 'Aprite il menu del browser e scegliete «Installa app» o «Aggiungi alla schermata Home».');
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ============ Tecnologie avanzate: fogli nuovi ============ */
function nuoviFogli(html){
  const t = document.createElement('div'); t.innerHTML = html;
  [...t.children].forEach(d => {
    document.body.appendChild(d);
    if (!d.matches('dialog.foglio')) return;
    d.querySelector('.foglio-x').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    new MutationObserver(() => { const k = d.id.slice(2); if (d.open) ALL_APERTURA[k]?.(); else ALL_CHIUSURA[k]?.(); }).observe(d, {attributes: true, attributeFilter: ['open']});
  });
}

nuoviFogli([
foglio('sala3d', 'La sala in 3D', `<h2>La vostra sala in 3D</h2><p class="sotto">Girate la sala con il dito e cambiate le luci: giorno, tramonto, candele, luci calde o faretti. Trascinate la barra per vedere la sala prima e dopo l'allestimento.</p>
  <div class="tre-d" id="d3Box"><canvas id="d3Dopo" aria-label="La sala allestita in 3D" role="img"></canvas><canvas id="d3Prima" aria-hidden="true"></canvas><div class="d3-taglio" id="d3Taglio"></div></div>
  <label class="d3-range"><span>Prima e dopo: trascinate per vedere la sala vuota</span><input type="range" id="d3Wipe" min="0" max="100" value="0"></label>
  <div class="esp-pannello" style="margin-top:12px"><label>Luci${chips('d3Luce', ['Giorno', 'Tramonto', 'Candele', 'Luci calde', 'Faretti'], 'Giorno')}</label>
  <div class="esp-azioni" style="margin:0"><a class="esp-btn chiaro" href="#sala">Cambia ospiti e tavoli</a><a class="esp-btn chiaro" href="#palloncini">Cambia i colori dei palloncini</a><button type="button" class="esp-btn" id="d3Allega">Allega alla richiesta</button></div></div>
  <p class="esp-nota">Vista di esempio costruita dalle vostre scelte nella sala virtuale: le misure vere le prendiamo al sopralluogo.</p>`),

foglio('tableau', 'Trova il tuo tavolo', `<h2>Trova il tuo tavolo</h2><p class="sotto">All'ingresso l'ospite scrive il suo nome, oppure inquadra il QR dell'invito, e vede il suo tavolo illuminato sulla pianta della sala. Niente cartelloni da cercare.</p>
  <div class="due-demo"><div class="esp-pannello">
    <label>Gli ospiti, uno per riga<textarea id="tbNomi" rows="5"></textarea></label>
    <p class="esp-nota" style="margin:0">Si sistemano da soli. Per scegliere il tavolo scrivete «Nome; 3».</p>
  </div><div class="esp-pannello"><label>Scrivete il vostro nome<input id="tbCerca" placeholder="Es. Zia Paola" autocomplete="off"></label><div id="tbEsito" class="tb-esito" aria-live="polite"></div></div></div>
  <div class="esp-tela" id="tbTela" style="margin-top:14px"></div>
  <p class="esp-nota">La pianta è quella della vostra <a href="#sala">sala virtuale</a>. Il giorno della festa la usa lo staff all'ingresso e la trovano gli ospiti nell'invito.</p>`),

foglio('giochi', 'Giochi e votazioni', `<h2>Giochi e votazioni dal telefono</h2><p class="sotto">Gli ospiti votano e giocano dal proprio telefono, e la classifica compare in diretta sullo schermo della sala. Provate voi.</p>
  <div class="due-demo"><div class="esp-pannello">
    <label>Il premio della serata<input id="gvTitolo" value="Miglior ballerino della festa"></label>
    <label>I candidati, uno per riga<textarea id="gvNomi" rows="4">Zio Franco
Marco
Elena
Nonna Rita</textarea></label>
    <div id="gvVoti" class="gv-voti"></div>
    <div class="esp-azioni" style="margin:0"><button type="button" class="esp-btn" id="gvSala">Fai votare la sala</button><button type="button" class="esp-btn chiaro" id="gvAzzera">Ricomincia</button></div>
  </div>
  <div class="esp-pannello"><b style="font-family:var(--serif);font-weight:400;font-size:22px;color:var(--blu)">Quanto conoscete i festeggiati?</b><div id="gqBox"></div></div></div>
  <p class="esp-nota">Dimostrazione con nomi di esempio. I voti di tutti gli ospiti in diretta arrivano con il collegamento online.</p>`),

foglio('tecno-info', 'Segnaposto NFC e diretta privata', `<h2>Segnaposto con chip NFC e diretta privata</h2>
  <div class="stazioni"><div><b>Segnaposto con chip NFC</b><span>Dentro il segnaposto c'è un chip: l'ospite avvicina il telefono e si apre l'invito, la galleria delle foto o un messaggio dei festeggiati. Funziona con quasi tutti i telefoni, senza app.</span></div>
  <div><b>Diretta privata</b><span>Per i nonni lontani o gli amici all'estero: cerimonia e momenti principali in diretta su un link riservato, che non compare su internet.</span></div></div>
  <div class="esp-azioni"><button type="button" class="esp-btn" id="tiAllega">Aggiungi alla richiesta di preventivo</button></div>`)
].join(''));

/* ---- 1 e 2 · Sala in 3D con luci, prima e dopo ---- */
const D3 = {yaw: -.55, pitch: .82, raf: 0, t0: 0};
const LUCI = {Giorno: {amb: 1, tinta: null, k: 0, fondo: ['#efe8da', '#f7f2e8']}, Tramonto: {amb: .82, tinta: [230, 185, 122], k: .28, fondo: ['#e5c48f', '#f3dcb2']}, Candele: {amb: .3, tinta: [201, 164, 92], k: .12, fondo: ['#0b1220', '#141d33']}, 'Luci calde': {amb: .48, tinta: [230, 203, 139], k: .22, fondo: ['#1a2132', '#2a2c33']}, Faretti: {amb: .26, tinta: [20, 42, 78], k: .25, fondo: ['#070c18', '#101a30']}};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function tono(h, L, extra = 1){ const c = rgb(h), a = L.amb * extra; return 'rgb(' + c.map((v, i) => Math.min(255, Math.round((L.tinta ? v * (1 - L.k) + L.tinta[i] * L.k : v) * a))).join(',') + ')'; }
function scena3d(){
  const o = +$('sOsp').value, forma = chipScelto('sForma'), tov = presi('sTov')[0] || '#F6F1E7', centro = chipScelto('sCentro'), pista = $('sPista').checked, onore = $('sOnore').checked;
  const col = presi('pCol').length ? presi('pCol') : ['#C9A45C', '#F6F1E7', '#142A4E'];
  const posti = onore ? Math.max(0, o - 8) : o, tondi = [], imp = [];
  let nt = 0, ni = 0;
  if (forma === 'Tondi') nt = Math.ceil(posti / 8); else if (forma === 'Imperiali') ni = Math.ceil(posti / 12); else { ni = Math.min(4, Math.ceil(posti / 24)); nt = Math.ceil(Math.max(0, posti - ni * 12) / 8); }
  const W = Math.max(14, Math.min(32, 8 + Math.sqrt(o) * 1.6));
  let z = 1.1; const og = [];
  og.push({t: 'arco', x: W / 2, z: .35});
  if (onore) { og.push({t: 'imp', x: W / 2, z: 2.3, w: 4, onore: 1}); z = 3.6; } else z = 2.2;
  if (pista) { const pw = Math.min(9, 3.5 + o / 35), pd = Math.min(6.5, 3 + o / 60); og.push({t: 'pista', x: W / 2, z: z + pd / 2, w: pw, d: pd}); z += pd + 1.4; }
  const cI = Math.max(1, Math.floor((W - 1.5) / 4.8));
  for (let i = 0; i < ni; i++) og.push({t: 'imp', x: 1.6 + 2.4 + (i % cI) * 4.8, z: z + Math.floor(i / cI) * 2.8 + .9, w: 3.6});
  if (ni) z += Math.ceil(ni / cI) * 2.8;
  const cT = Math.max(1, Math.floor((W - 1.2) / 2.8));
  for (let i = 0; i < nt; i++) og.push({t: 'tondo', x: 1.2 + 1.4 + (i % cT) * 2.8, z: z + Math.floor(i / cT) * 2.8 + 1.3});
  if (nt) z += Math.ceil(nt / cT) * 2.8;
  const D = Math.max(W * .62, z + 1.2);
  return {W, D, og, tov, centro, col};
}
function disegna3d(cv, S, L, vuota, t){
  const dpr = Math.min(2, devicePixelRatio || 1), cw = cv.clientWidth, chh = cv.clientHeight; if (!cw) return;
  if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const {W, D} = S, cx = W / 2, cz = D / 2, dist = Math.max(W, D) * 1.35, f = Math.min(cw, chh * 1.5) * dist / (Math.max(W, D) * 1.5);
  const cy0 = chh * .54, cyw = Math.cos(D3.yaw), syw = Math.sin(D3.yaw), cp = Math.cos(D3.pitch), sp = Math.sin(D3.pitch);
  const P = (x, y, z) => { const dx = x - cx, dz = z - cz, X = dx * cyw - dz * syw, Z = dx * syw + dz * cyw, Y = y * cp - Z * sp, Z2 = y * sp + Z * cp, d = dist - Z2; return [cw / 2 + f * X / d, cy0 - f * (Y - 1.2 * cp) / d, d]; };
  const bg = g.createLinearGradient(0, 0, 0, chh); bg.addColorStop(0, L.fondo[0]); bg.addColorStop(1, L.fondo[1]); g.fillStyle = bg; g.fillRect(0, 0, cw, chh);
  const poli = (pts, fill, stroke) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = .6; g.stroke(); } };
  const prof = pts => pts.reduce((s, p) => s + p[2], 0) / pts.length;
  // pareti dietro
  const H = 3.4, muri = [[[0, 0], [W, 0]], [[W, 0], [W, D]], [[W, D], [0, D]], [[0, D], [0, 0]]].map(([a, b]) => { const pts = [P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], H, b[1]), P(a[0], H, a[1])]; return {pts, d: prof(pts)}; });
  const dC = P(cx, 0, cz)[2];
  muri.filter(m => m.d > dC).forEach(m => poli(m.pts, tono('#F2EBDD', L, .92), tono('#d8cdb6', L)));
  poli([P(0, 0, 0), P(W, 0, 0), P(W, 0, D), P(0, 0, D)], tono('#E7DCC6', L), null);
  if (L === LUCI['Luci calde'] || L === LUCI.Candele) muri.filter(m => m.d > dC).forEach(m => { const [a, , , d4] = m.pts, b = m.pts[1], c = m.pts[2]; for (let i = 0; i <= 24; i++) { const k = i / 24, x = d4[0] + (c[0] - d4[0]) * k, y = d4[1] + (c[1] - d4[1]) * k + Math.sin(k * Math.PI * 6) * 4 + 6; luce(x, y, 9, [255, 214, 140], .55); } });
  function luce(x, y, r, c, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
  if (vuota) return;
  const items = [];
  const sfera = (x, y, z, r, c) => { const p = P(x, y, z); items.push({d: p[2], f: () => { const rr = f * r / p[2], gr = g.createRadialGradient(p[0] - rr * .35, p[1] - rr * .4, rr * .1, p[0], p[1], rr); gr.addColorStop(0, tono(schiarisci(c, .6), L, 1.15)); gr.addColorStop(1, tono(c, L)); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], rr, 0, 7); g.fill(); }}); };
  const scatola = (x, z, w, dd, h, top, lato, y0 = 0) => { const c = [[x - w / 2, z - dd / 2], [x + w / 2, z - dd / 2], [x + w / 2, z + dd / 2], [x - w / 2, z + dd / 2]]; const pb = c.map(([a, b]) => P(a, y0, b)), pt = c.map(([a, b]) => P(a, y0 + h, b)); items.push({d: prof(pt) + .001, f: () => { const lati = [0, 1, 2, 3].map(i => ({pts: [pb[i], pb[(i + 1) % 4], pt[(i + 1) % 4], pt[i]]})).sort((a, b) => prof(b.pts) - prof(a.pts)); lati.forEach(l => poli(l.pts, lato)); poli(pt, top, 'rgba(0,0,0,.08)'); }}); };
  const cilindro = (x, z, r, h, top, lato) => { const n = 18, pb = [], pt = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pb.push(P(x + Math.cos(a) * r, 0, z + Math.sin(a) * r)); pt.push(P(x + Math.cos(a) * r, h, z + Math.sin(a) * r)); } items.push({d: P(x, h, z)[2], f: () => { const lati = []; for (let i = 0; i < n; i++) lati.push([pb[i], pb[(i + 1) % n], pt[(i + 1) % n], pt[i]]); lati.sort((a, b) => prof(b) - prof(a)).forEach(l => poli(l, lato)); poli(pt, top, 'rgba(0,0,0,.08)'); }}); };
  const sedia = (x, z) => scatola(x, z, .42, .42, .46, tono('#142A4E', L, 1.3), tono('#0F2140', L, 1.2));
  const centro = (x, z, y) => {
    if (S.centro === 'Fiori') { [[0, 0, '#8A9A82'], [.12, .05, '#F6F1E7'], [-.1, .08, '#E8D9B5'], [.05, -.1, '#F6F1E7']].forEach(([a, b, c]) => sfera(x + a, y + .12, z + b, .11, c)); }
    else if (S.centro === 'Candele') { [[-.18, 0], [0, .12], [.18, 0]].forEach(([a, b]) => { const p = P(x + a, y + .18, z + b); items.push({d: p[2] - .01, f: () => { g.fillStyle = tono('#F6F1E7', L, 1.4); g.fillRect(p[0] - 1.5, p[1], 3, f * .16 / p[2]); if (L.amb < .6) luce(p[0], p[1], f * .9 / p[2], '255,200,120', .55); else { g.fillStyle = '#E6CB8B'; g.beginPath(); g.arc(p[0], p[1], 2, 0, 7); g.fill(); } }}); }); }
    else if (S.centro === 'Palloncini') { [[0, .75], [-.15, .62], [.15, .6]].forEach(([a, h], i) => sfera(x + a, y + h, z, .17, S.col[i % S.col.length])); }
  };
  S.og.forEach(o => {
    if (o.t === 'pista') { const pts = [P(o.x - o.w / 2, .01, o.z - o.d / 2), P(o.x + o.w / 2, .01, o.z - o.d / 2), P(o.x + o.w / 2, .01, o.z + o.d / 2), P(o.x - o.w / 2, .01, o.z + o.d / 2)]; items.push({d: 1e6 - 1, f: () => { poli(pts, tono('#D9C4A1', L, 1.05), tono('#C9A45C', L)); if (L === LUCI.Faretti) ['61,111,214', '157,183,204', '31,158,122', '230,203,139'].forEach((c, i) => { const a = t / 900 + i * 1.6, p = P(o.x + Math.cos(a) * o.w * .3, .02, o.z + Math.sin(a * 1.3) * o.d * .3); luce(p[0], p[1], f * 1.6 / p[2], c, .75); }); if (L === LUCI['Luci calde']) { const p = P(o.x, .02, o.z); luce(p[0], p[1], f * 2.6 / p[2], '255,210,140', .35); } }}); }
    if (o.t === 'tondo') { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; sedia(o.x + Math.cos(a) * 1.1, o.z + Math.sin(a) * 1.1); } cilindro(o.x, o.z, .78, .76, tono(S.tov, L, 1.05), tono(S.tov, L, .82)); centro(o.x, o.z, .76); }
    if (o.t === 'imp') { const n = Math.round(o.w / .75); for (let k = 0; k < n; k++) { const x = o.x - o.w / 2 + .4 + k * (o.w - .8) / Math.max(1, n - 1); sedia(x, o.z - .78); if (!o.onore) sedia(x, o.z + .78); } scatola(o.x, o.z, o.w, .95, .76, tono(S.tov, L, 1.05), tono(S.tov, L, .82)); centro(o.x - o.w / 4, o.z, .76); centro(o.x + o.w / 4, o.z, .76); }
    if (o.t === 'arco') { const R = 2.3, n = 26, r = seme('arco3d'); for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; for (let j = 0; j < 3; j++) sfera(o.x + Math.cos(a) * R + (r() - .5) * .35, Math.sin(a) * R + (r() - .5) * .35 + .2, o.z + (r() - .5) * .3, .2 + r() * .08, S.col[(i + j) % S.col.length]); } }
  });
  items.sort((a, b) => b.d - a.d).forEach(i => i.f());
  if (L === LUCI.Candele || L === LUCI['Luci calde']) S.og.filter(o => o.t === 'tondo' || o.t === 'imp').forEach(o => { const p = P(o.x, .8, o.z); luce(p[0], p[1], f * 1.5 / p[2], '255,196,110', L === LUCI.Candele ? .35 : .2); });
  if (L === LUCI.Tramonto) { const gr = g.createLinearGradient(0, 0, cw, chh); gr.addColorStop(0, 'rgba(240,200,130,.28)'); gr.addColorStop(1, 'rgba(240,200,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, cw, chh); }
}
function render3d(t = 0){
  const S = scena3d(), L = LUCI[chipScelto('d3Luce')] || LUCI.Giorno;
  disegna3d($('d3Dopo'), S, L, false, t); if (!t) disegna3d($('d3Prima'), S, L, true, 0);
}
function anima3d(t){ if (!$('f-sala3d').open || chipScelto('d3Luce') !== 'Faretti' || fermo) { D3.raf = 0; return; } render3d(t); D3.raf = requestAnimationFrame(anima3d); }
function aggiorna3d(){ render3d(); if (!D3.raf && chipScelto('d3Luce') === 'Faretti' && !fermo) D3.raf = requestAnimationFrame(anima3d); }
const taglio = () => { const v = +$('d3Wipe').value; $('d3Prima').style.clipPath = `inset(0 ${100 - v}% 0 0)`; $('d3Taglio').style.left = v + '%'; $('d3Taglio').hidden = v === 0; };
$('d3Wipe').oninput = taglio;
legaChips('d3Luce', aggiorna3d);
{ let p = null; const b = $('d3Box');
  b.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (!p) return; D3.yaw += (e.clientX - p[0]) * .008; D3.pitch = Math.max(.32, Math.min(1.3, D3.pitch + (e.clientY - p[1]) * .005)); p = [e.clientX, e.clientY]; render3d(); });
  b.addEventListener('pointerup', () => p = null); b.addEventListener('pointercancel', () => p = null); }
addEventListener('resize', () => { if ($('f-sala3d').open) render3d(); });
allApri('sala3d', () => requestAnimationFrame(() => { taglio(); aggiorna3d(); }));
$('d3Allega').onclick = () => allega('Dalla sala in 3D', `${$('sOsp').value} ospiti, tavoli ${chipScelto('sForma').toLowerCase()}, luci: ${chipScelto('d3Luce').toLowerCase()}`);

/* ---- 3 · Palloncini dal vivo con la fotocamera ---- */
let flusso = null;
const fermaCamera = () => { flusso?.getTracks().forEach(t => t.stop()); flusso = null; const v = $('pVideo'); if (v) { v.srcObject = null; v.hidden = true; } };
{ const l = $('pFoto').closest('label');
  l.insertAdjacentHTML('afterend', ' <button type="button" class="esp-btn chiaro" id="pLive" style="margin-top:8px">Usa la fotocamera dal vivo</button>');
  $('pSalaImg').insertAdjacentHTML('afterend', '<video id="pVideo" playsinline muted autoplay hidden></video>');
  $('pLive').onclick = async () => {
    if (flusso) { fermaCamera(); $('pLive').textContent = 'Usa la fotocamera dal vivo'; return; }
    try {
      flusso = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
      const v = $('pVideo'); v.srcObject = flusso; v.hidden = false; $('pSalaImg').hidden = true; $('pSala').hidden = false; $('pScalaL').hidden = false;
      $('pLive').textContent = 'Spegni la fotocamera'; disegnaPalloncini(); traccia('palloncini_live', '');
    } catch { alert('Non riesco ad aprire la fotocamera. Controllate di aver dato il permesso al browser, oppure scattate una foto.'); }
  };
  $('pFoto').addEventListener('change', () => { fermaCamera(); $('pSalaImg').hidden = false; $('pLive').textContent = 'Usa la fotocamera dal vivo'; });
  const n = q('#f-palloncini .esp-nota'); if (n) n.textContent = 'Scattate una foto della sala o usate la fotocamera dal vivo, poi spostate l\'allestimento con il dito. Le immagini restano sul vostro telefono: non le riceviamo, non le registriamo e non le salviamo.';
}
ALL_CHIUSURA.palloncini = () => { if (flusso) { fermaCamera(); $('pLive').textContent = 'Usa la fotocamera dal vivo'; $('pSala').hidden = true; } };

/* ---- 9 · Trova il tuo tavolo ---- */
$('tbNomi').value = ['Famiglia Bianchi', 'Luca e Sara', 'Zia Paola', 'Famiglia Conti', 'Marco', 'Elena e Davide', 'Nonna Rita', 'Zio Franco', 'Famiglia Ferri', 'Giorgia', 'Alessandro', 'Chiara e Paolo'].join('\n');
let tbMappa = [];
function tableau(){
  disegnaSala(); $('tbTela').innerHTML = $('sTela').innerHTML;
  let n = 0; tbMappa = $('tbNomi').value.split('\n').map(r => r.trim()).filter(Boolean).map(r => { const [nome, t] = r.split(';').map(x => x.trim()); const tav = +t || Math.floor(n++ / 3) + 1; return [nome, tav]; });
  cercaTavolo();
}
function cercaTavolo(){
  const qv = $('tbCerca').value.trim().toLowerCase();
  $('tbTela').querySelectorAll('.tav').forEach(g => g.classList.remove('trovato'));
  if (qv.length < 2) { $('tbEsito').textContent = ''; return; }
  const m = tbMappa.find(([n]) => n.toLowerCase().includes(qv));
  if (!m) { $('tbEsito').textContent = 'Nessun ospite con questo nome. Controllate come è scritto, oppure chiedete allo staff.'; return; }
  const g = $('tbTela').querySelector(`.tav[data-t="${m[1]}"]`);
  $('tbEsito').innerHTML = `<b>${esc(m[0])}</b>: tavolo ${m[1]}${g ? '' : ' (non è nella pianta: aggiungete ospiti nella sala virtuale)'}`;
  if (g) { g.classList.add('trovato'); g.scrollIntoView({block: 'nearest', behavior: fermo ? 'auto' : 'smooth'}); }
}
$('tbNomi').oninput = tableau; $('tbCerca').oninput = cercaTavolo; allApri('tableau', tableau);

/* ---- 12 · Giochi e votazioni ---- */
let voti = {};
function votazione(){
  const nomi = $('gvNomi').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8), tot = Math.max(1, nomi.reduce((s, n) => s + (voti[n] || 0), 0)), max = Math.max(0, ...nomi.map(n => voti[n] || 0));
  $('gvVoti').innerHTML = `<b class="gv-tit">${esc($('gvTitolo').value)}</b>` + nomi.map(n => `<button type="button" class="gv-riga ${voti[n] && voti[n] === max ? 'primo' : ''}" data-n="${esc(n)}"><span>${esc(n)}</span><i style="width:${(voti[n] || 0) / tot * 100}%"></i><em>${voti[n] || 0}</em></button>`).join('');
}
$('gvVoti').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; voti[b.dataset.n] = (voti[b.dataset.n] || 0) + 1; votazione(); };
$('gvSala').onclick = () => { const nomi = $('gvNomi').value.split('\n').map(s => s.trim()).filter(Boolean); let k = 0; const iv = setInterval(() => { const n = nomi[Math.floor(Math.random() ** 1.6 * nomi.length)]; voti[n] = (voti[n] || 0) + 1; votazione(); if (++k > 40) clearInterval(iv); }, 70); };
$('gvAzzera').onclick = () => { voti = {}; votazione(); };
$('gvNomi').oninput = votazione; $('gvTitolo').oninput = votazione;
const QUIZ = [['Dove si sono conosciuti?', ['In palestra', 'All\'università', 'A una festa'], 1], ['Qual è il loro piatto preferito?', ['Carbonara', 'Sushi', 'Pizza'], 2], ['Dove andranno in viaggio?', ['Giappone', 'Islanda', 'Messico'], 0]];
let qi = 0, qp = 0;
function quiz(){
  if (qi >= QUIZ.length) { $('gqBox').innerHTML = `<p class="gq-fine">${qp} risposte giuste su ${QUIZ.length}</p><p class="esp-nota" style="margin:0">In sala vedreste la classifica di tutti gli ospiti.</p><button type="button" class="esp-btn chiaro" id="gqAncora">Rigioca</button>`; $('gqAncora').onclick = () => { qi = qp = 0; quiz(); }; return; }
  const [d, r] = QUIZ[qi];
  $('gqBox').innerHTML = `<p class="gq-d">${qi + 1}. ${d}</p><div class="gq-r">${r.map((x, i) => `<button type="button" class="esp-btn chiaro" data-i="${i}">${x}</button>`).join('')}</div>`;
}
$('gqBox').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const ok = +b.dataset.i === QUIZ[qi][2]; if (ok) qp++; b.classList.add(ok ? 'giusta' : 'sbagliata'); $('gqBox').querySelectorAll('[data-i]').forEach(x => x.disabled = true); setTimeout(() => { qi++; quiz(); }, 700); };
allApri('giochi', () => { votazione(); if (!$('gqBox').children.length) quiz(); });
$('tiAllega').onclick = () => allega('Tecnologie per la festa', 'Ci interessano i segnaposto con chip NFC e la diretta privata per chi è lontano.');

/* ---- 11 · Parete di foto in diretta ---- */
{ const az = $('dvScatta').closest('.esp-azioni'); az.insertAdjacentHTML('beforeend', '<button type="button" class="esp-btn oro" id="dvParete">Apri la parete a schermo intero</button>');
  document.body.insertAdjacentHTML('beforeend', '<div class="parete" id="parete" hidden role="dialog" aria-label="Parete di foto in diretta"><div class="pa-foto" id="paFoto"></div><div class="pa-testa"><img src="marchio/sigillo-su-blu.svg" alt=""><span>La festa in diretta</span><button type="button" id="paX" aria-label="Chiudi la parete">×</button></div><div class="pa-msg" id="paMsg"></div><p class="pa-nota">Dimostrazione con foto e nomi di esempio</p></div>');
  const MSG = ['Auguri di cuore!', 'Che festa meravigliosa', 'Il brindisi più bello', 'Vi vogliamo bene', 'Pista piena!', 'Che tavola stupenda'];
  let pi = 0, pt = null;
  window.__riapri = null;
  const sopra = () => { const d = document.querySelector('dialog.foglio[open]'); window.__riapri = d ? d.id.slice(2) : null; d?.close(); };
  const giro = () => { const f = FOTO[(pi * 5 + 2) % FOTO.length], n = OSPITI_ES[pi % OSPITI_ES.length].split(' · ')[0]; $('paFoto').insertAdjacentHTML('beforeend', `<img src="${src(f)}" alt="">`); const im = $('paFoto').children; if (im.length > 2) im[0].remove(); $('paMsg').innerHTML = `<b>${esc(n)}</b>${MSG[pi % MSG.length]}`; pi++; };
  $('dvParete').onclick = () => { sopra(); q('.pa-testa span').textContent = 'La festa in diretta'; $('parete').hidden = false; giro(); pt = setInterval(giro, 3800); $('parete').requestFullscreen?.().catch(() => {}); traccia('parete', ''); };
  const chiudi = () => { clearInterval(pt); $('parete').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (window.__riapri) { vaiA(window.__riapri); window.__riapri = null; } };
  $('paX').onclick = chiudi; document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('parete').hidden) $('paX').click(); });
}

/* ---- 14 · Video ricordo (esempio) ---- */
{ $('dgProva').insertAdjacentHTML('afterend', ' <button type="button" class="esp-btn chiaro" id="dgVideo">Guardate un video ricordo di esempio</button>');
  const TIT = ['L\'arrivo degli ospiti', 'La sala pronta', 'Il brindisi', 'Il taglio della torta', 'In pista', 'Gli abbracci', 'Fino a tardi'];
  let vt = null;
  $('dgVideo').onclick = () => {
    const d = document.querySelector('dialog.foglio[open]'); window.__riapri = d ? d.id.slice(2) : null; d?.close();
    const pa = $('parete'); pa.hidden = false; q('.pa-testa span').textContent = 'Il vostro video ricordo'; pa.classList.add('ricordo'); $('paFoto').innerHTML = ''; let i = 0;
    const passo = () => { if (i >= TIT.length) { $('paMsg').innerHTML = '<b>Grazie a tutti</b>Il vostro video ricordo, montato da noi'; clearInterval(vt); return; }
      const f = FOTO[(i * 3 + 1) % FOTO.length]; $('paFoto').insertAdjacentHTML('beforeend', `<img src="${src(f)}" alt="">`); const im = $('paFoto').children; if (im.length > 2) im[0].remove();
      $('paMsg').innerHTML = `<b>${TIT[i]}</b>`; i++; };
    passo(); vt = setInterval(passo, 2600); traccia('video_ricordo', '');
  };
  $('paX').addEventListener('click', () => { clearInterval(vt); $('parete').classList.remove('ricordo'); });
}


/* ============ Pacchetti: ora vivono nelle loro pagine (pacchetti/) ============ */
/* I vecchi link #pacchetti e #pk-nome portano alle pagine nuove */
{ const h = location.hash.slice(1);
  if (h === 'pacchetti') location.replace('pacchetti/index.html');
  else if (h.startsWith('pk-') && PACCHETTI[h.slice(3)]) location.replace('pacchetti/' + h.slice(3) + '.html'); }
/* Dalla pagina di un pacchetto: ?pac=nome sceglie il pacchetto nel calcolatore o lo allega al preventivo */
{ const k = new URLSearchParams(location.search).get('pac');
  if (k && PACCHETTI[k]) {
    const r = document.querySelector(`[name=cPac][value=${k}]`); if (r) r.checked = true;
    const qs = new URLSearchParams(location.search), osp = +qs.get('osp'), serv = qs.get('serv');
    if (osp >= 10 && osp <= 300) $('cOspiti').value = osp;
    if (serv) SERVIZI.forEach(([s]) => { const c = $('cS-' + s); if (c) c.checked = serv.split(',').includes(s); });
    calcola(); $('formCalc').dispatchEvent(new Event('input'));
    if (location.hash === '#racconta') setTimeout(() => allega(PACCHETTI[k][2], `Ci interessa il ${PACCHETTI[k][2].replace('Pacchetto', 'pacchetto')}.`), 0);
    traccia('pacchetto_da_pagina', k);
  } }

/* ============ Regia: la festa raccontata a parole (o a voce) si monta in 3D in apertura ============ */
const NOMI_PK = {essenziale: 'Essenziale', allestimento: 'Sala e palloncini', digitale: 'Festa digitale', signature: 'Signature', diciotto: 'Diciottesimo Experience', business: 'Business', sigillo: "Sigillo d'oro", totale: 'Suprema Totale'};
const PAROLE_COL = [[/\boro|dorat/, '#C9A45C'], [/champagne/, '#E8D9B5'], [/avorio|crema|panna/, '#F6F1E7'], [/bianc/, '#FFFFFF'], [/argent/, '#BFC3C9'], [/perla|grigi/, '#D8D6D0'], [/salvia|verde chiaro|\bverde\b/, '#8A9A82'], [/smeraldo|verde scuro/, '#0F5A47'], [/oliva/, '#6B7A4B'], [/\bblu\b|notte|navy/, '#142A4E'], [/azzurr|celest/, '#9DB7CC'], [/sabbia|beige|nude/, '#D9C4A1']];
function leggiFesta(testo){
  const t = ' ' + String(testo).toLowerCase() + ' ', r = {};
  const tipi = [[/18|diciott/, 'Diciottesimo', 'diciotto'], [/matrimon|sposi|nozze|promesse/, 'Matrimonio', 'sigillo'], [/gala/, 'Cena di gala', 'sigillo'], [/aziend|lancio|convention|team|congress|inaugura|clienti/, 'Evento aziendale', 'business'], [/battesim/, 'Battesimo', 'signature'], [/comunion|cresim/, 'Comunione o cresima', 'signature'], [/laurea/, 'Laurea', 'signature'], [/anniversar/, 'Anniversario', 'signature'], [/aperitiv|apericena/, 'Aperitivo', 'essenziale'], [/cena/, 'Cena privata', 'essenziale'], [/compleann|\banni\b|festa/, 'Compleanno', 'signature']];
  for (const [re, tipo, pac] of tipi) if (re.test(t)) { r.tipo = tipo; r.pac = pac; break; }
  const n = t.match(/(\d{2,3})\s*(persone|ospiti|invitati|pers|posti)/) || [...t.matchAll(/\b(\d{2,3})\b/g)].map(m => m).find(m => +m[1] >= 10 && +m[1] !== 18);
  if (n) r.ospiti = Math.max(10, Math.min(300, Math.round(+n[1] / 5) * 5));
  r.colori = PAROLE_COL.filter(([re]) => re.test(t)).map(([, c]) => c).slice(0, 3);
  r.luce = /disco|dj|farett/.test(t) ? 'Faretti' : /candel|romantic/.test(t) ? 'Candele' : /tramonto/.test(t) ? 'Tramonto' : /pranzo|giorno|mattin|giardino/.test(t) ? 'Giorno' : /sera|elegant|cald|notte|ball/.test(t) ? 'Luci calde' : r.tipo === 'Matrimonio' || r.tipo === 'Cena di gala' ? 'Candele' : 'Luci calde';
  r.forma = /imperial|lungh/.test(t) ? 'Imperiali' : /tond/.test(t) ? 'Tondi' : null;
  r.pista = /ball|pista|disco|dj|18|diciott|matrimon/.test(t);
  if (/palloncin|allestiment|solo la sala/.test(t) && !/matrimon|aziend/.test(t) && !r.pac) r.pac = 'allestimento';
  if (r.ospiti > 150 && (r.pac === 'sigillo' || r.pac === 'business')) r.pac = 'totale';
  if (r.pac === 'signature' && r.ospiti && r.ospiti <= 40 && /semplic|piccol|intim/.test(t)) r.pac = 'essenziale';
  r.capito = !!(r.tipo || r.ospiti || r.colori.length);
  return r;
}
function applicaFesta(r){
  if (r.ospiti) { $('sOsp').value = r.ospiti; }
  if (r.forma) $('sForma').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === r.forma));
  if (r.colori.length) $('pCol').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', r.colori.includes(b.dataset.c)));
  $('sPista').checked = r.pista;
  $('d3Luce').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === r.luce));
  if (r.tipo && ![...sel.options].some(o => o.value === r.tipo)) sel.add(new Option(r.tipo));
  if (r.tipo) sel.value = r.tipo;
  try { disegnaSala(); disegnaPalloncini(); } catch {}
}
const descriviFesta = r => [r.tipo || 'Festa', r.ospiti ? r.ospiti + ' ospiti' : '', r.colori.length ? r.colori.map(c => nomeColore(c).toLowerCase()).join(', ') : '', 'luci: ' + r.luce.toLowerCase()].filter(Boolean).join(' · ');

{ const dentro = document.querySelector('.apertura .dentro');
  dentro.insertAdjacentHTML('beforeend', `<div class="regia" id="regia">
    <form class="regia-in" id="rgForm"><label for="rgTesto">Raccontatela in una frase e la montiamo qui, in 3D</label>
      <div class="regia-riga"><input id="rgTesto" autocomplete="off" placeholder="Es. 18 anni, 80 persone, oro e blu"><button type="button" class="mic" id="rgMic" aria-label="Raccontatela a voce" hidden><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="btn btn-oro">Montala</button></div>
      <div class="regia-esempi"><button type="button" data-es="Matrimonio per 120 ospiti, salvia e avorio, a lume di candela">Matrimonio, salvia e avorio</button><button type="button" data-es="18 anni, 80 persone, oro e blu, si balla">Diciottesimo oro e blu</button><button type="button" data-es="Cena aziendale per 60 persone, blu e argento, tavoli imperiali">Cena aziendale</button></div>
    </form>
    <div class="regia-scena" id="rgScena" hidden><canvas id="rgTela" role="img" aria-label="La vostra sala in 3D"></canvas><span class="regia-gira">Trascinate per girare la sala</span></div>
    <div class="regia-esito" id="rgEsito" aria-live="polite" hidden></div>
  </div>`);
  dettatura($('rgMic'), $('rgTesto'));
  let R = null, raf = 0, toccata = false, visibile = true;
  const giro = t => { if (!R || !visibile || fermo) { raf = 0; return; } if (!toccata) D3.yaw += .0025; disegna3d($('rgTela'), scena3d(), LUCI[R.luce], false, t); raf = requestAnimationFrame(giro); };
  const parti = () => { if (!raf) raf = requestAnimationFrame(giro); };
  new IntersectionObserver(es => { visibile = es[0].isIntersecting; if (visibile) parti(); }).observe($('regia'));
  function monta(testo){
    const r = leggiFesta(testo);
    if (!r.capito) { $('rgEsito').hidden = false; $('rgEsito').innerHTML = '<p>Ditemi almeno che festa è, quanti ospiti o i colori: per esempio «compleanno, 50 persone, oro e bianco».</p>'; return; }
    R = r; applicaFesta(r); toccata = false;
    $('rgScena').hidden = false; D3.yaw = -.9; D3.pitch = .78;
    disegna3d($('rgTela'), scena3d(), LUCI[r.luce], false, 0); parti();
    const pk = r.pac || 'signature', [da] = PACCHETTI[pk];
    $('rgEsito').hidden = false;
    $('rgEsito').innerHTML = `<p class="regia-cap">${esc(descriviFesta(r))}</p>
      <p>Vi consigliamo il pacchetto <a href="pacchetti/${pk}.html"><b>${esc(NOMI_PK[pk])}</b></a>, da ${euro(da)}.</p>
      <div class="regia-azioni"><a class="btn btn-oro" href="#racconta" id="rgManda">Mandala come richiesta</a><a class="btn btn-filo" href="#sala3d">Apri la sala in 3D</a><a class="btn btn-filo" href="#palloncini">Provate i palloncini</a><a class="btn btn-filo" href="pacchetti/${pk}.html">Vedi il pacchetto</a></div>
      <p class="regia-nota">Vista di esempio costruita dalle vostre parole. Il prezzo è solo il nostro lavoro: location, catering e fornitori sono a parte. Il preventivo vero arriva dopo il briefing.</p>`;
    $('rgManda').onclick = e => { e.preventDefault(); if (r.ospiti) $('formPrev').elements.ospiti.value = r.ospiti; allega('Dalla regia in 3D', `${descriviFesta(r)}. Pacchetto consigliato: ${NOMI_PK[pk]}.\n«${testo}»`, r.tipo); };
    traccia('regia', r.tipo || '');
  }
  $('rgForm').onsubmit = e => { e.preventDefault(); monta($('rgTesto').value); };
  $('rgForm').querySelector('.regia-esempi').onclick = e => { const b = e.target.closest('[data-es]'); if (b) { $('rgTesto').value = b.dataset.es; monta(b.dataset.es); } };
  { let p = null; const b = $('rgScena');
    b.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; toccata = true; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (!p) return; D3.yaw += (e.clientX - p[0]) * .008; D3.pitch = Math.max(.32, Math.min(1.3, D3.pitch + (e.clientY - p[1]) * .005)); p = [e.clientX, e.clientY]; if (fermo && R) disegna3d($('rgTela'), scena3d(), LUCI[R.luce], false, 0); });
    b.addEventListener('pointerup', () => p = null); b.addEventListener('pointercancel', () => p = null); }
  addEventListener('resize', () => { if (R) disegna3d($('rgTela'), scena3d(), LUCI[R.luce], false, 0); });
}

/* ---- Alison: capisce una frase intera, consiglia il pacchetto e apre gli strumenti ---- */
{ const prima = alRisposta;
  alRisposta = function(t){
    t = String(t).trim();
    if (AL.passo === 0 && t && !t.includes('?')) {
      const r = leggiFesta(t);
      if (r.ospiti || r.colori.length || t.split(/\s+/).length > 3) {
        bolla(esc(t), 'u'); $('alIn').value = ''; $('alRisp').innerHTML = '';
        AL.dati.tipo = r.tipo || 'Altro'; if (r.ospiti) AL.dati.ospiti = r.ospiti + ' ospiti'; AL.dati.idea = t; AL.festa = r;
        setTimeout(() => bolla(`Ho capito: <b>${esc(descriviFesta(r))}</b>. Vi faccio solo le domande che mancano.`, 'a'), 300);
        AL.passo = 1; setTimeout(alDomanda, 500); return;
      }
    }
    return prima(t);
  };
  const domandaPrima = alDomanda;
  alDomanda = function(){ while (domande[AL.passo] && AL.dati[domande[AL.passo].k] != null) AL.passo++; return domandaPrima(); };
  const finePrima = alFine;
  alFine = function(){
    finePrima();
    const r = AL.festa || leggiFesta(Object.values(AL.dati).join(' ')), pk = r.pac || 'signature';
    applicaFesta(r);
    setTimeout(() => {
      bolla(`Per una festa così vi consiglio il pacchetto <a href="pacchetti/${pk}.html"><b>${esc(NOMI_PK[pk])}</b></a>, da ${euro(PACCHETTI[pk][0])} (solo il nostro lavoro: location, catering e fornitori sono a parte). L'ho già preparato nella sala in 3D e nei palloncini: guardate.`, 'a');
      $('alRisp').insertAdjacentHTML('beforeend', `<a class="esp-btn chiaro" href="#sala3d">La sala in 3D</a><a class="esp-btn chiaro" href="#palloncini">I palloncini</a><a class="esp-btn chiaro" href="#inviti">L'invito</a><a class="esp-btn chiaro" href="pacchetti/${pk}.html">Il pacchetto</a>`);
    }, 700);
  };
}

/* ---- Date: bloccatela per 48 ore, la caparra arriva con un link sicuro ---- */
$('dMesi').addEventListener('click', () => setTimeout(() => {
  if (!dScelta || $('dBlocca')) return;
  const dt = new Date(dScelta + 'T12:00').toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  $('dScelta').querySelector('.esp-azioni').insertAdjacentHTML('afterbegin', `<button type="button" class="esp-btn oro" id="dBlocca">Bloccatela per 48 ore</button>`);
  $('dScelta').insertAdjacentHTML('beforeend', `<div class="blocca" id="dBloccaBox" hidden>
    <p><b>Come funziona.</b> Ci scrivete su WhatsApp con un tocco. Appena vi confermiamo, la data resta vostra per 48 ore, senza impegno. Per tenerla serve la caparra: vi mandiamo noi un link di pagamento sicuro, con l'importo scritto nel preventivo. Se non vi va, dopo 48 ore la data torna libera.</p>
    <label>Il vostro nome<input class="esp-campo" id="dNome" autocomplete="name"></label>
    <a class="esp-btn oro" id="dBloccaWa" target="_blank" rel="noopener" href="#">Blocca su WhatsApp</a>
  </div>`);
  const wa = () => $('dBloccaWa').href = waLink(NUM_G, `Ciao, sono ${$('dNome').value.trim() || '…'}. Vorrei bloccare per 48 ore la data di ${dt}.`);
  $('dNome').oninput = wa; wa();
  $('dBlocca').onclick = () => { $('dBloccaBox').hidden = false; $('dNome').focus(); traccia('blocca_data', dScelta); };
}, 0));

/* ---- WhatsApp: chi vi risponde e quando ---- */
const ORARI = {giorni: [1, 2, 3, 4, 5, 6], da: 9, a: 20}; // da confermare con Giuliano e Alba
function statoRisposta(){
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, oggi = ORARI.giorni.includes(d.getDay());
  if (oggi && h >= ORARI.da && h < ORARI.a) return {on: true, t: 'Siamo in ufficio: vi risponde di persona Giuliano o Alba.'};
  let k = 0; if (!(oggi && h < ORARI.da)) do k++; while (!ORARI.giorni.includes((d.getDay() + k) % 7) && k < 7);
  const quando = k === 0 ? 'oggi' : k === 1 ? 'domani' : new Date(+d + k * 864e5).toLocaleDateString('it-IT', {weekday: 'long'});
  return {on: false, t: `Ora siamo fuori ufficio. Scriveteci lo stesso: vi rispondiamo di persona ${quando} dalle ${ORARI.da}.`};
}
document.querySelectorAll('.sceltaContatto').forEach(b => b.addEventListener('click', () => {
  const box = $('chi-chiamo'); if (!box.classList.contains('aperto') || box.querySelector('.stato-wa')) return;
  const s = statoRisposta(); box.insertAdjacentHTML('beforeend', `<p class="stato-wa${s.on ? ' on' : ''}"><i></i>${s.t}</p>`);
}));

/* ---- Video di benvenuto: mettete il file in video/benvenuto.mp4 e cambiate VIDEO_BENVENUTO in true ---- */
const VIDEO_BENVENUTO = false;
if (VIDEO_BENVENUTO) Promise.resolve().then(() => {
  document.querySelector('.apertura .azioni').insertAdjacentHTML('afterend', `<button type="button" class="benvenuto" id="bvApri"><i>▶</i>Un saluto da Giuliano e Alba</button>`);
  document.body.insertAdjacentHTML('beforeend', `<dialog class="foglio bv" id="bvFoglio" aria-label="Video di benvenuto"><div class="foglio-testa"><span>Un saluto da Giuliano e Alba</span><button type="button" class="foglio-x" aria-label="Chiudi">×</button></div><video src="video/benvenuto.mp4" controls playsinline preload="none"></video><p class="esp-nota">Video realizzato con l'intelligenza artificiale a partire dal volto e dalla voce veri di Giuliano e Alba.</p></dialog>`);
  const f = $('bvFoglio'); $('bvApri').onclick = () => { f.showModal(); f.querySelector('video').play().catch(() => {}); traccia('video_benvenuto', ''); };
  f.querySelector('.foglio-x').onclick = () => f.close(); f.addEventListener('close', () => f.querySelector('video').pause());
}).catch(() => {});

/* Il link #nome apre il foglio anche al primo caricamento */
const h0 = location.hash.slice(1); if (h0 && $('f-' + h0)) vaiA(h0);
})();
