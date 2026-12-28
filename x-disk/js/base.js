/* X-DISK · basi: costanti, archivio, campi collegati */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const oggiISO = () => iso(new Date());
const piuGiorni = (n, base = new Date()) => { const d = typeof base === 'string' ? new Date(base + 'T00:00:00') : new Date(base); d.setDate(d.getDate() + n); return iso(d); };
const dIt = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('it-IT', {day:'numeric', month:'short', year:'numeric'}) : '—';
const dLungo = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('it-IT', {weekday:'long', day:'numeric', month:'long', year:'numeric'}) : 'da definire';
const quando = t => new Date(t).toLocaleString('it-IT', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
const eur = n => { const neg = (+n || 0) < 0; const [i, d] = Math.abs(Math.round((+n || 0) * 100) / 100).toFixed(2).split('.'); return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d === '00' ? '' : ',' + d) + ' €'; };
const pct = n => (Math.round((+n || 0) * 10) / 10).toString().replace('.', ',') + '%';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const getP = (o, p) => p.split('.').reduce((x, k) => x == null ? undefined : x[k], o);
const setP = (o, p, v) => { const k = p.split('.'); let x = o; for (let i = 0; i < k.length - 1; i++) x = x[k[i]] ?? (x[k[i]] = {}); x[k.at(-1)] = v; };
const somma = (l, f) => (l || []).reduce((s, x) => s + (+f(x) || 0), 0);
function avviso(t){ const a = $('avviso'); a.textContent = t; a.hidden = false; clearTimeout(avviso.t); avviso.t = setTimeout(() => a.hidden = true, 2800); }
const wa = (tel, testo) => `https://wa.me/${String(tel || '').replace(/\D/g, '').replace(/^(?!39)(?=\d{9,10}$)/, '39')}?text=${encodeURIComponent(testo)}`;

const LEGALE = "Suprema Event è un marchio di Suprema Future X di Giuliano Caratelli · P. IVA 17548131006 · Via Mazzini 47, 00030 Montelanico (RM) · eventi@supremaofficial.com";
const AZIENDA = {nome:'Suprema Future X di Giuliano Caratelli', marchio:'Suprema Event', piva:'17548131006', sede:'Via Mazzini 47, 00030 Montelanico (RM)', email:'eventi@supremaofficial.com', tel:'+39 347 442 9091'};
const PLANNER = {G:["Giuliano Caratelli","393474429091","+39 347 442 9091"], A:["Alba Galeotti","393880640372","+39 388 064 0372"]};
const TIPI = ["Matrimonio","Rinnovo delle promesse","Anniversario","Compleanno","Diciottesimo","Laurea","Festa a tema","Addio al nubilato o al celibato","Aperitivo","Cena privata","Capodanno","Battesimo","Comunione o cresima","Baby shower","Evento aziendale","Cena di Natale aziendale","Team building","Inaugurazione","Cena di gala","Solo allestimento con palloncini","Altro"];
const FONTI = ["","Instagram","Facebook","Google","Sito web","Passaparola","Evento a cui ha partecipato","Altro"];
const SERVIZI = ["Location","Catering","Torta","Fiori e allestimento","Allestimenti con palloncini","Musica e DJ","Foto e video","Inviti e grafica","Animazione","Luci e audio","Noleggio arredi","Bomboniere","Transfer ospiti","Hostess e staff"];
const STILI = [["Elegante classico","1758705477576-8783430d55b6"],["Giardino romantico","1534710961216-75c88202f43e"],["Sera glamour","1536392706976-e486e2ba97af"],["Tavola conviviale","1547573854-74d2a71d0826"],["Festa in musica","1517263904808-5dc91e3e7044"],["Pranzo all'aperto","1561593367-66c79c2294e6"],["Luci e stelle","1640687997745-11fd29b470a5"],["Brindisi e bollicine","1519671482749-fd09be7ccebf"]];
const COLORI = [["Blu notte","#142A4E"],["Oro champagne","#C9A45C"],["Avorio","#F6F1E7"],["Verde salvia","#8A9A82"],["Verde smeraldo","#0F5A47"],["Grigio perla","#D8D6D0"],["Lavanda","#A9A6CB"],["Sabbia","#D8C6A5"],["Azzurro polvere","#9DB4C8"],["Bianco latte","#FBF8F2"]];
const STATI_DOC = ["Bozza","Inviato","Visto dal cliente","Approvato","Firmato"];
const MOTIVI = ["Prezzo","Data non disponibile","Ha scelto un'altra agenzia","Festa annullata","Non risponde più","Altro"];

