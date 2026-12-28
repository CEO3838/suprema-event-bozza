/* X-DISK · conti: prezzi, tasse stimate, utile, quote dei soci, scadenze fiscali.
   Sono stime indicative per orientarsi: le cifre vere le conferma il commercialista. */
const REGIMI = [['forfettario', 'Forfettario (ditta individuale)'], ['ordinario', 'Ordinario o semplificato (ditta individuale)'], ['srl', 'SRL (società)']];
const nomeRegime = r => (REGIMI.find(x => x[0] === r) || REGIMI[0])[1];
const AVVISO_STIME = 'Stime indicative calcolate con le impostazioni della X-DISK: non sono una consulenza fiscale. Prima di pagare o decidere, confermate cifre, codici e date con il commercialista.';

/* ---------- Prezzi: indicato, sconto, stabilito ---------- */
function totDi(p){
  const righe = p?.righe || [];
  const indicato = somma(righe, r => (+r.qta || 0) * (+r.prezzo || 0));
  const costi = somma(righe, r => (+r.qta || 0) * (+r.costo || 0));
  const sc = +p?.scontoPct || 0;
  const imp = p?.stabilito !== '' && p?.stabilito != null ? +p.stabilito : indicato * (1 - sc / 100);
  const conIva = String(p?.iva || '').startsWith('Esclusa');
  const iva = conIva ? imp * (+IMP().ivaPerc || 22) / 100 : 0;
  const tot = imp + iva;
  return {indicato, costi, sc, scontoEur:Math.max(0, indicato - imp), imp, iva, tot, acconto:tot * (+p?.accontoPct || 0) / 100, punti:Math.floor(tot / (+IMP().euroPunto || 10))};
}
const totPrev = c => totDi(c.docs?.preventivo);
const IVA_OPZ = () => IMP().regime === 'forfettario' ? ['Non applicata (regime forfettario)', 'Da definire'] : ['Esclusa (+22%)', 'Inclusa nei prezzi', 'Da definire', 'Non applicata'];
const NOTA_FORF = "Operazione effettuata ai sensi dell'art. 1, commi 54-89, Legge 190/2014 (regime forfettario): senza applicazione dell'IVA. Imposta di bollo assolta sull'originale per importi oltre 77,47 €.";

function listino(voce){ return DB.listino.find(x => x.voce.toLowerCase() === String(voce).toLowerCase()); }
function rigaListino(voce, ospiti, nota){
  const l = listino(voce) || {prezzo:'', costo:'', unita:'a festa'};
  return {voce:voce + (nota ? ': ' + nota : ''), qta:l.unita === 'a ospite' ? (+ospiti || 1) : 1, prezzo:l.prezzo, costo:l.costo};
}
function righeDalListino(c){
  const pac = c.budget.pacchetto === 'Essenziale' ? 'Essenziale' : c.budget.pacchetto === "Sigillo d'oro" ? "Sigillo d'oro" : 'Signature';
  const r = [{...rigaListino('Coordinamento ' + pac, 1), voce:`Coordinamento ${pac} ed event planner presente il giorno della festa`}];
  SERVIZI.filter(s => c.servizi[s]?.on).forEach(s => r.push(rigaListino(s, c.festa.ospiti, c.servizi[s].note)));
  return r;
}
function costiEvento(c){
  if (c.stato === 'definitivo') {
    const f = somma(c.fornEv, x => x.costo), s = somma(c.staff, x => x.costo), e = somma(c.costiExtra, x => x.importo), b = +c.benessere?.costo || 0;
    const stimati = (c.fornEv || []).some(x => x.costo === '' || x.costo == null);
    return {tot:f + s + e + b, fornitori:f, staff:s, altri:e + b, stimati};
  }
  const p = c.stato === 'bozza' ? c.docs?.preventivo : c.presunto;
  const t = totDi(p); return {tot:t.costi, fornitori:t.costi, staff:0, altri:0, stimati:true};
}

/* ---------- Tasse ---------- */
function irpef(reddito){
  const r = Math.max(0, reddito);
  return Math.min(r, 28000) * .23 + Math.max(0, Math.min(r, 50000) - 28000) * .35 + Math.max(0, r - 50000) * .43 + r * (+IMP().irpefAdd || 0) / 100;
}
const marginaleIrpef = reddito => (reddito > 50000 ? 43 : reddito > 28000 ? 35 : 23) + (+IMP().irpefAdd || 0);

