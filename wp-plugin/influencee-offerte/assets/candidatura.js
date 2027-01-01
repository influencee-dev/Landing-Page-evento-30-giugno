/* Influencee Offerte 1.6 · modulo di candidatura: quattro passi, controlli uguali al server, invio a
   /wp-json/influencee-offerte/v1/candidatura. Il lead lo legge anche tandem (data-tandem). Eventi GA4 con inftTrack. */
(function () {
  var cfg = window.INFO || {};
  var track = window.inftTrack || function () {};
  var f = document.getElementById('lead-form-candidatura');
  if (!f) return;
  var steps = [].slice.call(f.querySelectorAll('[data-step]'));
  var dots = [].slice.call(f.querySelectorAll('.info-steps li'));
  var bar = f.querySelector('.infn-progress span');
  var prev = f.querySelector('[data-prev]'), next = f.querySelector('[data-next]'), submit = f.querySelector('[data-submit]');
  var err = f.querySelector('[data-err]');
  var mod = f.dataset.modalita;
  var cur = 0, iniziato = false;

  function val(n) { var el = f.elements[n]; if (!el) return ''; if (el.length && !el.tagName) { for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value; return ''; } return el.type === 'checkbox' ? (el.checked ? el.value : '') : el.value.trim(); }
  function canali() { return [].slice.call(f.querySelectorAll('input[name=canali]:checked')).map(function (x) { return x.value; }); }
  function numero(v) {
    v = String(v || '').toLowerCase().replace(/\s/g, ''); if (!v) return null;
    var m = 1; if (/(k|mila)$/.test(v)) { m = 1e3; v = v.replace(/(k|mila)$/, ''); } else if (/(m|mln|mio)$/.test(v)) { m = 1e6; v = v.replace(/(m|mln|mio)$/, ''); }
    v = m > 1 ? v.replace(',', '.') : v.replace(/\./g, '').replace(',', '.');
    return isFinite(v) && v !== '' ? Math.round(parseFloat(v) * m) : null;
  }
  function eta(d) { if (!d) return null; var n = new Date(d), o = new Date(); var a = o.getFullYear() - n.getFullYear(); if (o.getMonth() < n.getMonth() || (o.getMonth() === n.getMonth() && o.getDate() < n.getDate())) a--; return a; }

  function pulisci() { err.hidden = true; [].slice.call(f.querySelectorAll('[aria-invalid]')).forEach(function (x) { x.removeAttribute('aria-invalid'); }); [].slice.call(f.querySelectorAll('.err')).forEach(function (x) { x.classList.remove('err'); }); }
  function errore(campo, testo) {
    err.textContent = testo; err.hidden = false;
    var el = f.elements[campo] && (f.elements[campo].length && !f.elements[campo].tagName ? f.elements[campo][0] : f.elements[campo]);
    var box = f.querySelector('[data-campo="' + campo + '"]');
    if (box) box.classList.add('err');
    if (el) { el.setAttribute('aria-invalid', 'true'); var s = el.closest('[data-step]'); if (s) vai(steps.indexOf(s)); el.focus({ preventScroll: true }); (box || el).scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    return false;
  }

  /* controlli per passo, gli stessi del server */
  function controlla(i) {
    pulisci();
    if (i === 0) {
      if (!val('nome')) return errore('nome', 'Scrivi il nome.');
      if (!val('cognome')) return errore('cognome', 'Scrivi il cognome.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email'))) return errore('email', 'Indica un’email valida.');
      if (val('telefono').replace(/\D/g, '').length < 8) return errore('telefono', 'Indica un numero di telefono (anche WhatsApp).');
      if (!val('citta')) return errore('citta', 'Indica la città in cui vivi.');
      var a = eta(val('data_nascita'));
      if (a === null) return errore('data_nascita', 'Indica la data di nascita.');
      if (a < 18) return errore('data_nascita', 'Per candidarti devi essere maggiorenne.');
      var c = canali();
      if (!c.length) return errore('canali', 'Scegli almeno un canale.');
      if (c.indexOf('instagram') > -1 && (!val('ig') || numero(val('ig_follower')) === null)) return errore(val('ig') ? 'ig_follower' : 'ig', 'Scrivi username e follower di Instagram (solo il numero).');
      if (c.indexOf('tiktok') > -1 && (!val('tt') || numero(val('tt_follower')) === null)) return errore(val('tt') ? 'tt_follower' : 'tt', 'Scrivi username e follower di TikTok (solo il numero).');
      if (c.indexOf('youtube') > -1 && (!val('yt') || numero(val('yt_iscritti')) === null)) return errore(val('yt') ? 'yt_iscritti' : 'yt', 'Scrivi link e iscritti del canale YouTube.');
      if (!val('categoria')) return errore('categoria', 'Scegli la categoria principale.');
      if (!val('pubblico_italia')) return errore('pubblico_italia', 'Rispondi alle tre domande sul tuo pubblico.');
      if (!val('pubblico_eta')) return errore('pubblico_eta', 'Rispondi alle tre domande sul tuo pubblico.');
      if (!val('pubblico_genere')) return errore('pubblico_genere', 'Rispondi alle tre domande sul tuo pubblico.');
    }
    if (i === 1) {
      var prezzi = ['prezzo_reel', 'prezzo_stories', 'prezzo_post', 'prezzo_ugc', 'prezzo_diritti'];
      for (var k = 0; k < prezzi.length; k++) if (val(prezzi[k]) && numero(val(prezzi[k])) === null) return errore(prezzi[k], 'Scrivi solo il numero in euro, senza «+ IVA».');
      if (mod === 'preventivo' && numero(val('prezzo_reel')) === null && numero(val('prezzo_post')) === null) return errore('prezzo_reel', 'Indica almeno il prezzo di un reel o di un post.');
      if (!val('fatturazione')) return errore('fatturazione', 'Indica come fatturi.');
    }
    if (i === 2) {
      if (f.elements.accetta && !val('accetta')) return errore('accetta', 'Dicci se accetti le condizioni dell’offerta.');
      if (val('accetta') === 'controproposta' && !numero(val('controproposta'))) return errore('controproposta', 'Scrivi la tua controproposta in euro.');
      if (f.elements.periodo_ok && !val('periodo_ok')) return errore('periodo_ok', 'Dicci se sei disponibile nel periodo indicato.');
      if (!val('settore')) return errore('settore', 'Dicci se hai già lavorato con brand di questo settore.');
      if (!val('esclusive')) return errore('esclusive', 'Dicci se hai esclusive in corso.');
      if (f.elements.risposta_1 && !val('risposta_1')) return errore('risposta_1', 'Rispondi alla domanda del brand.');
      if (f.elements.risposta_2 && !val('risposta_2')) return errore('risposta_2', 'Rispondi alla domanda del brand.');
      if (f.elements.approvazione && !val('approvazione')) return errore('approvazione', 'Per questa offerta serve accettare l’approvazione dei contenuti e il #adv.');
    }
    if (i === 3 && !val('consenso_privacy')) return errore('consenso_privacy', 'Per candidarti serve il consenso al trattamento dei dati.');
    return true;
  }

  function vai(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (s, j) { s.hidden = j !== cur; });
    dots.forEach(function (d, j) { if (j === cur) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); d.classList.toggle('ok', j < cur); });
    bar.style.width = ((cur + 1) / steps.length * 100) + '%';
    prev.hidden = cur === 0; next.hidden = cur === steps.length - 1; submit.hidden = cur !== steps.length - 1;
  }
  next.addEventListener('click', function () {
    if (!controlla(cur)) return;
    if (!iniziato) { iniziato = true; track('form_start', { form_name: 'candidatura_creator' }); }
    vai(cur + 1); f.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  prev.addEventListener('click', function () { pulisci(); vai(cur - 1); });

  /* campi che compaiono a seconda delle risposte */
  function aggiorna() {
    var c = canali();
    [].slice.call(f.querySelectorAll('[data-canale]')).forEach(function (r) { r.hidden = c.indexOf(r.dataset.canale) < 0; });
    var cp = f.querySelector('[data-controproposta]'); if (cp) cp.hidden = val('accetta') !== 'controproposta';
    [].slice.call(f.querySelectorAll('[data-se]')).forEach(function (r) { r.hidden = val(r.dataset.se) !== 'si'; });
  }
  f.addEventListener('change', aggiorna);

  function dati() {
    var d = { offerta: f.dataset.offerta, canali: canali() };
    [].slice.call(f.elements).forEach(function (el) {
      if (!el.name || el.name === 'canali' || el.type === 'button' || el.type === 'submit') return;
      if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; return; }
      d[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return d;
  }

  /* tandem ha già letto il modulo (ascolta in fase di cattura); qui niente ricarica */
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    for (var i = 0; i < steps.length; i++) if (!controlla(i)) return;
    submit.disabled = true; submit.dataset.t = submit.textContent; submit.textContent = 'Invio in corso…';
    fetch(cfg.invio, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dati()), credentials: 'omit' })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        if (!j.ok) { var k = j.campi ? Object.keys(j.campi)[0] : ''; return k ? errore(k, j.campi[k]) : (err.textContent = j.errore || 'Qualcosa non ha funzionato: riprova tra poco.', err.hidden = false); }
        track('form_submit', { form_name: 'candidatura_creator', cta_location: 'candidatura', marketing_consent: val('consenso_newsletter') ? 'si' : 'no' });
        var done = f.querySelector('[data-done]');
        if (j.aggiornata) done.querySelector('[data-done-txt]').textContent = 'Abbiamo aggiornato la tua candidatura con i dati nuovi. Ti abbiamo scritto una conferma per email.';
        [].slice.call(f.children).forEach(function (el) { if (el !== done) el.hidden = true; });
        done.hidden = false; done.scrollIntoView({ block: 'center', behavior: 'smooth' });
      })
      .catch(function () { err.textContent = 'Connessione assente: riprova tra poco.'; err.hidden = false; })
      .then(function () { submit.disabled = false; if (submit.dataset.t) submit.textContent = submit.dataset.t; });
  });

  /* chi torna: link via email che precompila i passi 1 e 2 */
  var rit = document.querySelector('[data-ritorno]');
  if (rit) rit.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = rit.querySelector('[data-ritorno-msg]'), em = rit.querySelector('input').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = 'Scrivi un’email valida.'; msg.hidden = false; return; }
    fetch(cfg.ritorno, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, offerta: f.dataset.offerta }), credentials: 'omit' })
      .then(function (r) { return r.json(); }).then(function (j) { msg.textContent = j.messaggio || j.errore || ''; msg.hidden = false; })
      .catch(function () { msg.textContent = 'Connessione assente: riprova tra poco.'; msg.hidden = false; });
  });
  var t = /[?&]ritorno=([A-Za-z0-9_.-]+)/.exec(location.search);
  /* 1.6: dal link personale della DEM (?c=…) i dati li dà l'app, senza email né telefono */
  var c = /[?&]c=([^&#]+)/.exec(location.search);
  var chiesta = t ? { t: t[1] } : (c ? { c: decodeURIComponent(c[1]) } : null);
  if (chiesta) {
    try { history.replaceState(null, '', location.pathname + '#candidati'); } catch (x) { /* resta */ }
    fetch(cfg.profilo, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(chiesta), credentials: 'omit' })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j.ok) { err.textContent = j.errore || 'Il link è scaduto.'; err.hidden = false; return; }
        var d = j.dati || {};
        Object.keys(d).forEach(function (k) {
          var v = d[k]; if (v === null || v === undefined) return;
          if (k === 'canali') { [].slice.call(f.querySelectorAll('input[name=canali]')).forEach(function (x) { x.checked = v.indexOf(x.value) > -1; }); return; }
          if (k === 'contenuti') v = v.join('\n');
          var el = f.elements[k]; if (!el) return;
          if (el.length && !el.tagName) { [].slice.call(el).forEach(function (x) { x.checked = x.value === v; }); return; }
          if (el.type !== 'checkbox') el.value = (k === 'ig' || k === 'tt') && v ? '@' + v : (k === 'er' ? String(v).replace('.', ',') : String(v));
        });
        aggiorna();
        var note = document.createElement('p'); note.className = 'inf-hint'; note.textContent = c && !t ? 'Abbiamo riempito i campi che conosciamo: controllali. Email e telefono scrivili tu.' : 'Abbiamo compilato i tuoi dati dall’ultima candidatura: controlla che siano ancora giusti.';
        steps[0].insertBefore(note, steps[0].children[1]);
        f.scrollIntoView({ block: 'start' });
      });
  }

  aggiorna(); vai(0);
})();