const GRUPPO = t => /Matrimonio|Rinnovo/.test(t) ? 'matrimonio' : /Compleanno|Diciottesimo|Laurea|Anniversario|Capodanno|Festa a tema|Addio/.test(t) ? 'compleanno' : /Aperitivo|Cena privata/.test(t) ? 'aperitivo' : /aziendale|gala|Team|Inaugurazione/i.test(t) ? 'azienda' : /Battesimo|Comunione|Baby/.test(t) ? 'famiglia' : /palloncini/.test(t) ? 'palloncini' : 'altro';
const PAGINA = t => /gala/i.test(t) ? 'eventi/gala-e-cerimonie.html' : ({matrimonio:'eventi/matrimoni.html', compleanno:'eventi/compleanni.html', aperitivo:'eventi/aperitivi.html', azienda:'eventi/eventi-aziendali.html'})[GRUPPO(t)] || 'eventi/feste-private.html';
const MODELLI = {
  matrimonio:["Location","Catering","Torta","Fiori e allestimento","Musica e DJ","Foto e video","Inviti e grafica","Bomboniere"],
  compleanno:["Location","Catering","Torta","Allestimenti con palloncini","Musica e DJ","Animazione"],
  aperitivo:["Location","Catering","Musica e DJ","Luci e audio"],
  azienda:["Location","Catering","Luci e audio","Hostess e staff","Foto e video","Inviti e grafica"],
  famiglia:["Location","Catering","Torta","Allestimenti con palloncini","Animazione","Bomboniere"],
  palloncini:["Allestimenti con palloncini"],
  altro:["Location","Catering"]
};
const DOMANDE = {
  g:["Cosa festeggiate e perché è importante per voi?","Come vorreste che si sentissero gli ospiti entrando?","C'è qualcosa che NON volete assolutamente?","Qual è il momento che non deve mancare?","Avete già una data, o un periodo?","Chi altro decide con voi?","Ospiti con esigenze particolari: bambini, anziani, accessibilità, allergie?","Vi piacciono gli allestimenti con palloncini (archi, colonne, composizioni)? In che colori?"],
  matrimonio:["Rito civile, religioso o simbolico?","Cerimonia e ricevimento nello stesso posto?","Avete già testimoni, fotografo o altri fornitori?","Primo ballo, taglio della torta, lancio del bouquet: cosa sì e cosa no?","Partecipazioni, tableau e segnaposto: che stile?","Lista nozze o viaggio di nozze?"],
  compleanno:["È una festa a sorpresa?","Età del festeggiato e degli ospiti?","Tema o dress code?","Musica dal vivo, DJ o playlist?","Torta e brindisi: come li immaginate?"],
  aperitivo:["In piedi o seduti?","Orario di inizio e durata?","Bevande: open bar, vini, analcolici?","Menù: finger food, buffet o servito?"],
  azienda:["Qual è l'obiettivo dell'evento?","Servono palco, microfoni, proiettore?","Logo e colori aziendali da usare?","Chi è il referente in azienda?","Dati per la fattura (ragione sociale, P. IVA, codice destinatario)?","Ci sono relatori o ospiti importanti?"],
  famiglia:["Cerimonia in chiesa o in un altro luogo?","Quanti bambini? Serve animazione o uno spazio per loro?","Bomboniere o confetti?","Tema e colori?"],
  palloncini:["Che cosa allestiamo: ingresso, sala, tavoli, palco?","Che forme: archi, colonne, ghirlande, scritte, numeri?","Colori e finiture (opache, metallizzate, trasparenti)?","Giorno e ora di allestimento e di ritiro?"],
  altro:["Come immaginate la festa dall'inizio alla fine?","Cosa vi è piaciuto in altre feste a cui siete stati?"]
};
/* [cosa, giorni prima della festa] */
const CHECKLIST = {
  base:[["Preventivo firmato e acconto ricevuto",null],["Sopralluogo della location",120],["Catering e menù confermati",90],["Musica confermata",90],["Foto e video confermati",90],["Fiori e allestimento confermati",60],["Prova menù",45],["Allestimento con palloncini confermato (se richiesto)",30],["Permesso SIAE per la musica (se serve)",20],["Lista ospiti definitiva",21],["Scaletta definitiva condivisa con i fornitori",14],["Piantina dei tavoli",10],["Piano B per il meteo (se all'aperto)",7],["Conferma finale a tutti i fornitori",7],["Briefing con lo staff",3],["Saldo ricevuto",0],["Questionario di gradimento inviato",-5]],
  matrimonio:[["Documenti per il rito",120],["Partecipazioni inviate",90],["Bomboniere",30],["Prova trucco e acconciatura",30],["Auto degli sposi",30],["Tableau de mariage e segnaposto",14]],
  compleanno:[["Inviti inviati",30],["Allestimento a tema",21],["Torta personalizzata",14]],
  aperitivo:[["Orari e permessi per la musica",20],["Carta dei drink",14]],
  azienda:[["Dati per la fattura",30],["Materiali con logo",21],["Accrediti e lista nominativa",7],["Prova audio e video",2]],
  famiglia:[["Accordi con il luogo della cerimonia",60],["Animazione per bambini",30],["Confetti e bomboniere",30]],
  palloncini:[["Colori e forme approvati dal cliente",14],["Accesso alla sala per l'allestimento",3],["Ritiro dopo la festa",-1]],
  altro:[]
};
const DA_FARE = "Confermare la data entro 7 giorni\nVersare l'acconto alla firma\nMandarci la lista ospiti 3 settimane prima\nIndicarci allergie e menù speciali\nDirci chi è il vostro referente il giorno della festa";

