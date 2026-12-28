/* X-DISK · visite del sito (contatore senza cookie) */
const K_VIS = 'se_visite';
const NOMI_STR = {sala: 'Disegnate la sala', palloncini: 'Provate i palloncini', moodboard: 'Moodboard', anteprima: 'Festa in 30 secondi', date: 'Date libere', meteo: 'Meteo della data', tour: 'Tour delle location', confronto: 'Confronto pacchetti', mappa: 'Dove organizziamo', inviti: 'Inviti digitali', diretta: 'Festa in diretta', alison: 'Alison', calcola: 'Calcolatore', quiz: 'Che festa fa per voi', stile: 'Il vostro stile', giorno: 'Il giorno della festa', location: 'Le location', galleria: 'Foto degli eventi', regala: 'Regala una festa', domande: 'Domande frequenti', punti: 'Carta punti', racconta: 'Richiesta di preventivo', percorso: 'Un caffè con noi', pacchetti: 'Pacchetti', area: 'Area clienti', prova: 'Provate la vostra festa'};
function vVisite(){
  let d = {v: [], e: []}; try { d = JSON.parse(localStorage.getItem(K_VIS)) || d; } catch {}
  const ora = Date.now(), g = 864e5, oggi = new Date().setHours(0, 0, 0, 0);
  const v = d.v, e = d.e, sett = v.filter(x => x.t > ora - 7 * g);
  const conta = (l, f) => { const m = {}; l.forEach(x => { const k = f(x); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const fonti = conta(v, x => x.fonte), str = conta(e.filter(x => x.tipo === 'apre'), x => NOMI_STR[x.dett] || null).slice(0, 12);
  const sess = t => new Set(e.filter(t).map(x => x.s));
  const tutte = new Set(v.map(x => x.s)), str1 = sess(x => x.tipo === 'apre' || ['moodboard', 'anteprima', 'meteo', 'invito', 'palloncini_foto'].includes(x.tipo)), calc = sess(x => x.tipo === 'calcolatore'), contatto = sess(x => ['preventivo', 'whatsapp', 'telefono'].includes(x.tipo)), caffe = sess(x => x.tipo === 'caffe');
  const imb = [['Visite', tutte.size], ['Hanno aperto uno strumento', [...str1].filter(s => tutte.has(s)).length], ['Hanno usato il calcolatore', [...calc].filter(s => tutte.has(s)).length], ['Ci hanno scritto o chiamato', [...contatto].filter(s => tutte.has(s)).length], ['Hanno prenotato il caffè', [...caffe].filter(s => tutte.has(s)).length]];
  const max = Math.max(1, imb[0][1]);
  const giorni = Array.from({length: 14}, (_, i) => { const da = oggi - (13 - i) * g; return [new Date(da), v.filter(x => x.t >= da && x.t < da + g).length]; });
  const mg = Math.max(1, ...giorni.map(x => x[1]));
  const lista = l => l.length ? `<ul class="lista">${l.map(([k, n]) => `<li><span>${esc(k)}</span><time>${n}</time></li>`).join('')}</ul>` : '<p class="vuoto">Ancora nessun dato.</p>';
  return `<p class="nota" style="margin-top:0">Chi arriva sul sito, da dove viene e cosa guarda. Senza cookie e senza dati personali. Per ora conta solo le visite fatte da questo dispositivo: il contatore di tutti i visitatori si accende con il collegamento online.</p>
  ${kpi([[v.filter(x => x.t >= oggi).length, 'Visite oggi'], [sett.length, 'Ultimi 7 giorni'], [v.length, 'In tutto'], [v.length ? Math.round(v.filter(x => x.tel).length / v.length * 100) + '%' : '—', 'Da telefono']])}
  <div class="colonne due">
    <div class="riquadro"><h3>Ultimi 14 giorni</h3><div style="display:flex;align-items:flex-end;gap:4px;height:120px;margin-top:10px" role="img" aria-label="Visite per giorno">${giorni.map(([dt, n]) => `<div title="${dt.toLocaleDateString('it-IT')}: ${n}" style="flex:1;background:var(--oro);border-radius:3px 3px 0 0;height:${Math.max(2, n / mg * 100)}%"></div>`).join('')}</div><p class="nota">${giorni[0][0].toLocaleDateString('it-IT', {day: 'numeric', month: 'short'})} – oggi</p></div>
    <div class="riquadro"><h3>Il percorso di chi arriva</h3>${imb.map(([t, n]) => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:14.5px"><span>${t}</span><b>${n}</b></div><div style="height:8px;background:#eee8dc;border-radius:4px"><div style="height:100%;width:${n / max * 100}%;background:var(--smeraldo, #0F5A47);border-radius:4px"></div></div></div>`).join('')}</div>
    <div class="riquadro"><h3>Da dove arrivano</h3>${lista(fonti)}</div>
    <div class="riquadro"><h3>Gli strumenti più aperti</h3>${lista(str)}</div>
  </div>
  <div style="margin-top:14px"><button type="button" class="btn btn-linea" data-az="azzeraVisite">Azzera il contatore di questo dispositivo</button></div>`;
}