/* Stima per una singola festa: tasse marginali e divisione dell'utile */
function stima(ricavo, costi, regime){
  const I = IMP(); regime ||= I.regime; ricavo = +ricavo || 0; costi = +costi || 0;
  const utile = ricavo - costi; let tasse = 0, voci = [];
  if (regime === 'forfettario') {
    const impon = ricavo * I.coeff / 100, inps = impon * I.inpsPerc / 100, imp = Math.max(0, impon - inps) * I.aliqSost / 100;
    tasse = inps + imp;
    voci = [[`Reddito tassato: il ${I.coeff}% dell'incassato, non l'utile`, impon, 1], [`Contributi INPS (${pct(I.inpsPerc)})`, inps], [`Imposta sostitutiva (${pct(I.aliqSost)})`, imp]];
  } else if (regime === 'ordinario') {
    const base = Math.max(0, utile), inps = base * I.inpsPerc / 100, al = marginaleIrpef(contiAnno(new Date().getFullYear(), 'ordinario', true).reddito || base), ir = Math.max(0, base - inps) * al / 100;
    tasse = inps + ir; voci = [[`Contributi INPS (${pct(I.inpsPerc)})`, inps], [`IRPEF e addizionali (aliquota ${pct(al)})`, ir]];
  } else {
    const base = Math.max(0, utile), ires = base * I.ires / 100, irap = base * I.irap / 100;
    tasse = ires + irap; voci = [[`IRES (${pct(I.ires)})`, ires], [`IRAP (${pct(I.irap)}, stima sull'utile)`, irap]];
  }
  return dividi({regime, ricavo, costi, utile, tasse, voci});
}
function dividi(s){
  const I = IMP();
  s.dopo = s.utile - s.tasse;
  s.reinv = Math.max(0, I.baseReinvest === 'dopo' ? s.dopo : s.utile) * I.reinvest / 100;
  s.daDividere = s.dopo - s.reinv;
  s.ritDiv = s.regime === 'srl' ? Math.max(0, s.daDividere) * I.divRit / 100 : 0;
  s.soci = s.daDividere - s.ritDiv;
  s.qG = s.soci * I.quotaG / 100; s.qA = s.soci * I.quotaA / 100;
  s.marg = s.ricavo ? s.dopo / s.ricavo * 100 : 0;
  s.giudizio = !s.ricavo ? ['', 'Inserite i prezzi per vedere la stima'] : s.marg >= I.sogliaBuona ? ['buono', 'Conviene'] : s.marg >= I.sogliaBassa ? ['medio', 'Da valutare'] : ['basso', 'Margine troppo basso'];
  return s;
}
function stimaFesta(c){
  const ric = c.stato === 'definitivo' || c.stato === 'bozza' ? totPrev(c).imp : totDi(c.presunto).imp;
  const k = costiEvento(c);
  return {...stima(ric, k.tot), costiDett:k};
}
function boxStima(s, titolo = 'Conviene?'){
  const I = IMP();
  return `<div class="stima ${s.giudizio[0]}"><div class="stima-testa"><h3>${titolo}</h3><span class="verdetto">${s.giudizio[1]}</span></div>
  <div class="totali">
    <div><span>Prezzo al cliente (senza IVA)</span><span>${eur(s.ricavo)}</span></div>
    <div><span>Fornitori e costi${s.costiDett?.stimati ? ' (stimati)' : ''}</span><span>${eur(-s.costi)}</span></div>
    <div><b>Utile prima delle tasse</b><b>${eur(s.utile)}</b></div>
    ${s.voci.map(([t, v, info]) => `<div class="${info ? 'info' : ''}"><span>${t}</span><span>${info ? eur(v) : eur(-v)}</span></div>`).join('')}
    <div><b>Utile dopo le tasse</b><b>${eur(s.dopo)} · ${pct(s.marg)}</b></div>
    <div><span>Resta nell'attività (${I.reinvest}%)</span><span>${eur(-s.reinv)}</span></div>
    ${s.ritDiv ? `<div><span>Ritenuta sui dividendi (${I.divRit}%)</span><span>${eur(-s.ritDiv)}</span></div>` : ''}
    <div class="grande"><span>Ai soci</span><span>${eur(s.soci)}</span></div>
    <div><span>Giuliano (${I.quotaG}%)</span><span>${eur(s.qG)}</span></div><div><span>Alba (${I.quotaA}%)</span><span>${eur(s.qA)}</span></div>
  </div><p class="nota">Solo per voi, non compare nei documenti del cliente. Regime: ${esc(nomeRegime(s.regime).toLowerCase())}. ${s.regime === 'forfettario' ? 'Nel forfettario i costi dei fornitori non riducono le tasse.' : ''} Stima indicativa: confermate con il commercialista.</p></div>`;
}

