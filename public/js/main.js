// Démo Discord : scénario joué en boucle (saisie d'une commande avec menu d'autocomplétion,
// « en train d'écrire », réponse du bot).
const feed = document.getElementById('dc-feed');
if (feed) {
  const saisie = document.getElementById('dc-input');
  const curseur = document.getElementById('dc-caret');
  const ecrit = document.getElementById('dc-typing');
  const menu = document.getElementById('dc-ac');
  const menuCmd = document.getElementById('dc-ac-cmd');
  const menuDesc = document.getElementById('dc-ac-desc');
  const PLACEHOLDER = saisie.textContent;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = (ms) => new Promise((r) => setTimeout(r, reduit ? 0 : ms));

  const COULEURS = { Mathis: '#5865f2', 'Léa': '#eb459e', Noé: '#3ba55d' };
  const avatar = (nom, bot) => bot
    ? '<div class="dm-av bot"><img src="/assets/logo-192.png" alt=""></div>'
    : `<div class="dm-av" style="background:${COULEURS[nom]}">${nom[0]}</div>`;
  const heure = (m) => `Aujourd’hui à 21:${String(m).padStart(2, '0')}`;

  const scenes = [
    {
      nom: 'Mathis', cmd: '/level', minute: 4, desc: 'Affiche ton niveau et ton XP (ou ceux d’un membre).',
      reponse: `<div class="emb"><div class="emb-t">Niveau de Mathis</div>
        <div class="emb-f"><div><b>Niveau</b><span>12</span></div><div><b>Rang</b><span>#3</span></div><div><b>XP</b><span>2 660 / 3 000</span></div></div>
        <div class="bar"><i data-w="88"></i></div></div>`,
    },
    {
      nom: 'Léa', cmd: '/daily', minute: 6, desc: 'Récupérer ta récompense quotidienne de pièces.',
      reponse: `<div class="emb"><div class="emb-t">Récompense quotidienne</div>
        <div class="emb-d">Tu as reçu <b>+150 pièces</b>. Série en cours : <b>5 jours</b>.</div></div>`,
    },
    {
      nom: 'Noé', cmd: '/jeux', minute: 9, desc: 'Le catalogue des jeux du serveur et leurs classements.',
      reponse: `<div class="emb"><div class="emb-t">Jeux du serveur</div>
        <div class="emb-g"><span>⛏️ <b>Mines</b></span><span>🃏 <b>Blackjack</b></span><span>🎡 <b>Roulette</b></span><span>🪙 <b>Pile ou face</b></span></div></div>`,
    },
  ];

  const ajouter = (html) => {
    const d = document.createElement('div');
    d.className = 'dm';
    d.innerHTML = html;
    feed.appendChild(d);
    // On garde la séparation de date en tête, et au plus 3 messages.
    while (feed.querySelectorAll('.dm').length > 3) feed.querySelector('.dm').remove();
    return d;
  };

  const taper = async (s) => {
    curseur.classList.add('on');
    saisie.classList.add('typing');
    saisie.textContent = '';
    menuCmd.textContent = s.cmd;
    menuDesc.textContent = s.desc;
    for (let i = 0; i < s.cmd.length; i++) {
      saisie.textContent = s.cmd.slice(0, i + 1);
      if (i === 0) menu.classList.add('on');
      await pause(110);
    }
    await pause(700);
    menu.classList.remove('on');
    saisie.textContent = PLACEHOLDER;
    saisie.classList.remove('typing');
    curseur.classList.remove('on');
  };

  const jouer = async () => {
    for (;;) {
      for (const s of scenes) {
        await taper(s);
        ajouter(`${avatar(s.nom)}<div class="dm-body">
          <div class="dm-head"><span class="dm-name">${s.nom}</span><span class="dm-time">${heure(s.minute)}</span></div>
          <div class="dm-text"><span class="cmd">${s.cmd}</span></div></div>`);
        ecrit.classList.add('on');
        await pause(1100);
        ecrit.classList.remove('on');
        const rep = ajouter(`${avatar('', true)}<div class="dm-body">
          <div class="dm-use"><span class="mini"><img src="/assets/logo-192.png" alt=""></span><span>${s.nom} a utilisé <b>${s.cmd}</b></span></div>
          <div class="dm-head"><span class="dm-name">AtomBot</span><span class="dm-tag">APP</span><span class="dm-time">${heure(s.minute)}</span></div>
          ${s.reponse}</div>`);
        const barre = rep.querySelector('.bar > i');
        if (barre) setTimeout(() => { barre.style.width = barre.dataset.w + '%'; }, 80);
        await pause(3200);
      }
      if (reduit) return;
      await pause(1200);
    }
  };
  jouer();
}

