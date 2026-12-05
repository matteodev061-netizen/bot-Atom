// Compte : qui est connecté ? Ajoute « Connexion » ou la pastille du compte dans le menu.
// window.kairoMe est une promesse réutilisée par les pages Messages et Admin.
// (Le dashboard d'un serveur la lance plus tôt, dans dash-precharge.js : on reprend alors cette demande au lieu d'en refaire une.)
window.kairoMe = window.kairoMe || fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' })
  .then((r) => (r.ok ? r.json() : { user: null, admin: false, nonLus: 0 }))
  .catch(() => ({ user: null, admin: false, nonLus: 0 }));

window.kairoMe.then((me) => {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const avant = nav.querySelector('a.btn-primary');
  const ajouter = (el) => (avant ? nav.insertBefore(el, avant) : nav.append(el));

  if (!me.user) {
    return;
  }
  if (me.admin && me.maintenance) {
    const barre = document.createElement('div');
    barre.className = 'maint-bar'; barre.setAttribute('role', 'status');
    const t = document.createElement('span');
    t.textContent = 'Mode maintenance actif : les visiteurs voient la page de maintenance, toi non.';
    const l = document.createElement('a');
    l.href = '/admin#maintenance'; l.textContent = 'Gérer';
    barre.append(t, l);
    document.body.insertBefore(barre, document.body.firstChild);
  }
  if (me.admin) {
    const a = document.createElement('a');
    a.href = '/admin';
    a.textContent = 'Admin';
    if (location.pathname === '/admin') a.setAttribute('aria-current', 'page');
    ajouter(a);
  }
  const a = document.createElement('a');
  a.href = '/profil';
  a.className = 'nav-account';
  a.title = 'Mon profil';
  if (location.pathname === '/profil' || location.pathname === '/messages') a.setAttribute('aria-current', 'page');
  const img = document.createElement('img');
  img.src = me.user.avatar; img.alt = ''; img.width = 22; img.height = 22; img.referrerPolicy = 'no-referrer';
  const nom = document.createElement('span');
  nom.textContent = me.user.nom;
  a.append(img, nom);
  if (me.nonLus && !me.admin) {
    const b = document.createElement('b');
    b.className = 'nav-badge'; b.textContent = String(me.nonLus);
    b.setAttribute('aria-label', me.nonLus + ' message(s) non lu(s)');
    a.append(b);
  }
  ajouter(a);
  if (me.admin && me.nonLus) {
    const adm = nav.querySelector('a[href="/admin"]');
    if (adm) { const b = document.createElement('b'); b.className = 'nav-badge'; b.textContent = String(me.nonLus); adm.append(b); }
  }
});

// Fenêtre « Rejoindre le serveur de support ? », posée AVANT le départ vers Discord. La case pilote le droit demandé
// à Discord (?join=1) : jamais demandé systématiquement. Échap = connexion normale, sans rejoindre le support.
(function () {
  let ouverte = false;
  function ouvrir(destination) {
    if (ouverte) return;
    ouverte = true;
    const fond = document.createElement('div');
    fond.className = 'sj-overlay';
    fond.setAttribute('role', 'dialog'); fond.setAttribute('aria-modal', 'true'); fond.setAttribute('aria-labelledby', 'sj-titre');
    const carte = document.createElement('div');
    carte.className = 'sj-card';
    const logo = document.createElement('img');
    logo.className = 'sj-logo'; logo.src = '/assets/logo-192.png'; logo.alt = ''; logo.width = 44; logo.height = 44;
    const h = document.createElement('h2');
    h.id = 'sj-titre'; h.textContent = 'Rejoindre le serveur de support ?';
    const p = document.createElement('p');
    p.textContent = "Rejoins notre serveur de support pour recevoir de l'aide, suivre les mises à jour et donner ton avis !";
    const lab = document.createElement('label');
    lab.className = 'sj-check';
    const caseac = document.createElement('input');
    caseac.type = 'checkbox'; caseac.checked = true;
    const txt = document.createElement('span');
    txt.textContent = 'Rejoindre le serveur de support AtomBot';
    lab.append(caseac, txt);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-primary sj-go'; b.textContent = 'Continuer';
    const note = document.createElement('small');
    note.textContent = 'Facultatif. Ton choix ne change rien d\'autre à ta connexion.';
    carte.append(logo, h, p, lab, b, note);
    fond.append(carte);
    document.body.append(fond);
    requestAnimationFrame(() => requestAnimationFrame(() => fond.classList.add('show')));
    b.focus();

    function partir(avecJoin) {
      const u = new URL(destination, location.origin);
      if (avecJoin) u.searchParams.set('join', '1');
      location.href = u.pathname + u.search;
    }
    b.addEventListener('click', () => partir(caseac.checked));
    document.addEventListener('keydown', function surEchap(e) {
      if (e.key === 'Escape') { document.removeEventListener('keydown', surEchap); partir(false); }
    });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="/auth/discord"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href');
    if (/[?&]join=/.test(href)) return;
    e.preventDefault();
    ouvrir(href);
  });
})();

