// Page Statut : lit /api/status et se rafraîchit toute seule.
const getLoc = () => (typeof kairoLocale === 'function' ? kairoLocale() : 'fr-FR');
const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('fr-FR');
const heure = (t) => new Date(t).toLocaleTimeString(getLoc(), { hour: '2-digit', minute: '2-digit' });
const jourHeure = (t) => new Date(t).toLocaleString(getLoc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const duree = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`);
const pct = (n) => (getLoc() === 'fr-FR' ? String(n).replace('.', ',') : String(n));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LIBELLE = { ok: 'Opérationnel', down: 'Injoignable', inconnu: 'En attente' };
let derniereMaj = 0;

// Courbe de latence : un simple tracé SVG, sans bibliothèque.
function courbe(serie) {
  const svg = $('lat-svg');
  if (serie.length < 2) { svg.innerHTML = ''; return; }
  const W = 600, H = 90, marge = 6;
  const max = Math.max(...serie, 10);
  const pas = W / (serie.length - 1);
  const pts = serie.map((v, i) => `${(i * pas).toFixed(1)},${(H - marge - (v / max) * (H - 2 * marge)).toFixed(1)}`);
  const dernier = pts[pts.length - 1].split(',');
  svg.innerHTML = `<polyline points="${pts.join(' ')}" fill="none" stroke="#5b6ef0" stroke-width="2" vector-effect="non-scaling-stroke"/>`
    + `<line x1="0" y1="${H - 1}" x2="${W}" y2="${H - 1}" stroke="#262626" stroke-width="1" vector-effect="non-scaling-stroke"/>`
    + `<circle cx="${dernier[0]}" cy="${dernier[1]}" r="3.5" fill="#5b6ef0" vector-effect="non-scaling-stroke"/>`;
}

function dessiner(d) {
  const bot = d.services.find((s) => s.id === 'bot');
  const dash = d.services.find((s) => s.id === 'dashboard');

  // Bandeau général
  let cls = '', titre = 'Vérification en cours…', texte = 'Première mesure en attente.';
  if (bot.etat === 'down') { cls = 'down'; titre = 'Le bot est injoignable'; texte = 'Nous n’arrivons pas à joindre le bot pour le moment.'; }
  else if (dash && dash.etat === 'down') { cls = 'warn'; titre = 'Dashboard indisponible'; texte = 'Le bot fonctionne, mais le dashboard ne répond pas.'; }
  else if (bot.etat === 'ok') { cls = 'ok'; titre = 'Tous les systèmes sont opérationnels'; texte = 'Le bot et le dashboard répondent normalement.'; }
  $('st-banner').className = 'st-banner ' + cls;
  $('st-titre').textContent = titre;
  $('st-texte').textContent = texte;

  // Chiffres
  $('t-serv').textContent = d.servers == null ? '—' : nf.format(d.servers);
  $('t-users').textContent = d.users == null ? '—' : nf.format(d.users);
  $('t-lat').innerHTML = d.latence.moy == null ? '—' : `${d.latence.moy}<small>ms</small>`;
  $('t-dispo').innerHTML = bot.dispo == null ? '—' : `${pct(bot.dispo)}<small>%</small>`;
  document.querySelectorAll('.st-skel').forEach((n) => n.classList.remove('st-skel'));

  // Services
  $('services').innerHTML = d.services.map((s) => `
    <div class="st-row">
      <div class="st-row-top">
        <span class="st-name"><i class="${s.etat === 'inconnu' ? '' : s.etat}"></i>${esc(s.nom)}</span>
        <span class="st-right">${s.dispo == null ? '' : `<span class="st-pct">${pct(s.dispo)} % sur 24 h</span>`}<em class="${s.etat === 'inconnu' ? '' : s.etat}">${LIBELLE[s.etat]}</em></span>
      </div>
      <p class="st-desc">${esc(s.desc)}</p>
      <div class="st-bars" role="img" aria-label="Disponibilité de ${esc(s.nom)} sur 24 heures">${s.barres.map((b) => {
        const info = b.total ? `${Math.round((b.ok / b.total) * 100)} % de réponses` : 'aucune mesure';
        return `<div class="st-bar ${b.etat === 'none' ? '' : b.etat}" title="${heure(b.de)} – ${heure(b.a)} · ${info}"></div>`;
      }).join('')}</div>
      <div class="st-axis"><span>il y a 24 h</span><span>maintenant</span></div>
    </div>`).join('');

  // Latence
  courbe(d.latence.serie);
  $('lat-min').textContent = d.latence.min == null ? '—' : d.latence.min + ' ms';
  $('lat-moy').textContent = d.latence.moy == null ? '—' : d.latence.moy + ' ms';
  $('lat-max').textContent = d.latence.max == null ? '—' : d.latence.max + ' ms';

  // Incidents
  const ul = $('incidents');
  ul.innerHTML = '';
  if (!d.incidents.length) {
    ul.innerHTML = '<li><span class="st-none">Aucun incident sur les dernières 24 h.</span></li>';
  } else {
    for (const i of d.incidents) {
      const quand = i.fin ? `${jourHeure(i.debut)} → ${heure(i.fin)}` : `depuis ${jourHeure(i.debut)}`;
      const li = document.createElement('li');
      li.innerHTML = `<span><b>${esc(i.service)} injoignable</b>${i.fin ? '' : ' · en cours'}</span><span>${quand} · ${duree(i.minutes)}</span>`;
      ul.appendChild(li);
    }
  }

  $('st-note').textContent = d.depuis
    ? `Mesure toutes les minutes depuis le ${jourHeure(d.depuis)} (${nf.format(d.mesures)} mesure${d.mesures > 1 ? 's' : ''} sur 24 h glissantes).`
    : 'L’historique se construit au fil des mesures, une par minute.';
  derniereMaj = Date.now();
}

async function charger() {
  try {
    const r = await fetch('/api/status', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    dessiner(await r.json());
  } catch {
    $('st-banner').className = 'st-banner warn';
    $('st-titre').textContent = 'Page de statut momentanément indisponible';
    $('st-texte').textContent = 'Impossible de récupérer l’état. Nouvelle tentative dans un instant.';
  }
}

$('st-refresh').addEventListener('click', charger);

setInterval(() => {
  if (!derniereMaj) return;
  const sec = Math.round((Date.now() - derniereMaj) / 1000);
  $('st-maj').textContent = `En direct · il y a ${sec} s`;
}, 1000);

charger();
setInterval(charger, 5000);
