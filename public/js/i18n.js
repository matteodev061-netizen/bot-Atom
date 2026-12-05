// Langue du site (français par défaut, anglais en option). Le choix est gardé dans ce navigateur (clé kairo.lang) ;
// sans choix, le français est utilisé si le navigateur est en français, l'anglais sinon.
// Principe : les pages sont écrites en français. En anglais, chaque texte est remplacé d'après le dictionnaire
// window.kairoDico (js/i18n-en.js), texte par texte, et les textes ajoutés plus tard par du JavaScript sont
// traduits au passage. Les pages marquées <body data-i18n> sont traduites en entier ; les autres seulement
// pour leurs éléments communs (menu, pied de page, cookies, bandeaux).
(function () {
  var CLE = 'kairo.lang';
  var SAUTER = /^(SCRIPT|STYLE|SVG|CODE|KBD|NOSCRIPT|TEXTAREA|PRE)$/;
  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
  var COMMUN = '.site-header, .site-footer, .er-mini-footer, .ck, .site-banner, .maint-bar, .sj-overlay';

  function detecter() {
    try { var v = localStorage.getItem(CLE); if (v === 'fr' || v === 'en') return v; } catch (e) { /* stockage bloqué */ }
    return /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en';
  }
  var lang = detecter();
  document.documentElement.lang = lang;

  var dico = window.kairoDico || {};
  var regles = (window.kairoRegles || []).map(function (r) { return [new RegExp(r[0]), r[1]]; });
  var memoire = new WeakMap();   // nœud ou élément -> { original, traduit } (ou une table par attribut)
  var observateur = null;
  var pageEntiere = !!document.body && document.body.hasAttribute('data-i18n');

  function norme(s) { return s.replace(/\s+/g, ' ').trim(); }
  // Clés du dictionnaire écrites avec des espaces en bord ou doubles : on les retrouve aussi sous leur forme normalisée.
  var dicoN = {};
  Object.keys(dico).forEach(function (cle) { var n = norme(cle); if (n !== cle && !Object.prototype.hasOwnProperty.call(dico, n)) dicoN[n] = dico[cle]; });
  function chercher(fr) {
    var k = norme(fr);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(dico, k)) return dico[k];
    if (Object.prototype.hasOwnProperty.call(dicoN, k)) return dicoN[k];
    for (var i = 0; i < regles.length; i++) if (regles[i][0].test(k)) return k.replace(regles[i][0], regles[i][1]);
    return null;
  }
  // Texte avec variables : kairoT('Retour prévu {date}', { date: '…' }), pour les phrases construites en JavaScript.
  function T(fr, vars) {
    var t = fr;
    if (lang === 'en' && Object.prototype.hasOwnProperty.call(dico, fr)) t = dico[fr];
    return vars ? t.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; }) : t;
  }

  function dansPerimetre(noeud) {
    var el = noeud.nodeType === 1 ? noeud : noeud.parentElement;
    if (!el) return false;
    for (var p = el; p; p = p.parentElement) {
      if (SAUTER.test(p.tagName.toUpperCase()) || p.hasAttribute('data-no-i18n')) return false;
    }
    return pageEntiere || !!el.closest(COMMUN);
  }

  function texte(n) {
    var m = memoire.get(n), actuel = n.nodeValue;
    if (m && actuel !== m.traduit && actuel !== m.original) m = null;   // le texte a été réécrit par la page
    if (lang === 'en') {
      var original = m ? m.original : actuel;
      var en = chercher(original);
      if (en === null) { if (m && actuel === m.traduit) n.nodeValue = m.original; memoire.delete(n); return; }
      var nv = original.match(/^\s*/)[0] + en + original.match(/\s*$/)[0];
      memoire.set(n, { original: original, traduit: nv });
      if (actuel !== nv) n.nodeValue = nv;
    } else if (m) {
      if (actuel !== m.original) n.nodeValue = m.original;
      memoire.delete(n);
    }
  }
  function attribut(el, a) {
    var table = memoire.get(el) || {}, m = table[a], actuel = el.getAttribute(a);
    if (actuel === null) return;
    if (m && actuel !== m.traduit && actuel !== m.original) m = null;
    if (lang === 'en') {
      var original = m ? m.original : actuel, en = chercher(original);
      if (en === null) return;
      table[a] = { original: original, traduit: en }; memoire.set(el, table);
      if (actuel !== en) el.setAttribute(a, en);
    } else if (m) {
      if (actuel !== m.original) el.setAttribute(a, m.original);
      delete table[a];
    }
  }
  function parcourir(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { if (dansPerimetre(racine)) texte(racine); return; }
    if (racine.nodeType !== 1 || !dansPerimetre(racine)) return;
    var w = document.createTreeWalker(racine, 1 | 4, null);
    var n = racine;
    do {
      if (n.nodeType === 3) { if (dansPerimetre(n)) texte(n); }
      else if (n.nodeType === 1 && !SAUTER.test(n.tagName.toUpperCase())) ATTRS.forEach(function (a) { if (n.hasAttribute(a) && dansPerimetre(n)) attribut(n, a); });
    } while ((n = w.nextNode()));
  }
  function entete() {
    // Titre de l'onglet et métadonnées : seulement sur les pages traduites en entier.
    if (!pageEntiere) return;
    var t = norme(document.title);
    var m = memoire.get(document);
    if (m && document.title !== m.traduit && document.title !== m.original) m = null;
    if (lang === 'en') {
      var o = m ? m.original : document.title, en = chercher(o);
      if (en !== null) { memoire.set(document, { original: o, traduit: en }); document.title = en; }
    } else if (m) { document.title = m.original; memoire.delete(document); }
    document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]').forEach(function (el) { attribut(el, 'content'); });
    return t;
  }

  function appliquer() {
    entete();
    (pageEntiere ? [document.body] : Array.prototype.slice.call(document.querySelectorAll(COMMUN))).forEach(parcourir);
    if (observateur) observateur.disconnect();
    if (lang === 'en' && 'MutationObserver' in window) {
      if (!observateur) {
        observateur = new MutationObserver(function (liste) {
          liste.forEach(function (r) {
            if (r.type === 'characterData') parcourir(r.target);
            else if (r.type === 'attributes') { if (dansPerimetre(r.target)) attribut(r.target, r.attributeName); }
            else r.addedNodes.forEach(parcourir);
          });
        });
      }
      observateur.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
  }

  // --- Sélecteur FR / EN dans le pied de page ---
  function selecteur() {
    var cible = document.querySelector('.footer-bottom') || document.querySelector('.er-mini-footer .container');
    if (!cible || cible.querySelector('.lang-switch')) return;
    var d = document.createElement('div');
    d.className = 'lang-switch'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Langue / Language');
    d.setAttribute('data-no-i18n', '');
    [['fr', 'Français'], ['en', 'English']].forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.lang = l[0]; b.textContent = l[1]; b.lang = l[0];
      b.addEventListener('click', function () { window.kairoLang.regler(l[0]); });
      d.appendChild(b);
    });
    cible.appendChild(d);
    marquer();
  }
  function marquer() {
    document.querySelectorAll('.lang-switch button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
  }

  window.kairoLang = {
    lire: function () { return lang; },
    regler: function (l) {
      if (l !== 'fr' && l !== 'en') return;
      try { localStorage.setItem(CLE, l); } catch (e) { /* stockage bloqué : le choix vaut pour cette page */ }
      lang = l;
      document.documentElement.lang = l;
      appliquer(); marquer();
      document.dispatchEvent(new CustomEvent('kairo:lang', { detail: l }));
      // Pages dont le contenu est fabriqué par des scripts (dates, listes) : on les relit dans la nouvelle langue.
      if (document.body.hasAttribute('data-reload')) location.reload();
    },
  };
  window.kairoT = T;
  // Langue des dates et des nombres formatés par les scripts des pages.
  window.kairoLocale = function () { return lang === 'en' ? 'en-GB' : 'fr-FR'; };

  function demarrer() {
    pageEntiere = document.body.hasAttribute('data-i18n');
    selecteur();
    if (lang === 'en') appliquer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