// Menu mobile du header (la CSP du site interdit le JS en ligne).
const bouton = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
if (bouton && nav) {
  bouton.addEventListener('click', () => {
    const ouvert = nav.classList.toggle('is-open');
    bouton.setAttribute('aria-expanded', String(ouvert));
  });
}

// Apparition des blocs au défilement + compteurs des chiffres clés.
const blocs = document.querySelectorAll('[data-reveal]');
const sansAnim = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
if (sansAnim) {
  blocs.forEach((b) => b.classList.add('vu'));
} else {
  const compter = (el) => {
    const debut = performance.now();
    const pas = (t) => {
      const p = Math.min((t - debut) / 1200, 1);
      // La cible est relue à chaque image : le vrai nombre de commandes (donné par le bot) peut arriver PENDANT l'animation, et ne doit pas être écrasé par l'ancienne valeur.
      el.textContent = Math.round(Number(el.dataset.count) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const obs = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('vu');
      e.target.querySelectorAll('[data-count]').forEach(compter);
      obs.unobserve(e.target);
    }
  }, { threshold: 0.15 });
  blocs.forEach((b) => obs.observe(b));
}

// Maquette du dashboard : onglets, interrupteurs cliquables, flux d'évènements en direct.
const dash = document.querySelector('.dash');
if (dash) {
  const reduitD = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onglets = [...dash.querySelectorAll('[data-tab]')];
  const volets = [...dash.querySelectorAll('[data-pane]')];
  let manuel = false;
  const ouvrir = (nom) => {
    onglets.forEach((o) => o.classList.toggle('on', o.dataset.tab === nom));
    volets.forEach((v) => v.classList.toggle('on', v.dataset.pane === nom));
  };
  onglets.forEach((o) => o.addEventListener('click', () => { manuel = true; ouvrir(o.dataset.tab); }));
  dash.querySelectorAll('.tg').forEach((t) => t.addEventListener('click', () => { manuel = true; t.classList.toggle('on'); }));
  dash.addEventListener('mouseenter', () => { manuel = true; });

  const EVENEMENTS = [
    ['', 'Léa a rejoint le serveur'], ['w', 'Mathis a reçu l’avertissement n°1'], ['o', 'Ticket #42 ouvert · panneau Support'],
    ['', 'Noé est passé niveau 8'], ['d', 'AutoMod : lien bloqué dans #général'], ['o', 'Giveaway terminé · 1 gagnant tiré'],
    ['', 'Rôle « Membre actif » attribué à Léa'], ['w', 'Message supprimé dans #casino'], ['o', 'Ticket #40 fermé · transcript envoyé'],
  ];
  const flux = [...dash.querySelectorAll('[data-flux]')];
  let n = 0;
  const pousser = () => {
    const [cl, txt] = EVENEMENTS[n++ % EVENEMENTS.length];
    const h = new Date();
    const hh = String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0');
    flux.forEach((f) => {
      const l = document.createElement('div');
      l.innerHTML = `<code>${hh}</code><span class="${cl}">${txt}</span>`;
      f.prepend(l);
      while (f.children.length > 5) f.lastChild.remove();
    });
  };
  for (let k = 0; k < 4; k++) pousser();
  if (!reduitD) {
    setInterval(pousser, 2600);
    let i = 0;
    setInterval(() => { if (!manuel) { i = (i + 1) % onglets.length; ouvrir(onglets[i].dataset.tab); } }, 5000);
  }
}

// Pastille d'état et chiffres réels du bot (si l'API du site répond).
const pastille = document.getElementById('live-pill');
if (pastille) {
  const nf = new Intl.NumberFormat(kairoLocale());
  fetch('/api/status', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return;
    // Le vrai nombre de commandes slash (sans les alias), donné par le bot : le « 90+ » écrit à la main restait faux à chaque ajout. Sans réponse fraîche du bot, « 90+ » reste.
    if (Number(d.commandes) > 0) {
      const cmd = document.getElementById('stat-cmd'), plus = document.getElementById('stat-cmd-plus');
      if (cmd) { cmd.dataset.count = String(d.commandes); cmd.textContent = String(d.commandes); }
      if (plus) plus.hidden = true;
    }
    const bot = d.services.find((x) => x.id === 'bot');
    if (bot && bot.etat === 'ok') {
      pastille.classList.add('ok');
      document.getElementById('live-txt').textContent = d.servers ? `Bot en ligne · ${nf.format(d.servers)} serveurs` : 'Bot en ligne';
    }
    if (d.servers && d.users) {
      const bloc = document.getElementById('live-stats');
      document.getElementById('ls-serv').textContent = nf.format(d.servers);
      document.getElementById('ls-users').textContent = nf.format(d.users);
      bloc.hidden = false;
      bloc.classList.add('vu');
    }
  }).catch(() => {});
}
