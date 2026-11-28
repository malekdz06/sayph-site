/* Sayph · Démarrer un projet
   Chargé en script classique AVANT assets/system.js (module) : il prépare les onglets (offre choisie par
   #site, #logiciel, #agent ou ?offre=) et passe chaque formulaire en trois étapes. Il valide une étape avant
   la suivante, et toutes les étapes avant l'envoi ; l'envoi lui-même reste celui de system.js (FormSubmit
   par fetch, data-sent seulement après une vraie réponse). Les réponses sont gardées dans ce navigateur
   (localStorage) jusqu'à l'envoi réussi : une sortie ou un échec ne fait rien perdre. Sans script, les trois
   formulaires et toutes leurs questions restent visibles et s'envoient en POST classique. */
(function () {
  'use strict';
  var root = document.querySelector('[data-demarrer]');
  if (!root) return;

  var WA = 'https://wa.me/213549013859?text=';
  var waText = {
    site: 'Bonjour Sayph, SAYPH : je veux un site web.',
    logiciel: 'Bonjour Sayph, SAYPH : je veux un logiciel de gestion.',
    agent: 'Bonjour Sayph, SAYPH : je veux un agent IA pour répondre à mes clients.'
  };
  var alias = { site: 'site', 'site-web': 'site', 'sites-web': 'site', logiciel: 'logiciel', logiciels: 'logiciel',
    agent: 'agent', 'agent-ia': 'agent', 'agents-ia': 'agent' };

  /* ------------------------------------------------------------ l'offre */
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"][data-offre]'));
  var fromUrl = function () {
    var h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    var q = (new URLSearchParams(location.search).get('offre') || '').toLowerCase();
    return alias[h] || alias[q] || null;
  };
  var wanted = fromUrl();
  if (wanted) tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.offre === wanted)); });

  var waLink = root.querySelector('[data-wa]');
  var setWa = function (offre) { if (waLink && waText[offre]) waLink.href = WA + encodeURIComponent(waText[offre]); };
  setWa(wanted || 'site');

  var touched = false;
  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) { e.preventDefault(); touched = true; });
    t.addEventListener('keydown', function () { touched = true; });
    // system.js change aria-selected (clic ou flèches) : l'adresse et le lien WhatsApp suivent
    new MutationObserver(function () {
      if (t.getAttribute('aria-selected') !== 'true') return;
      setWa(t.dataset.offre);
      if (touched && history.replaceState) history.replaceState(null, '', '#' + t.dataset.offre);
    }).observe(t, { attributes: true, attributeFilter: ['aria-selected'] });
  });
  window.addEventListener('hashchange', function () {
    var w = fromUrl();
    var t = tabs.filter(function (x) { return x.dataset.offre === w; })[0];
    if (t && t.getAttribute('aria-selected') !== 'true') t.click();
  });
  // arrivé par une ancre d'offre : on montre le choix des offres, pas le milieu du formulaire
  if (location.hash && wanted) {
    window.addEventListener('load', function () {
      var choix = document.getElementById('choix');
      if (choix) setTimeout(function () { choix.scrollIntoView({ block: 'start' }); }, 0);
    });
  }

  /* ------------------------------------------------------------ les formulaires */
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage refusé : rien */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* rien */ } }
  };
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };

  [].slice.call(root.querySelectorAll('form[data-steps]')).forEach(function (form) {
    var key = 'sayph-demarrer-' + form.dataset.offre;
    var steps = [].slice.call(form.querySelectorAll('.cv-step'));
    var progress = form.querySelector('[data-progress]');
    var bar = progress && progress.querySelector('.cv-progress__bar span');
    var ptext = form.querySelector('[data-progress-text]');
    var back = form.querySelector('[data-back]');
    var next = form.querySelector('[data-next]');
    var submit = form.querySelector('[data-submit]');
    var status = form.querySelector('[data-form-status]');
    var fallback = form.querySelector('[data-fallback]');
    var done = form.querySelector('[data-done]');
    var again = form.querySelector('[data-again]');
    var nav = form.querySelector('[data-stepnav]');
    var cur = 0;

    form.classList.add('is-stepped');
    if (progress) progress.hidden = false;

    /* une question à plusieurs choix part en une seule ligne (« Stock, Livraisons ») :
       les cases perdent leur nom, un champ caché porte la liste */
    [].slice.call(form.querySelectorAll('fieldset[data-group]')).forEach(function (fs) {
      var boxes = [].slice.call(fs.querySelectorAll('input[type="checkbox"]'));
      if (!boxes.length) return;
      var hidden = document.createElement('input');
      hidden.type = 'hidden'; hidden.name = fs.dataset.group;
      fs.appendChild(hidden);
      boxes.forEach(function (b) { b.removeAttribute('name'); });
      var sync = function () { hidden.value = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }).join(', '); };
      fs.addEventListener('change', sync);
      fs._sync = sync;
    });

    /* répondre par e-mail rend l'e-mail obligatoire */
    var mail = form.querySelector('input[type="email"]');
    var mailOpt = form.querySelector('[data-mail-opt]');
    var replyByMail = function () {
      var r = form.querySelector('input[data-reply]:checked');
      var need = !!(r && r.value === 'E-mail');
      if (mail) mail.required = need;
      if (mailOpt) mailOpt.textContent = need ? 'pour vous répondre' : 'facultatif';
      if (!need && mail && mail.getAttribute('aria-invalid') === 'true' && mail.checkValidity()) clearField(mail);
    };

    /* ---- le brouillon */
    var saveable = function () {
      return [].slice.call(form.elements).filter(function (el) {
        return el.matches('input, textarea, select') && !/^(hidden|submit|button)$/.test(el.type) && el.name !== '_honey';
      });
    };
    var save = function () {
      var data = saveable().map(function (el) { return /^(checkbox|radio)$/.test(el.type) ? el.checked : el.value; });
      store.set(key, data);
    };
    var restore = function () {
      var data = store.get(key);
      if (!Array.isArray(data)) return;
      saveable().forEach(function (el, i) {
        if (!(i in data)) return;
        if (/^(checkbox|radio)$/.test(el.type)) el.checked = !!data[i];
        else if (typeof data[i] === 'string') el.value = data[i].slice(0, el.maxLength > 0 ? el.maxLength : 4000);
      });
    };
    restore();
    [].slice.call(form.querySelectorAll('fieldset[data-group]')).forEach(function (fs) { if (fs._sync) fs._sync(); });
    replyByMail();
    form.addEventListener('input', save);
    form.addEventListener('change', function (e) {
      save();
      if (e.target.matches('input[data-reply]')) replyByMail();
      var fs = e.target.closest('fieldset.cv-q[data-required]');
      if (fs && fs.getAttribute('aria-invalid') === 'true') checkGroup(fs);
    });

    /* ---- la validation (même présentation que system.js : bordure, raison sous la question) */
    var errOf = function (el) {
      var ids = (el.getAttribute('aria-describedby') || '').split(/\s+/);
      for (var i = 0; i < ids.length; i++) {
        var e = ids[i] && document.getElementById(ids[i]);
        if (e && e.classList.contains('field__error')) return e;
      }
      return null;
    };
    var clearField = function (el) { el.removeAttribute('aria-invalid'); var e = errOf(el); if (e) e.hidden = true; };
    var checkField = function (el) {
      if (el.checkValidity()) { clearField(el); return true; }
      el.setAttribute('aria-invalid', 'true');
      var e = errOf(el);
      if (e) { if (!e.textContent.trim()) e.textContent = el.validationMessage; e.hidden = false; }
      return false;
    };
    var checkGroup = function (fs) {
      var ok = !!fs.querySelector('input:checked');
      var e = errOf(fs);
      if (ok) { fs.removeAttribute('aria-invalid'); if (e) e.hidden = true; }
      else { fs.setAttribute('aria-invalid', 'true'); if (e) e.hidden = false; }
      return ok;
    };
    var checkStep = function (step) {
      var bad = [];
      [].slice.call(step.querySelectorAll('input, textarea, select')).forEach(function (el) {
        if (/^(hidden|checkbox|radio|submit|button)$/.test(el.type) || el.name === '_honey') return;
        if (!checkField(el)) bad.push(el);
      });
      [].slice.call(step.querySelectorAll('fieldset.cv-q[data-required]')).forEach(function (fs) {
        if (!checkGroup(fs)) bad.push(fs.querySelector('input'));
      });
      // dans l'ordre de la page, pour donner le focus à la première
      return bad.sort(function (a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; });
    };
    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el.getAttribute && el.getAttribute('aria-invalid') === 'true' && !/^(checkbox|radio)$/.test(el.type)) checkField(el);
    });

    var say = function (text, state) {
      if (!status) return;
      status.textContent = text || '';
      if (state) status.dataset.state = state; else delete status.dataset.state;
    };
    var missing = function (n) {
      return n === 1 ? 'Une réponse manque : elle est indiquée sous la question.'
        : n + ' réponses manquent : elles sont indiquées sous chaque question.';
    };

    /* ---- les étapes */
    var bringIntoView = function () {
      var top = form.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        window.scrollTo({ top: window.scrollY + top - 96, behavior: reduced() ? 'auto' : 'smooth' });
      }
    };
    var show = function (i, focus) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== cur; });
      var last = cur === steps.length - 1;
      if (back) back.hidden = cur === 0;
      if (next) next.hidden = last;
      if (submit) submit.hidden = !last;
      if (bar) bar.style.width = ((cur + 1) / steps.length * 100) + '%';
      if (ptext) ptext.textContent = 'Étape ' + (cur + 1) + ' sur ' + steps.length + ' · ' + (steps[cur].dataset.title || '');
      if (focus) {
        bringIntoView();
        var h = steps[cur].querySelector('.cv-step__h');
        if (h) h.focus({ preventScroll: true });
      }
    };
    var goNext = function () {
      var bad = checkStep(steps[cur]);
      if (bad.length) { say(missing(bad.length), 'err'); bad[0].focus(); return; }
      say('');
      show(cur + 1, true);
    };
    if (next) next.addEventListener('click', goNext);
    if (back) back.addEventListener('click', function () { say(''); show(cur - 1, true); });

    /* avant system.js : Entrée dans une étape = Continuer ; à l'envoi, toutes les étapes sont vérifiées */
    form.addEventListener('submit', function (e) {
      if (form.querySelector('input[name="_honey"]').value) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (cur < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); goNext(); return; }
      for (var i = 0; i < steps.length; i++) {
        var bad = checkStep(steps[i]);
        if (bad.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          if (i !== cur) show(i, false);
          say(missing(bad.length), 'err');
          bad[0].focus();
          return;
        }
      }
      if (fallback) fallback.hidden = true;
    });

    /* ---- l'état d'envoi : system.js écrit dans la ligne de statut ; on y lit l'échec */
    if (status) new MutationObserver(function () {
      var t = status.textContent.trim();
      if (t === (form.dataset.failed || '').trim()) { status.dataset.state = 'err'; if (fallback) fallback.hidden = false; }
      else if (t === (form.dataset.sending || '').trim()) status.dataset.state = 'busy';
      else if (t === (form.dataset.sent || '').trim()) status.dataset.state = 'ok';
      else if (!t) delete status.dataset.state;
    }).observe(status, { childList: true, characterData: true, subtree: true });

    /* system.js ne vide le formulaire qu'après un envoi réussi : c'est le signal de la réussite */
    form.addEventListener('reset', function () {
      store.del(key);
      setTimeout(function () {
        [].slice.call(form.querySelectorAll('fieldset[data-group]')).forEach(function (fs) { if (fs._sync) fs._sync(); });
        replyByMail();
        form.classList.add('is-done');
        steps.forEach(function (s) { s.hidden = true; });
        if (progress) progress.hidden = true;
        if (nav) nav.hidden = true;
        if (fallback) fallback.hidden = true;
        if (done) { done.hidden = false; done.focus({ preventScroll: true }); bringIntoView(); }
      }, 0);
    });
    if (again) again.addEventListener('click', function () {
      form.classList.remove('is-done');
      if (done) done.hidden = true;
      if (progress) progress.hidden = false;
      if (nav) nav.hidden = false;
      say('');
      show(0, true);
    });

    show(0, false);
  });
})();