/* Impostazioni: valori di partenza da far confermare al commercialista */
const IMP_BASE = {profilo:'Giuliano', regime:'forfettario', coeff:67, aliqSost:5, inpsTipo:'commercianti', inpsPerc:24, inpsFissi:4460, irpefAdd:2, annoInizio:new Date().getFullYear(), impostaPrec:'', inpsPrec:'', irapPrec:'', baseReinvest:'prima', ires:24, irap:3.9, ivaPerc:22, ivaPeriodo:'mensile', divRit:26, reinvest:25, quotaG:50, quotaA:50, sogliaBuona:25, sogliaBassa:12, euroPunto:10, valorePunto:'', benessereSconto:50, benesserePartner:'', benessereCosto:0, obFeste:'', obIncasso:'', iban:'', tallyPreventivo:'', tallyCaffe:'', tallyCandidatura:'', timbroImg:''};
const LISTINO_BASE = [
  ["Coordinamento Essenziale","a festa",900,0],["Coordinamento Signature","a festa",2100,0],["Coordinamento Sigillo d'oro","a festa",4200,0],
  ["Location","a ospite",30,24],["Catering","a ospite",55,40],["Torta","a ospite",7,5],["Fiori e allestimento","a ospite",16,11],["Allestimenti con palloncini","a festa",450,220],
  ["Musica e DJ","a festa",1100,800],["Foto e video","a festa",1800,1350],["Inviti e grafica","a festa",350,220],["Animazione","a festa",450,300],["Luci e audio","a festa",600,420],
  ["Noleggio arredi","a festa",500,350],["Bomboniere","a ospite",6,4],["Transfer ospiti","a festa",400,300],["Hostess e staff","a festa",300,200]
].map(([voce, unita, prezzo, costo]) => ({voce, unita, prezzo, costo}));