/* ---------- Movimenti dell'anno, mese per mese ---------- */
function movimenti(anno){
  const y = String(anno), M = Array.from({length:12}, (_, m) => ({m, entrate:0, incassate:0, trattativa:0, fornitori:0, staff:0, altri:0, spese:0, fatture:0}));
  const mese = d => d && String(d).startsWith(y) ? +String(d).slice(5, 7) - 1 : -1;
  for (const c of DB.clienti) {
    if (c.stato === 'definitivo') {
      (c.pagamenti || []).forEach(p => { const m = mese(p.data); if (m < 0) return; const v = +p.importo || 0; M[m].entrate += v; if (p.pagato) M[m].incassate += v; if (v > 77.47) M[m].fatture++; });
      (c.fornEv || []).forEach(f => { const m = mese(f.scadenza || c.festa.data); if (m >= 0) M[m].fornitori += +f.costo || 0; });
      const mf = mese(c.festa.data);
      if (mf >= 0) { M[mf].staff += somma(c.staff, s => s.costo); M[mf].altri += somma(c.costiExtra, x => x.importo) + (+c.benessere?.costo || 0); }
    } else if (c.stato === 'bozza' && c.docs) {
      const t = totPrev(c), m1 = mese(oggiISO()), m2 = mese(c.festa.data || oggiISO());
      if (m1 >= 0) M[m1].trattativa += t.acconto; if (m2 >= 0) M[m2].trattativa += t.tot - t.acconto;
    }
  }
  DB.spese.forEach(s => {
    if (!s.data) return;
    if (s.ricorrente === 'Ogni mese') M.forEach((x, i) => { if (`${y}-${String(i + 1).padStart(2, '0')}` >= s.data.slice(0, 7)) x.spese += +s.importo || 0; });
    else { const m = mese(s.data); if (m >= 0) M[m].spese += +s.importo || 0; }
  });
  M.forEach(x => x.uscite = x.fornitori + x.staff + x.altri);
  return M;
}
/* Conto dell'anno con un regime. leggero = senza ricorsioni per la stima marginale */
function contiAnno(anno, regime, leggero){
  const I = IMP(); regime ||= I.regime;
  const M = movimenti(anno), t = k => somma(M, x => x[k]);
  const r = {anno, regime, M, ent:t('entrate'), incassate:t('incassate'), trattativa:t('trattativa'), uscite:t('uscite'), spese:t('spese'), fatture:t('fatture')};
  const iv = +I.ivaPerc || 22, comm = I.inpsTipo !== 'separata';
  if (regime === 'forfettario') {
    r.imponibile = r.ent * I.coeff / 100;
    r.inps = comm ? Math.max(+I.inpsFissi || 0, r.imponibile * I.inpsPerc / 100) : r.imponibile * I.inpsPerc / 100;
    r.inpsEcc = comm ? Math.max(0, r.inps - (+I.inpsFissi || 0)) : r.inps;
    r.imposta = Math.max(0, r.imponibile - r.inps) * I.aliqSost / 100;
    r.bollo = r.fatture * 2; r.iva = 0;
    r.utile = r.ent - r.uscite - r.spese; r.reddito = r.imponibile;
    r.tasse = r.inps + r.imposta + r.bollo;
    r.voci = [[`Contributi INPS${comm ? ' (fissi compresi)' : ''}`, r.inps], ['Imposta sostitutiva', r.imposta], ['Bolli sulle fatture', r.bollo]];
  } else {
    const deb = r.ent * iv / (100 + iv), cred = (r.uscite + r.spese) * iv / (100 + iv);
    r.iva = Math.max(0, deb - cred);
    r.utile = (r.ent - deb) - (r.uscite + r.spese - cred); r.reddito = Math.max(0, r.utile);
    if (regime === 'ordinario') {
      r.inps = comm ? Math.max(+I.inpsFissi || 0, r.reddito * I.inpsPerc / 100) : r.reddito * I.inpsPerc / 100;
      r.inpsEcc = comm ? Math.max(0, r.inps - (+I.inpsFissi || 0)) : r.inps;
      r.imposta = irpef(r.reddito - r.inps);
      r.tasse = r.inps + r.imposta;
      r.voci = [['Contributi INPS', r.inps], ['IRPEF e addizionali', r.imposta]];
    } else {
      r.imposta = r.reddito * I.ires / 100; r.irap = r.reddito * I.irap / 100; r.inps = 0; r.inpsEcc = 0;
      r.tasse = r.imposta + r.irap;
      r.voci = [['IRES', r.imposta], ['IRAP (stima)', r.irap]];
    }
  }
  dividi(Object.assign(r, {ricavo:r.ent, costi:r.uscite + r.spese}));
  if (!leggero) {
    const pesi = M.map(x => regime === 'forfettario' ? x.entrate : Math.max(0, x.entrate - x.uscite - x.spese)), tp = somma(pesi, x => x) || 1;
    M.forEach((x, i) => {
      x.tasse = r.tasse * pesi[i] / tp;
      x.ivaMese = regime === 'forfettario' ? 0 : Math.max(0, (x.entrate - x.uscite - x.spese) * iv / (100 + iv));
      const lordo = regime === 'forfettario' ? x.entrate - x.uscite - x.spese : (x.entrate - x.uscite - x.spese) * 100 / (100 + iv);
      Object.assign(x, dividi({regime, ricavo:x.entrate, costi:x.uscite + x.spese, utile:lordo, tasse:x.tasse}));
    });
  }
  return r;
}

