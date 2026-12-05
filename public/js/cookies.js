// Bandeau cookies. Le site n'utilise qu'UN cookie essentiel (session du dashboard,
// kairo.sid) : pas de pub ni de suivi. On informe honnêtement, sans faux
// interrupteurs, et on mémorise le choix en localStorage (ni cookie ni serveur).
(() => {
const CLE = 'kairo-cookies-ok';

const lire = () => { try { return localStorage.getItem(CLE) === '1'; } catch { return false; } };
const ecrire = () => { try { localStorage.setItem(CLE, '1'); } catch { /* stockage indisponible : le bandeau reviendra */ } };

let carte = null;

function construire() {
  const c = document.createElement('section');
  c.className = 'ck';
  c.setAttribute('role', 'region');
  c.setAttribute('aria-label', 'Information sur les cookies');
  c.innerHTML = `
    <div class="ck-body">
      <h2><i></i>Cookies</h2>
      <p><strong>AtomBot n'utilise que des cookies strictement nécessaires</strong> : ceux qui te gardent connecté (dashboard et messagerie du site). Aucun cookie publicitaire, aucun suivi, aucun outil d'analyse.</p>
      <div class="ck-detail" id="ck-detail" hidden>
        <div class="ck-line"><b>kairo.sid</b><em>Essentiel</em><span>Session du dashboard après la connexion Discord. Inaccessible au JavaScript (httpOnly), valable 30 jours, supprimé à la déconnexion.</span></div>
        <div class="ck-line"><b>kairo2.sid</b><em>Essentiel</em><span>Session du site après la connexion Discord (messagerie). httpOnly, 30 jours, supprimé à la déconnexion. Un cookie temporaire (10 min) sécurise aussi le retour de Discord.</span></div>
        <div class="ck-line off"><b>Mesure d'audience</b><em>Aucun</em><span>Rien n'est mesuré, rien n'est envoyé à des tiers.</span></div>
        <div class="ck-line off"><b>Publicité</b><em>Aucun</em><span>Aucun profilage, aucune régie.</span></div>
      </div>
      <div class="ck-actions">
        <button type="button" class="btn btn-primary" id="ck-ok">J'ai compris</button>
        <button type="button" class="btn btn-ghost" id="ck-more" aria-expanded="false" aria-controls="ck-detail">Détails</button>
        <a href="/confidentialite#cookies-et-duree-de-session" class="btn btn-ghost" id="ck-pol">Politique</a>
      </div>
    </div>`;
  document.body.append(c);

  const plus = c.querySelector('#ck-more');
  const zone = c.querySelector('#ck-detail');
  plus.addEventListener('click', () => {
    const ouvert = !zone.hidden;
    zone.hidden = ouvert;
    plus.setAttribute('aria-expanded', String(!ouvert));
    plus.textContent = ouvert ? 'Détails' : 'Masquer';
  });
  c.querySelector('#ck-ok').addEventListener('click', fermer);
  // Échap referme le bandeau quand le focus est dedans.
  c.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
  return c;
}

function ouvrir() {
  if (!carte) carte = construire();
  requestAnimationFrame(() => requestAnimationFrame(() => carte.classList.add('show')));
}

function fermer() {
  ecrire();
  if (carte) carte.classList.remove('show');
}

// Lien « Cookies » dans la colonne « Légal » du pied de page, pour rouvrir le bandeau.
const colonne = [...document.querySelectorAll('.footer-col')].find((c) => /légal/i.test(c.querySelector('h4')?.textContent || ''));
if (colonne) {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ck-reopen'; b.textContent = 'Cookies';
  b.addEventListener('click', () => { ouvrir(); carte.querySelector('#ck-ok').focus({ preventScroll: true }); });
  li.append(b);
  colonne.querySelector('ul')?.append(li);
}

// Ouverture à la demande depuis une autre page (Mon profil > Cookies).
document.addEventListener('kairo:cookies', () => { ouvrir(); carte.querySelector('#ck-ok').focus({ preventScroll: true }); });

if (!lire()) setTimeout(ouvrir, 700);
})();