/* ================= Archivio (su questo dispositivo) ================= */
const K = 'se_xdisk';
let DB = carica();
function carica(){ try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch { return {}; } }
function normalizza(){
  DB.clienti ||= []; DB.fornitori ||= []; DB.agenda ||= []; DB.spese ||= []; DB.magazzino ||= []; DB.scadFatte ||= {};
  DB.impostazioni = {...IMP_BASE, ...(DB.impostazioni || {})};
  if (!DB.listino || !DB.listino.length) DB.listino = LISTINO_BASE.map(x => ({...x}));
}
normalizza();
const IMP = () => DB.impostazioni;
function salva(){
  try { localStorage.setItem(K, JSON.stringify(DB)); $('salvato').textContent = 'Salvato ' + new Date().toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'}); }
  catch { $('salvato').textContent = 'Non salvato: memoria piena, togliete qualche foto'; avviso('Memoria del browser piena: togliete qualche foto o scaricate una copia'); }
}
const trova = id => DB.clienti.find(c => c.id === id);
const nome = c => c.cliente.nome || 'Cliente senza nome';
const storia = (c, testo) => (c.storia ||= []).unshift({t:Date.now(), testo});
const linkCli = c => c.stato === 'call' || c.stato === 'perso' ? `#call/${c.id}` : c.stato === 'bozza' ? `#bozze/${c.id}` : `#def/c/${c.id}`;
const staff = () => IMP().profilo === 'Staff';

function nuovoCliente(){
  const c = {id:uid(), stato:'call', creato:Date.now(), planner:'G',
    cliente:{nome:'', tel:'', email:'', fonte:'', decide:'', cf:'', indirizzo:'', fatturazione:''},
    festa:{tipo:'Matrimonio', data:'', flessibile:false, ospiti:'', bambini:'', zona:'', location:'Da trovare', locNome:'', momento:'Sera', aperto:false, pianoB:''},
    domande:{}, stile:{s:[], c:[], note:''}, servizi:{}, budget:{min:'', max:'', pacchetto:'Signature', note:''},
    scalettaDes:[], appunti:{testo:'', prossimi:'', ricontatto:''}, ispirazioni:[], consensi:{}, durata:0, storia:[]};
  storia(c, 'Scheda videochiamata aperta');
  DB.clienti.unshift(c); salva(); return c;
}

/* ================= Collegamento con l'area clienti ================= */
function nuovoPin(){
  let l; try { l = JSON.parse(localStorage.getItem('se_pin_clienti') || '[]'); } catch { l = []; }
  const usati = new Set([...l.map(x => x.pin), ...DB.clienti.map(x => x.pin).filter(Boolean), '246810']);
  let p; do { const a = new Uint32Array(1); crypto.getRandomValues(a); p = String(a[0] % 900000 + 100000); } while (usati.has(p) || /^(\d)\1+$/.test(p));
  return p;
}
function syncArea(c){
  if (!c.pin) return;
  let l; try { l = JSON.parse(localStorage.getItem('se_pin_clienti') || '[]'); } catch { l = []; }
  const I = IMP();
  const rec = {pin:c.pin, nome:nome(c), evento:c.festa.tipo, data:c.festa.data, ospiti:+c.festa.ospiti || null, planner:c.planner || 'G', passo:+c.passo || 3, creato:c.creato, daXdisk:true,
    scaletta:(c.scaletta || []).filter(r => r.cosa).map(r => [r.ora || '', r.cosa]),
    fornitori:(c.fornEv || []).map(f => [f.cat || f.nome || 'Fornitore', f.stato === 'Confermato']),
    pagamenti:(c.pagamenti || []).map(p => [p.voce, p.data, !!p.pagato]),
    documenti:docDefinitivi(c).map(d => d.nome),
    agg:(c.agg || []).map(a => [a.data, a.testo]), galleria:c.dopo?.galleria || '',
    punti:puntiCliente(c).anno,
    benessere:`Sconto del ${I.benessereSconto}% su un momento di benessere${I.benesserePartner ? ' presso ' + I.benesserePartner : ' presso i nostri partner (in definizione)'}. Stato: ${(c.benessere?.stato || 'da proporre').toLowerCase()}.`};
  const i = l.findIndex(x => x.pin === c.pin); if (i >= 0) l[i] = rec; else l.unshift(rec);
  try { localStorage.setItem('se_pin_clienti', JSON.stringify(l)); } catch {}
}
const areaUrl = new URL('../area-clienti/index.html', location.href).href;
const msgPin = c => `Ciao ${nome(c)}! Da oggi potete seguire la vostra festa (${c.festa.tipo}, ${dLungo(c.festa.data)}) nella vostra area clienti Suprema Event.\n\nIndirizzo: ${areaUrl}\nIl vostro PIN personale: ${c.pin}\n\nTenetelo per voi: è la chiave della vostra area. A presto!`;
function puntiCliente(c){
  const e = +IMP().euroPunto || 10, y = String(new Date().getFullYear());
  const pag = somma((c.pagamenti || []).filter(p => p.pagato && String(p.data || '').startsWith(y)), p => p.importo);
  const tot = c.docs ? totPrev(c).tot : 0;
  return {anno:Math.floor(pag / e), previsti:Math.floor(tot / e)};
}

/* ================= Campi collegati ================= */
let ROOT = null;
const campo = (p, label, o = {}) => {
  const v = getP(ROOT, p) ?? '';
  const r = o.r ? ` data-r="${o.r}"` : '';
  let ctl;
  if (o.area) ctl = `<textarea data-b="${p}" rows="${o.rows || 3}" placeholder="${esc(o.ph || '')}"${o.id ? ` id="${o.id}"` : ''}${r}>${esc(v)}</textarea>`;
  else if (o.sel) ctl = `<select data-b="${p}"${r}>${o.sel.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}" ${String(v) === String(x[0]) ? 'selected' : ''}>${esc(x[1])}</option>` : `<option ${v === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  else ctl = `<input data-b="${p}" type="${o.type || 'text'}"${o.type === 'number' ? ' data-num inputmode="decimal" step="any"' : ''} value="${esc(v)}" placeholder="${esc(o.ph || '')}"${o.auto ? ` autocomplete="${o.auto}"` : ''}${r}>`;
  return `<label class="campo ${o.pieno ? 'pieno' : ''}"><span>${label}</span>${ctl}${o.mic ? `<button type="button" class="mic" data-az="mic" data-t="${p}" aria-label="Detta a voce">🎙 Detta</button>` : ''}</label>`;
};
const spunta = (p, label, r) => `<label class="spunta"><input type="checkbox" data-b="${p}" ${getP(ROOT, p) ? 'checked' : ''}${r ? ` data-r="${r}"` : ''}><span>${label}</span></label>`;
const VOTI = ['', '★', '★★', '★★★', '★★★★', '★★★★★'];
const COLS = {
  scalettaDes:[{k:'ora', l:'Ora', t:'time'}, {k:'cosa', l:'Momento'}],
  scalettaProp:[{k:'ora', l:'Ora', t:'time'}, {k:'cosa', l:'Momento'}],
  scaletta:[{k:'ora', l:'Ora', t:'time'}, {k:'cosa', l:'Momento'}, {k:'chi', l:'Chi se ne occupa'}],
  righe:[{k:'voce', l:'Voce'}, {k:'qta', l:'Quantità', t:'number', r:'tot', d:1}, {k:'prezzo', l:'Prezzo al cliente €', t:'number', r:'tot'}, {k:'costo', l:'Nostro costo € (non si stampa)', t:'number', r:'tot'}, {k:'_tot', l:'Totale', calc:true}],
  fornitori:[{k:'nome', l:'Fornitore'}, {k:'cat', l:'Categoria', sel:['', ...SERVIZI, 'Altro']}, {k:'piva', l:'P. IVA'}, {k:'tel', l:'Telefono', t:'tel'}, {k:'email', l:'Email', t:'email'}, {k:'prezzo', l:'Prezzo indicativo'}, {k:'voto', l:'Valutazione', sel:VOTI}, {k:'disp', l:'Disponibilità e note'}],
  fornEv:[{k:'cat', l:'Servizio', sel:['', ...SERVIZI, 'Altro']}, {k:'nome', l:'Fornitore', list:'dlForn'}, {k:'stato', l:'Stato', sel:['Da contattare', 'Richiesto', 'Confermato']}, {k:'costo', l:'Costo €', t:'number'}, {k:'scadenza', l:'Da pagare entro', t:'date'}, {k:'pagato', l:'Pagato', t:'chk'}, {k:'voto', l:'Voto dopo la festa', sel:VOTI}, {k:'note', l:'Note e contratto'}, {k:'_ordine', l:'', az:'ordine', testo:'Ordine'}, {k:'_inc', l:'', az:'incarico', testo:'Incarico'}],
  ospiti:[{k:'nome', l:'Ospite'}, {k:'tel', l:'Telefono', t:'tel'}, {k:'gruppo', l:'Gruppo'}, {k:'conf', l:'Presenza', sel:['In attesa', 'Sì', 'No']}, {k:'tavolo', l:'Tavolo', t:'number'}, {k:'menu', l:'Menù', sel:['Standard', 'Vegetariano', 'Vegano', 'Bambino', 'Senza glutine', 'Altro']}, {k:'allergie', l:'Allergie e note'}, {k:'_inv', l:'', az:'invito', testo:'Invito'}],
  pagamenti:[{k:'voce', l:'Voce'}, {k:'data', l:'Scadenza', t:'date'}, {k:'importo', l:'Importo €', t:'number'}, {k:'pagato', l:'Pagato', t:'chk'}, {k:'_prom', l:'', az:'promemoria', testo:'Promemoria'}],
  staff:[{k:'nome', l:'Nome'}, {k:'ruolo', l:'Ruolo', sel:['Event planner', 'Assistente di sala', 'Hostess', 'Staff', 'Tecnico', 'Altro']}, {k:'dalle', l:'Dalle', t:'time'}, {k:'alle', l:'Alle', t:'time'}, {k:'costo', l:'Costo €', t:'number'}],
  costiExtra:[{k:'voce', l:'Voce di costo'}, {k:'importo', l:'Importo €', t:'number'}],
  listino:[{k:'voce', l:'Servizio'}, {k:'unita', l:'Prezzo', sel:['a festa', 'a ospite']}, {k:'prezzo', l:'Prezzo al cliente €', t:'number'}, {k:'costo', l:'Nostro costo €', t:'number'}],
  spese:[{k:'voce', l:'Spesa'}, {k:'importo', l:'Importo €', t:'number', r:'cambio'}, {k:'data', l:'Dal giorno', t:'date', r:'cambio'}, {k:'ricorrente', l:'Ripetizione', sel:['Una volta', 'Ogni mese'], r:'cambio'}, {k:'pagata', l:'Pagata', t:'chk'}],
  magazzino:[{k:'nome', l:'Materiale'}, {k:'qta', l:'Quantità', t:'number'}, {k:'note', l:'Note'}],
  materiali:[{k:'nome', l:'Materiale', list:'dlMag'}, {k:'qta', l:'Quantità', t:'number'}, {k:'note', l:'Note'}],
  contatti:[{k:'nome', l:'Nome'}, {k:'ruolo', l:'Ruolo'}, {k:'tel', l:'Telefono', t:'tel'}],
  checklist:[{k:'ok', l:'Fatto', t:'chk'}, {k:'t', l:'Cosa fare'}, {k:'scad', l:'Entro', t:'date'}, {k:'chi', l:'Chi', sel:['Giuliano', 'Alba', 'Staff']}]
};
function righe(path, testoAgg = 'Aggiungi una riga'){
  const cols = COLS[path.split('.').at(-1)], l = getP(ROOT, path) || [];
  const cella = (p, v, c, i) => {
    if (c.calc) return `<span class="totale-riga" id="rt-${i}">${eur((+l[i].qta || 0) * (+l[i].prezzo || 0))}</span>`;
    if (c.az) return `<button type="button" class="az-riga" data-az="${c.az}" data-i="${i}">${c.testo}</button>`;
    const r = c.r ? ` data-r="${c.r}"` : '';
    if (c.t === 'chk') return `<input type="checkbox" data-b="${p}" ${v ? 'checked' : ''} aria-label="${c.l}"${r}>`;
    if (c.list) return `<input data-b="${p}" list="${c.list}" value="${esc(v ?? '')}" aria-label="${c.l}"${r}>`;
    if (c.sel) return `<select data-b="${p}" aria-label="${c.l}"${r}>${c.sel.map(x => `<option ${v === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    return `<input data-b="${p}" type="${c.t || 'text'}"${c.t === 'number' ? ' data-num inputmode="decimal" step="any"' : ''} value="${esc(v ?? '')}" aria-label="${c.l}"${r}>`;
  };
  const dl = `<datalist id="dlForn">${DB.fornitori.map(f => f.nome).filter(Boolean).map(n => `<option value="${esc(n)}">`).join('')}</datalist><datalist id="dlMag">${DB.magazzino.map(f => f.nome).filter(Boolean).map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
  return `<div class="righe">${l.length ? `<table><thead><tr>${cols.map(c => `<th>${c.l}</th>`).join('')}<th></th></tr></thead><tbody>${
    l.map((r, i) => `<tr>${cols.map(c => `<td>${cella(`${path}.${i}.${c.k}`, r[c.k], c, i)}</td>`).join('')}<td><button type="button" class="x-riga" data-rm="${path}" data-i="${i}" aria-label="Togli la riga">×</button></td></tr>`).join('')
  }</tbody></table>` : '<p class="vuoto">Ancora niente.</p>'}<button type="button" class="btn btn-piccolo" data-add="${path}">${testoAgg}</button>${dl}</div>`;
}
function onCampo(e){
  const el = e.target.closest('[data-b]'); if (!el || !ROOT) return;
  const scelta = el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date' || el.type === 'time';
  if (e.type === 'change' && el.dataset.r === 'cambio' && !scelta) { render(); return; }
  if (e.type === 'change' && el.tagName !== 'SELECT' && el.type !== 'checkbox' && el.type !== 'date' && el.type !== 'time') return;
  if (e.type === 'input' && (el.tagName === 'SELECT' || el.type === 'checkbox')) return;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.hasAttribute('data-num')) v = v === '' ? '' : +String(v).replace(',', '.');
  const p = el.dataset.b;
  setP(ROOT, p, v);
  if (ROOT.id) ROOT.mod = Date.now();
  const m = p.match(/^fornEv\.(\d+)\.voto$/);
  if (m && v) { const f = ROOT.fornEv[+m[1]], r = DB.fornitori.find(x => x.nome && x.nome === f.nome); if (r) r.voto = v; }
  salva();
  if (ROOT.stato === 'definitivo') { clearTimeout(onCampo.t); onCampo.t = setTimeout(() => syncArea(ROOT), 400); }
  if (el.dataset.r === 'tot') aggiornaTot();
  if (el.dataset.r === 'render' || (el.dataset.r === 'cambio' && scelta)) render();
}
document.addEventListener('input', onCampo);
document.addEventListener('change', onCampo);

function conferma(btn, testo, fn){
  if (btn.dataset.pronto) { fn(); return; }
  btn.dataset.pronto = 1; const prima = btn.textContent; btn.textContent = testo;
  setTimeout(() => { if (btn.isConnected) { delete btn.dataset.pronto; btn.textContent = prima; } }, 4000);
}

/* Foto: rimpicciolite per stare nella memoria del browser */
function leggiFoto(file, lato = 900){
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, lato / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', .7)); }; im.onerror = ko; im.src = r.result; };
    r.onerror = ko; r.readAsDataURL(file);
  });
}
const grigliaFoto = (path, l) => `<div class="foto-griglia">${(l || []).map((f, i) => `<figure><img src="${f}" alt="Foto ${i + 1}"><button type="button" class="x-riga" data-az="togliFoto" data-p="${path}" data-i="${i}" aria-label="Togli la foto">×</button></figure>`).join('')}<label class="foto-agg">+ Aggiungi foto<input type="file" accept="image/*" multiple data-foto="${path}" hidden></label></div>`;