/* ---------- Scadenze fiscali ---------- */
const FESTIVI = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'];
const lav = d => { const x = new Date(d + 'T00:00:00'); while (x.getDay() === 0 || x.getDay() === 6 || FESTIVI.includes(iso(x).slice(5))) x.setDate(x.getDate() + 1); return iso(x); };
function impostaDi(anno, regime){
  const I = IMP();
  if (anno < (+I.annoInizio || new Date().getFullYear())) return {imposta:0, inpsEcc:0, irap:0};
  if (anno === new Date().getFullYear() - 1 && I.impostaPrec !== '' && I.impostaPrec != null) return {imposta:+I.impostaPrec || 0, inpsEcc:+I.inpsPrec || 0, irap:+I.irapPrec || 0};
  const c = contiAnno(anno, regime, true); return {imposta:c.imposta || 0, inpsEcc:c.inpsEcc || 0, irap:c.irap || 0};
}
function scadenzeFiscali(anno){
  const I = IMP(), R = I.regime, L = [];
  const add = (md, t, cod, imp, cosa, k = 'paga') => L.push({id:`${anno}-${md}-${cod || t}`, d:lav(`${anno}-${md}`), t, cod, imp, cosa, k});
  const p1 = impostaDi(anno - 1, R), p2 = impostaDi(anno - 2, R), cur = contiAnno(anno, R, true);
  const acc = v => v >= 52 ? v / 2 : 0;
  const saldo = (a, b) => Math.max(0, a - (b >= 52 ? b : 0));
  const comm = I.inpsTipo !== 'separata';
  const C = {forfettario:['1792', '1790', '1791', 'Imposta sostitutiva'], ordinario:['4001', '4033', '4034', 'IRPEF'], srl:['2003', '2001', '2002', 'IRES']}[R];
  const nomeImp = C[3];

  if (R !== 'srl' && comm) {
    const f = (+I.inpsFissi || 0) / 4;
    add('02-16', `INPS contributi fissi: 4ª rata ${anno - 1}`, 'CF', f, 'F24 sezione INPS, causale CF, con il vostro codice sede e matricola');
    add('05-16', `INPS contributi fissi: 1ª rata ${anno}`, 'CF', f, 'F24 sezione INPS, causale CF');
    add('08-20', `INPS contributi fissi: 2ª rata ${anno}`, 'CF', f, 'F24 sezione INPS, causale CF');
    add('11-16', `INPS contributi fissi: 3ª rata ${anno}`, 'CF', f, 'F24 sezione INPS, causale CF');
  }
  add('06-30', `${nomeImp}: saldo ${anno - 1}`, C[0], saldo(p1.imposta, p2.imposta), 'F24 sezione Erario');
  add('06-30', `${nomeImp}: 1° acconto ${anno}`, C[1], acc(p1.imposta), 'F24 sezione Erario');
  add('11-30', `${nomeImp}: 2° acconto ${anno}`, C[2], acc(p1.imposta), 'F24 sezione Erario');
  if (R !== 'srl') {
    const cau = comm ? 'CP' : 'P10';
    add('06-30', `INPS ${comm ? 'oltre il minimale' : 'gestione separata'}: saldo ${anno - 1} e 1° acconto`, cau, saldo(p1.inpsEcc, p2.inpsEcc) + acc(p1.inpsEcc), `F24 sezione INPS, causale ${cau}`);
    add('11-30', `INPS ${comm ? 'oltre il minimale' : 'gestione separata'}: 2° acconto`, cau, acc(p1.inpsEcc), `F24 sezione INPS, causale ${cau}`);
  }
  if (R === 'srl') {
    add('06-30', `IRAP: saldo ${anno - 1} e 1° acconto`, '3800 · 3812', saldo(p1.irap, p2.irap) + acc(p1.irap), 'F24 sezione Regioni');
    add('11-30', 'IRAP: 2° acconto', '3813', acc(p1.irap), 'F24 sezione Regioni');
    add('04-30', `Approvazione del bilancio ${anno - 1} e decisione sui dividendi`, '', null, 'Assemblea dei soci', 'adempimento');
    add('05-30', 'Deposito del bilancio in Camera di Commercio', '', null, 'Tramite il commercialista', 'adempimento');
  }
  add('06-30', 'Diritto annuale Camera di Commercio', '3850', null, 'F24 sezione IMU e altri tributi locali: importo indicato dalla Camera di Commercio');
  add('10-31', `Dichiarazione dei redditi ${anno - 1}`, '', null, 'La invia il commercialista', 'adempimento');

  if (R === 'forfettario') {
    const q = M => somma(M, x => x.fatture) * 2, pm = movimenti(anno - 1), cm = movimenti(anno);
    add('02-28', `Bollo fatture elettroniche: 4° trimestre ${anno - 1}`, '2524', q(pm.slice(9)), "Dal portale Fatture e Corrispettivi dell'Agenzia delle Entrate o F24");
    add('05-31', 'Bollo fatture elettroniche: 1° trimestre', '2521', q(cm.slice(0, 3)), 'Sotto i 5.000 € si può pagare insieme al 2° trimestre');
    add('09-30', 'Bollo fatture elettroniche: 2° trimestre', '2522', q(cm.slice(3, 6)), "Portale Fatture e Corrispettivi o F24");
    add('11-30', 'Bollo fatture elettroniche: 3° trimestre', '2523', q(cm.slice(6, 9)), "Portale Fatture e Corrispettivi o F24");
  } else {
    const cm = contiAnno(anno, R).M, pm = contiAnno(anno - 1, R).M;
    if (I.ivaPeriodo === 'mensile') {
      cm.forEach((x, i) => { if (i < 11) add(`${String(i + 2).padStart(2, '0')}-16`, `IVA di ${new Date(anno, i, 1).toLocaleDateString('it-IT', {month:'long'})}`, String(6001 + i), x.ivaMese, 'F24 sezione Erario'); });
      add('01-16', `IVA di dicembre ${anno - 1}`, '6012', pm[11].ivaMese - pm[11].ivaMese * .88, 'F24 sezione Erario, al netto dell\'acconto di dicembre');
      add('12-27', 'Acconto IVA', '6013', pm[11].ivaMese * .88, "F24: 88% dell'IVA di dicembre dell'anno prima (metodo storico)");
    } else {
      const tr = (a, b) => somma(cm.slice(a, b), x => x.ivaMese);
      add('05-16', 'IVA 1° trimestre', '6031', tr(0, 3), 'F24 sezione Erario');
      add('08-20', 'IVA 2° trimestre', '6032', tr(3, 6), 'F24 sezione Erario');
      add('11-16', 'IVA 3° trimestre', '6033', tr(6, 9) * 1.01, 'F24 sezione Erario, con l\'1% di interessi');
      add('12-27', 'Acconto IVA', '6035', somma(pm.slice(9), x => x.ivaMese) * .88, "F24: 88% dell'IVA del 4° trimestre dell'anno prima");
    }
    add('03-16', `Saldo IVA ${anno - 1}`, '6099', null, 'F24 sezione Erario, importo dalla dichiarazione IVA');
    add('04-30', `Dichiarazione IVA ${anno - 1}`, '', null, 'La invia il commercialista', 'adempimento');
    [['05-31', '1° trimestre'], ['09-30', '2° trimestre'], ['11-30', '3° trimestre'], ['02-28', `4° trimestre ${anno - 1}`]].forEach(([d, t]) => add(d, `Comunicazione liquidazioni IVA: ${t}`, '', null, 'La invia il commercialista', 'adempimento'));
  }
  return L.sort((a, b) => a.d.localeCompare(b.d));
}
const scadenzeVicine = giorni => { const y = new Date().getFullYear(), lim = piuGiorni(giorni), o = oggiISO(); return [...scadenzeFiscali(y), ...scadenzeFiscali(y + 1)].filter(s => s.d >= o && s.d <= lim && !DB.scadFatte[s.id]); };

