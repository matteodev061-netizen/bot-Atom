// Thème du site : chargé dans le <head> (sans defer) pour éviter un flash de la mauvaise couleur.
// Choix gardé dans ce navigateur uniquement : « sombre » (défaut), « clair » ou « auto » (suit l'appareil).
(function () {
  var CLE = 'kairo.theme';
  function lire() { try { return localStorage.getItem(CLE) || 'sombre'; } catch (e) { return 'sombre'; } }
  // Le choix du visiteur (sombre / clair / auto) est gardé tel quel ; ce qui s'AFFICHE vient de poserTheme : pendant Noël, le thème de fête est TOUJOURS le même, quel que soit ce choix
  // (10/11/2026, « je veux que le thème blanc ne change rien pour le thème de Noël » : le thème clair n'altère pas Noël — avant, Noël sur fond crème « faisait full bug »). Pour retrouver
  // son thème clair, le visiteur coupe Noël dans son profil (Préférences) : son choix est alors appliqué.
  var choixTheme = 'sombre';
  function themeChoisi() {
    var clair = choixTheme === 'clair' || (choixTheme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches);
    return clair ? 'light' : 'dark';
  }
  function poserTheme() { document.documentElement.dataset.theme = saisonCourante === 'noel' ? 'dark' : themeChoisi(); }
  function appliquer(choix) { choixTheme = choix; poserTheme(); }
  window.kairoTheme = {
    lire: lire,
    regler: function (choix) {
      try { localStorage.setItem(CLE, choix); } catch (e) { /* stockage bloqué : le choix vaut pour cette page */ }
      appliquer(choix);
      if (window.kairoTheme.reglerAccent) appliquerAccent();
    },
  };
  // Animations : « normal » (défaut) ou « reduit ». Le réglage de l'appareil (prefers-reduced-motion) est déjà respecté par les feuilles de style.
  function lireMouvement() { try { return localStorage.getItem('kairo.mouvement') || 'normal'; } catch (e) { return 'normal'; } }
  function appliquerMouvement(v) { document.documentElement.dataset.mouvement = v === 'reduit' ? 'reduit' : 'normal'; }
  window.kairoTheme.lireMouvement = lireMouvement;
  window.kairoTheme.reglerMouvement = function (v) {
    try { localStorage.setItem('kairo.mouvement', v); } catch (e) { /* stockage bloqué */ }
    appliquerMouvement(v);
  };
  // Couleur d'accent personnalisée (#rrggbb), gardée dans ce navigateur. Vide = indigo d'origine.
  var CLE_ACCENT = 'kairo.accent';
  function lireAccent() { try { var v = localStorage.getItem(CLE_ACCENT); return /^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : ''; } catch (e) { return ''; } }
  function melange(hex, cible, p) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
    return '#' + c.map(function (v) { return ('0' + Math.round(v + (cible - v) * p).toString(16)).slice(-2); }).join('');
  }
  function appliquerAccent() {
    var st = document.documentElement.style, h = lireAccent();
    ['--accent', '--accent-hover', '--accent-active', '--on-accent'].forEach(function (k) { st.removeProperty(k); });
    if (!h) return;
    var clair = document.documentElement.dataset.theme === 'light';
    var lum = (0.299 * parseInt(h.substr(1, 2), 16) + 0.587 * parseInt(h.substr(3, 2), 16) + 0.114 * parseInt(h.substr(5, 2), 16)) / 255;
    st.setProperty('--accent', h);
    st.setProperty('--accent-hover', clair ? melange(h, 0, 0.14) : melange(h, 255, 0.14));
    st.setProperty('--accent-active', melange(h, 0, 0.14));
    st.setProperty('--on-accent', lum > 0.62 ? '#0d0d0d' : '#ffffff');
  }
  window.kairoTheme.lireAccent = lireAccent;
  window.kairoTheme.reglerAccent = function (hex) {
    try { if (hex) localStorage.setItem(CLE_ACCENT, hex); else localStorage.removeItem(CLE_ACCENT); } catch (e) { /* stockage bloqué */ }
    appliquerAccent();
  };
  // Thème du SITE (« saison »), choisi par l'équipe dans la console admin et valable pour tous les visiteurs : « normal » (le thème de base)
  // ou « noel » (palette rouge et vert + décors en pixel art : css/noel.css et js/noel.js, chargés SEULEMENT en Noël). Il se pose PAR-DESSUS
  // le choix sombre / clair de chaque visiteur : pendant Noël, c'est TOUJOURS le thème de fête (sombre) qui s'affiche, que le visiteur ait choisi sombre, clair ou auto (voir poserTheme).
  // Le dernier thème connu est gardé dans ce navigateur : la page s'affiche d'emblée dans la bonne ambiance, sans flash, puis /api/theme confirme.
  // Une couleur d'accent choisie par le visiteur l'emporte sur celle de Noël.
  var CLE_SAISON = 'kairo.saison', CLE_APERCU = 'kairo.saison.apercu', CLE_NOEL_OFF = 'kairo.noel.off', SAISONS = ['normal', 'noel'];
  var JETON = (function () {
    var m = /[?&]v=([\w.-]{1,40})/.exec((document.currentScript && document.currentScript.src) || '');
    return m ? '?v=' + m[1] : '';
  })();
  // « saisonSite » : ce que le site a décidé pour tous (l'équipe, console admin) ; « saisonCourante » : ce que CE visiteur voit. Elles diffèrent
  // seulement quand le visiteur a coupé le thème de Noël dans son profil (Préférences) : réglage gardé sur cet appareil, jamais envoyé au serveur.
  var saisonCourante = '', saisonSite = '', dernierSync = 0, refusMemoire = null;
  function saisonValide(v) { return SAISONS.indexOf(v) >= 0 ? v : ''; }
  function memoSaison() { try { return saisonValide(localStorage.getItem(CLE_SAISON)); } catch (e) { return ''; } }
  function apercuSaison() { try { return saisonValide(sessionStorage.getItem(CLE_APERCU)); } catch (e) { return ''; } }
  // Le refus du visiteur ; « refusMemoire » garde le choix pour la page quand le stockage est bloqué.
  function noelRefuse() { if (refusMemoire !== null) return refusMemoire; try { return localStorage.getItem(CLE_NOEL_OFF) === '1'; } catch (e) { return false; } }
  function memoriserSaison(s) { try { if (s === 'noel') localStorage.setItem(CLE_SAISON, s); else localStorage.removeItem(CLE_SAISON); } catch (e) { /* stockage bloqué */ } }
  // Aperçu pour l'équipe, avant de publier : « ?saison=noel » (ou normal) vaut pour cet onglet seulement ; « ?saison=reel » l'efface.
  (function () {
    var m = /[?&]saison=([a-z]{1,10})/.exec(location.search);
    if (!m) return;
    try {
      if (m[1] === 'reel') sessionStorage.removeItem(CLE_APERCU);
      else if (saisonValide(m[1])) sessionStorage.setItem(CLE_APERCU, m[1]);
    } catch (e) { /* stockage bloqué */ }
  })();
  // Logo de Noël (19/11/2026) : remplace le logo normal par la version « bonnet + guirlande » partout où il apparaît
  // (en-tête, favicon, aperçus Discord de la page d'accueil…), uniquement pendant Noël — jamais en aperçu seul
  // (data-saison suit déjà le refus du visiteur, voir poserSaison). Le favicon est en plus limité aux onglets qui
  // n'ont pas déjà un favicon différent (ex. l'admin a le même aujourd'hui, mais une page future pourrait varier).
  var LOGO_NORMAL = '/assets/logo-192.png', LOGO_NOEL = '/assets/logo-noel.png';
  function poserLogo() {
    var cible = saisonCourante === 'noel' ? LOGO_NOEL : LOGO_NORMAL;
    var imgs = document.querySelectorAll('img[src="' + LOGO_NORMAL + '"], img[src="' + LOGO_NOEL + '"]');
    for (var i = 0; i < imgs.length; i++) imgs[i].src = cible;
    var icone = document.querySelector('link[rel="icon"]');
    if (icone) {
      var h = icone.getAttribute('href');
      if (h === LOGO_NORMAL || h === LOGO_NOEL) icone.setAttribute('href', cible);
    }
  }
  // Au premier passage le <body> n'est pas encore analysé (ce script est dans le <head>, sans defer, exprès pour
  // éviter un flash de couleurs) : aucune <img> à trouver tout de suite. On repose le logo dès que le document
  // existe, le plus tôt possible après.
  document.addEventListener('DOMContentLoaded', poserLogo);

  function chargerNoel() {
    if (!document.getElementById('noel-css')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.id = 'noel-css'; l.href = '/css/noel.css' + JETON;
      document.head.appendChild(l);
    }
    if (window.kairoNoel) { window.kairoNoel.demarrer(); return; }
    if (document.getElementById('noel-js')) return;
    var s = document.createElement('script');
    s.id = 'noel-js'; s.src = '/js/noel.js' + JETON; s.async = true;
    s.onload = function () { if (saisonCourante === 'noel' && window.kairoNoel) window.kairoNoel.demarrer(); };
    document.head.appendChild(s);
  }
  // « imposer » : l'aperçu de l'équipe (?saison=) et la console admin voient toujours ce qu'ils publient, quel que soit le refus du visiteur.
  function poserSaison(s, imposer) {
    saisonSite = saisonValide(s) || 'normal';
    var coupe = !imposer && !apercuSaison() && noelRefuse();
    saisonCourante = saisonSite === 'noel' && coupe ? 'normal' : saisonSite;
    poserTheme();                                  // la saison décide du thème affiché (Noël : sombre, quel que soit le choix du visiteur)...
    appliquerAccent();                             // ...et l'accent se recalcule d'après lui
    poserLogo();                                    // ...et le logo (bonnet + guirlande pendant Noël)
    var h = document.documentElement;
    try { document.dispatchEvent(new CustomEvent('kairo:saison')); } catch (e) { /* vieux navigateur : le profil lit l'état au chargement */ }
    if (saisonCourante === 'noel') { h.setAttribute('data-saison', 'noel'); chargerNoel(); return; }
    h.removeAttribute('data-saison');
    if (window.kairoNoel) window.kairoNoel.arreter();
    var css = document.getElementById('noel-css');
    if (css) css.remove();
  }
  function synchroniserSaison() {
    if (apercuSaison() || !window.fetch) return;   // aperçu en cours : on garde ce que l'équipe regarde
    dernierSync = Date.now();
    fetch('/api/theme', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var s = d && saisonValide(d.theme);
      if (!s) return;                                // réponse absente ou inconnue : rien ne change
      memoriserSaison(s);
      if (s !== saisonSite) poserSaison(s);
    }).catch(function () { /* hors ligne : on garde le dernier thème connu */ });
  }
  window.kairoTheme.saison = function () { return saisonCourante; };   // ce que le visiteur voit
  // Le profil propose l'interrupteur « Thème de Noël » seulement quand le site est vraiment en Noël (pas en simple aperçu d'équipe) :
  // « saisonSite » reste « noel » même quand le visiteur l'a coupé, sinon il ne pourrait plus le rallumer.
  window.kairoTheme.noelProposable = function () { return saisonSite === 'noel' && !apercuSaison(); };
  window.kairoTheme.noelActif = function () { return !noelRefuse(); };
  window.kairoTheme.reglerNoel = function (actif) {
    refusMemoire = !actif;
    try { if (actif) localStorage.removeItem(CLE_NOEL_OFF); else localStorage.setItem(CLE_NOEL_OFF, '1'); } catch (e) { /* stockage bloqué : le choix vaut pour cette page */ }
    poserSaison(saisonSite);
  };
  // Appelé par la console admin juste après l'enregistrement : l'équipe voit le résultat tout de suite (et quitte son aperçu éventuel).
  window.kairoTheme.reglerSaison = function (s) {
    try { sessionStorage.removeItem(CLE_APERCU); } catch (e) { /* stockage bloqué */ }
    s = saisonValide(s) || 'normal';
    memoriserSaison(s);
    poserSaison(s, true);
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - dernierSync > 60000) synchroniserSaison(); });

  appliquerMouvement(lireMouvement());
  appliquer(lire());                   // le choix du visiteur ; poserSaison décide ensuite de ce qui s'affiche (Noël : sombre)
  poserSaison(apercuSaison() || memoSaison() || 'normal');
  synchroniserSaison();
  appliquerAccent();
  if (window.matchMedia) matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () { appliquer(lire()); appliquerAccent(); });
})();
