/* Influencee Talent · Centri media 1.0 — la selezione nel browser (anche prima di iscriversi), i segnali per l'app. */
(function () {
  var cfg = window.ITCM || {};
  var CHIAVE = 'itcm_selezione';
  function leggi() { try { return JSON.parse(localStorage.getItem(CHIAVE) || '[]'); } catch (e) { return []; } }
  function scrivi(v) { try { localStorage.setItem(CHIAVE, JSON.stringify(v)); } catch (e) { /* niente */ } }
  function segnale(azione, dati) {
    if (!cfg.dentro) return;
    var f = new FormData(); f.append('action', azione); f.append('_ajax_nonce', cfg.nonce);
    Object.keys(dati || {}).forEach(function (k) { f.append(k, dati[k]); });
    fetch(cfg.ajax, { method: 'POST', body: f, credentials: 'same-origin' });
  }
  function disegna() {
    var sel = leggi();
    [].slice.call(document.querySelectorAll('[data-itcm-lista]')).forEach(function (ul) {
      ul.innerHTML = '';
      if (!sel.length) { ul.innerHTML = '<li class="itcm-tenue">Nessun creator: aggiungili dal roster.</li>'; return; }
      sel.forEach(function (c) {
        var li = document.createElement('li'); li.textContent = c.nome + ' ';
        var b = document.createElement('button'); b.type = 'button'; b.className = 'itcm-link'; b.textContent = 'togli';
        b.addEventListener('click', function () { scrivi(leggi().filter(function (x) { return x.id !== c.id; })); disegna(); });
        li.appendChild(b); ul.appendChild(li);
      });
    });
    [].slice.call(document.querySelectorAll('[data-itcm-modulo]')).forEach(function (f) {
      [].slice.call(f.querySelectorAll('input[name="creator[]"]')).forEach(function (x) { x.remove(); });
      sel.slice(0, 20).forEach(function (c) { var i = document.createElement('input'); i.type = 'hidden'; i.name = 'creator[]'; i.value = c.id; f.appendChild(i); });
    });
    [].slice.call(document.querySelectorAll('[data-itcm-aggiungi]')).forEach(function (b) {
      var dentro = sel.some(function (x) { return x.id === b.dataset.itcmAggiungi; });
      b.textContent = dentro ? '✓ Nella selezione' : '+ Aggiungi alla selezione';
      b.setAttribute('aria-pressed', dentro ? 'true' : 'false');
    });
    /* 1.2: il numero accanto a «Selezione» nella barra */
    [].slice.call(document.querySelectorAll('[data-itcm-conto]')).forEach(function (n) { n.textContent = sel.length; n.hidden = !sel.length; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-itcm-aggiungi]');
    if (b) {
      var sel = leggi(), id = b.dataset.itcmAggiungi;
      if (!sel.some(function (x) { return x.id === id; })) {
        if (sel.length >= 20) { alert('Al massimo 20 creator per richiesta.'); return; }
        sel.push({ id: id, nome: b.dataset.nome || 'Creator' }); scrivi(sel); segnale('itcm_lista', { creator: id });
      }
      disegna();
    }
    if (e.target.closest('[data-itcm-documento]')) segnale('itcm_documento', {});
    /* 1.2: filtro per categoria nel roster */
    var f = e.target.closest('[data-filtro]');
    if (f) {
      [].slice.call(document.querySelectorAll('[data-filtro]')).forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      [].slice.call(document.querySelectorAll('.cardw[data-cat]')).forEach(function (c) { c.hidden = !!f.dataset.filtro && c.dataset.cat !== f.dataset.filtro; });
    }
  });
  disegna();
})();