/* ---------- Esportazioni ---------- */
function scarica(nomeFile, testo, tipo){
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([testo], {type:tipo})); a.download = nomeFile; document.body.append(a); a.click(); a.remove();
}
function csvCommercialista(anno){
  const y = String(anno), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, n = v => (Math.round((+v || 0) * 100) / 100).toFixed(2).replace('.', ',');
  const R = [['Data', 'Tipo', 'Descrizione', 'Cliente o fornitore', 'Importo €', 'Pagato']];
  DB.clienti.filter(c => c.stato === 'definitivo').forEach(c => {
    (c.pagamenti || []).filter(p => String(p.data).startsWith(y)).forEach(p => R.push([p.data, 'Entrata', `${p.voce} · ${c.festa.tipo} ${c.festa.data}`, nome(c), n(p.importo), p.pagato ? 'Sì' : 'No']));
    (c.fornEv || []).filter(f => String(f.scadenza || c.festa.data).startsWith(y) && f.costo).forEach(f => R.push([f.scadenza || c.festa.data, 'Uscita', `${f.cat} · festa ${nome(c)}`, f.nome, n(f.costo), f.pagato ? 'Sì' : 'No']));
    (c.staff || []).filter(s => s.costo && String(c.festa.data).startsWith(y)).forEach(s => R.push([c.festa.data, 'Uscita', `Staff ${s.ruolo} · festa ${nome(c)}`, s.nome, n(s.costo), '']));
    (c.costiExtra || []).filter(s => s.importo && String(c.festa.data).startsWith(y)).forEach(s => R.push([c.festa.data, 'Uscita', `${s.voce} · festa ${nome(c)}`, '', n(s.importo), '']));
  });
  DB.spese.filter(s => String(s.data).startsWith(y) || s.ricorrente === 'Ogni mese').forEach(s => R.push([s.data, 'Spesa generale', s.voce + (s.ricorrente === 'Ogni mese' ? ' (ogni mese)' : ''), '', n(s.importo), s.pagata ? 'Sì' : 'No']));
  return '\ufeff' + R.map(r => r.map(q).join(';')).join('\r\n');
}
function icsCalendario(){
  const z = s => s.replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ev = eventi().filter(e => e.d);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Suprema Event//X-DISK//IT', 'CALSCALE:GREGORIAN',
    ...ev.flatMap((e, i) => { const d = e.d.replace(/-/g, ''), d2 = piuGiorni(1, e.d).replace(/-/g, ''); return ['BEGIN:VEVENT', `UID:xdisk-${d}-${i}@supremaofficial.com`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`, `SUMMARY:${z(e.t)}`, 'END:VEVENT']; }),
    'END:VCALENDAR'].join('\r\n');
}
