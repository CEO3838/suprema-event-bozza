/* Sottoschede e filtri delle pagine pacchetti */
(() => {
  const schede = document.querySelector('.schede-pk[role=tablist]');
  if (schede) {
    const tab = [...schede.querySelectorAll('[role=tab]')];
    const apri = (b, fuoco) => {
      tab.forEach(t => { const su = t === b; t.setAttribute('aria-selected', su); t.tabIndex = su ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !su; });
      if (fuoco) b.focus();
      history.replaceState(null, '', '#' + b.getAttribute('aria-controls').slice(2));
    };
    schede.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) apri(b); });
    schede.addEventListener('keydown', e => {
      const i = tab.indexOf(document.activeElement); if (i < 0) return;
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); apri(tab[(i + d + tab.length) % tab.length], true); }
    });
    const h = location.hash.slice(1), t0 = tab.find(t => t.getAttribute('aria-controls') === 's-' + h);
    if (t0) apri(t0);
  }
  const filtri = document.getElementById('filtri');
  if (filtri) filtri.addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
    filtri.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('#griglia .pk').forEach(a => a.hidden = s !== 'tutti' && !a.dataset.cat.split(' ').includes(s));
  });
  const sm = document.querySelector('.sottomenu [aria-current]');
  if (sm) sm.scrollIntoView({block: 'nearest', inline: 'center'});
})();
