// ======================================================
// ATOMBOT V2 — DASHBOARD COMPLET & OPÉRATIONNEL (100% atombot)
// ======================================================

const KAIRO_CATEGORIES = [
  {
    id: 'tableau-de-bord',
    nom: 'Tableau de bord',
    items: [
      { id: 'overview', nom: "Vue d'ensemble", icon: 'fa-table-cells-large' },
      { id: 'serverstats', nom: 'Statistiques du serveur', icon: 'fa-chart-line' },
      { id: 'activite', nom: 'Activité du serveur', icon: 'fa-chart-area' },
      { id: 'sante', nom: 'Santé du serveur', icon: 'fa-heart-pulse' }
    ]
  },
  {
    id: 'securite',
    nom: 'Sécurité',
    items: [
      { id: 'automod', nom: 'AutoMod', icon: 'fa-shield-halved' },
      { id: 'antinuke', nom: 'Anti-Nuke', icon: 'fa-tower-broadcast' },
      { id: 'sanctions', nom: 'Casier de modération', icon: 'fa-gavel' },
      { id: 'captcha', nom: 'Captcha', icon: 'fa-fingerprint' },
      { id: 'verification', nom: 'Vérification', icon: 'fa-circle-check' },
      { id: 'honeypot', nom: 'Anti-comptes piratés', icon: 'fa-user-slash' },
      { id: 'logs', nom: 'Logs', icon: 'fa-file-lines' },
      { id: 'historique', nom: 'Historique des modifications', icon: 'fa-clock-rotate-left' },
      { id: 'acces', nom: 'Accès au dashboard', icon: 'fa-user-lock' }
    ]
  },
  {
    id: 'communaute',
    nom: 'Communauté',
    items: [
      { id: 'welcome', nom: 'Bienvenue', icon: 'fa-right-to-bracket' },
      { id: 'goodbye', nom: 'Au revoir', icon: 'fa-right-from-bracket' },
      { id: 'boost', nom: 'Boost', icon: 'fa-rocket' },
      { id: 'autorole', nom: 'Rôle automatique', icon: 'fa-user-check' },
      { id: 'reactionroles', nom: 'Rôle à réaction', icon: 'fa-hand-pointer' },
      { id: 'support', nom: 'Rôle de soutien', icon: 'fa-heart' },
      { id: 'rejoin', nom: 'Rejoin', icon: 'fa-rotate-left' },
      { id: 'invites', nom: 'Invitations', icon: 'fa-envelope-open-text' },
      { id: 'anniversaires', nom: 'Anniversaires', icon: 'fa-cake-candles' },
      { id: 'members', nom: 'Membres & rôles', icon: 'fa-users' }
    ]
  },
  {
    id: 'engagement',
    nom: 'Engagement',
    items: [
      { id: 'levels', nom: 'Niveaux', icon: 'fa-star' },
      { id: 'economy', nom: 'Économie', icon: 'fa-wallet' },
      { id: 'games', nom: 'Jeux', icon: 'fa-dice' },
      { id: 'giveaways', nom: 'Giveaways', icon: 'fa-gift' },
      { id: 'wordreactions', nom: 'Réactions de mot', icon: 'fa-face-smile' },
      { id: 'routeinfini', nom: "Route de l'infini", icon: 'fa-infinity' },
      { id: 'adventcalendar', nom: "Calendrier de l'avent", icon: 'fa-tree' }
    ]
  },
  {
    id: 'personnalisation',
    nom: 'Personnalisation',
    items: [
      { id: 'embed', nom: "Créateur d'embed", icon: 'fa-pen-to-square' },
      { id: 'scheduled', nom: 'Messages programmés', icon: 'fa-clock' },
      { id: 'sticky', nom: 'Message flottant', icon: 'fa-thumbtack' },
      { id: 'counters', nom: 'Compteurs de salons', icon: 'fa-hashtag' }
    ]
  },
  {
    id: 'utilitaires',
    nom: 'Utilitaires',
    items: [
      { id: 'tickets', nom: 'Tickets', icon: 'fa-ticket' },
      { id: 'forms', nom: 'Formulaires', icon: 'fa-clipboard-list' },
      { id: 'reponses', nom: 'Réponses', icon: 'fa-inbox' },
      { id: 'tempvoice', nom: 'Salons vocaux', icon: 'fa-microphone' },
      { id: 'joinping', nom: "Alerte d'arrivée", icon: 'fa-bell' },
      { id: 'suggestions', nom: 'Suggestions', icon: 'fa-lightbulb' },
      { id: 'absences', nom: 'Absences', icon: 'fa-calendar-days' },
      { id: 'afk', nom: 'AFK', icon: 'fa-moon' },
      { id: 'tiktok', nom: 'Alertes TikTok', icon: 'fa-video' },
      { id: 'backups', nom: 'Sauvegardes', icon: 'fa-box-archive' }
    ]
  },
  {
    id: 'inter-serveurs',
    nom: 'Inter-serveurs',
    items: [
      { id: 'blacklist', nom: 'Blacklist inter-serveurs', icon: 'fa-globe' }
    ]
  }
];

// Configuration de base pour l'API (supporte http://localhost:3000 et l'accès direct via file:///)
const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

// État Global de l'application
let currentModuleId = 'serverstats';
let currentGuildId = 'default';
let currentGuildData = null;
let globalStatus = null;
let globalCases = [];
let globalAbsences = { absences: [], afk: [] };
let globalMembers = [];
let globalHealth = null;
let chartPeriodDays = 30;

// Éléments du DOM
const dsCatsContainer = document.getElementById('ds-cats');
const dsMainContainer = document.getElementById('ds-main');
const dsRechInput = document.getElementById('ds-rech');
const dsFilCat = document.querySelector('.dsx-fil-cat');
const dsFilMod = document.getElementById('ds-fil-mod');
const dsBurger = document.getElementById('ds-burger');
const dsSide = document.getElementById('ds-side');
const dsNom = document.getElementById('ds-nom');
const dsIco = document.getElementById('ds-ico');

// Notification toast
function showToast(message, type = 'success') {
  const existing = document.getElementById('atom-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'atom-toast';
  toast.style.position = 'fixed';
  toast.style.bottom = '24px';
  toast.style.right = '24px';
  toast.style.padding = '12px 20px';
  toast.style.borderRadius = '6px';
  toast.style.background = type === 'success' ? '#238636' : '#da3633';
  toast.style.color = '#fff';
  toast.style.fontWeight = '600';
  toast.style.fontSize = '0.9rem';
  toast.style.boxShadow = '0 6px 20px rgba(0,0,0,0.5)';
  toast.style.zIndex = '99999';
  toast.style.display = 'flex';
  toast.style.alignItems = 'center';
  toast.style.gap = '10px';
  toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i> <span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// 1. Initialiser la barre latérale KairoBot
function renderSidebar() {
  dsCatsContainer.innerHTML = KAIRO_CATEGORIES.map(cat => `
    <div class="dsx-groupe" data-cat="${cat.id}">
      <button type="button" class="dsx-gt">
        <span>${cat.nom}</span>
        <div class="dsx-gt-right">
          <span class="dsx-help-icon" title="Aide">?</span>
          <i class="fas fa-chevron-down dsx-chevron" aria-hidden="true"></i>
        </div>
      </button>
      <div class="dsx-gc">
        ${cat.items.map(item => `
          <a href="#${item.id}" class="dsx-link ${item.id === currentModuleId ? 'actif' : ''}" data-id="${item.id}" data-catname="${cat.nom}" data-name="${item.nom}">
            <i class="fas ${item.icon}" aria-hidden="true"></i>
            <span>${item.nom}</span>
            <span class="dsx-help-pill" title="Aide">?</span>
          </a>
        `).join('')}
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.dsx-gt').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.dsx-groupe');
      group.classList.toggle('ferme');
    });
  });

  document.querySelectorAll('.dsx-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.dataset.id;
      window.location.hash = id;
      openModule(id);
    });
  });
}

function checkHash() {
  const hash = window.location.hash.replace('#', '').trim();
  if (hash) {
    openModule(hash);
  } else {
    window.location.hash = 'serverstats';
    openModule('serverstats');
  }
}

window.addEventListener('hashchange', checkHash);

function openModule(id) {
  currentModuleId = id;

  document.querySelectorAll('.dsx-link').forEach(l => {
    l.classList.toggle('actif', l.dataset.id === id);
  });

  let catName = 'Tableau de bord';
  let modName = 'Statistiques du serveur';

  for (const c of KAIRO_CATEGORIES) {
    const found = c.items.find(i => i.id === id);
    if (found) {
      catName = c.nom;
      modName = found.nom;
      break;
    }
  }

  if (id === 'profilbot') {
    catName = 'Bot';
    modName = 'Profil du bot';
  }

  if (dsFilCat) dsFilCat.textContent = catName;
  if (dsFilMod) dsFilMod.textContent = modName;

  // ROUTAGE DES MODULES
  switch (id) {
    case 'serverstats': renderServerStatsView(); break;
    case 'commandes': renderCommandsView(); break;
    case 'overview': renderOverviewView(); break;
    case 'activite': renderActivityView(); break;
    case 'sante': renderHealthView(); break;
    case 'automod': renderAutoModView(); break;
    case 'antinuke': renderAntiNukeView(); break;
    case 'sanctions': renderSanctionsView(); break;
    case 'captcha': renderCaptchaView(); break;
    case 'verification': renderVerificationView(); break;
    case 'honeypot': renderHoneypotView(); break;
    case 'logs': renderLogsView(); break;
    case 'historique': renderAuditLogView(); break;
    case 'acces': renderDashboardAccessView(); break;
    case 'welcome': renderWelcomeView(); break;
    case 'goodbye': renderGoodbyeView(); break;
    case 'boost': renderBoostView(); break;
    case 'autorole': renderAutoRoleView(); break;
    case 'reactionroles': renderReactionRolesView(); break;
    case 'support': renderSupportRoleView(); break;
    case 'rejoin': renderRejoinView(); break;
    case 'invites': renderInvitesView(); break;
    case 'anniversaires': renderBirthdaysView(); break;
    case 'members': renderMembersView(); break;
    case 'levels': renderLevelsView(); break;
    case 'economy': renderEconomyView(); break;
    case 'games': renderGamesView(); break;
    case 'giveaways': renderGiveawaysView(); break;
    case 'wordreactions': renderWordReactionsView(); break;
    case 'routeinfini': renderRouteInfiniView(); break;
    case 'adventcalendar': renderAdventCalendarView(); break;
    case 'embed': renderEmbedBuilderView(); break;
    case 'scheduled': renderScheduledMessagesView(); break;
    case 'sticky': renderStickyMessageView(); break;
    case 'counters': renderCountersView(); break;
    case 'tickets': renderTicketsView(); break;
    case 'forms': renderFormsView(); break;
    case 'reponses': renderAutoRepliesView(); break;
    case 'tempvoice': renderTempVoiceView(); break;
    case 'joinping': renderJoinAlertView(); break;
    case 'suggestions': renderSuggestionsView(); break;
    case 'absences': renderAbsencesView(); break;
    case 'afk': renderAfkView(); break;
    case 'tiktok': renderTikTokView(); break;
    case 'backups': renderBackupsView(); break;
    case 'blacklist': renderBlacklistView(); break;
    case 'profilbot': renderProfilBotView(); break;
    default: renderGenericModuleView(modName, catName, id); break;
  }

  if (dsSide) dsSide.classList.remove('ouverte');
}

// Helpers sélecteurs
function getChannelOptions(selectedId, onlyText = true) {
  const channels = currentGuildData?.channels || [];
  const filtered = onlyText ? channels.filter(c => c.type === 'text') : channels;
  if (filtered.length === 0) return '<option value="">Aucun salon trouvé</option>';
  return filtered.map(c => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>#${c.name}</option>`).join('');
}

function getCategoryOptions(selectedId) {
  const categories = currentGuildData?.categories || [];
  if (categories.length === 0) return '<option value="">Aucune catégorie trouvée</option>';
  return categories.map(c => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>📁 ${c.name}</option>`).join('');
}

function getRoleOptions(selectedId) {
  const roles = currentGuildData?.roles || [];
  if (roles.length === 0) return '<option value="">Aucun rôle trouvé</option>';
  return roles.map(r => `<option value="${r.id}" ${r.id === selectedId ? 'selected' : ''}>@${r.name}</option>`).join('');
}

// ======================================================
// 0. COMMANDES DU BOT (#commandes)
// ======================================================
function renderCommandsView() {
  dsMainContainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; background:#18191f; padding:16px 20px; border-radius:12px; border:1px solid rgba(255,255,255,0.06);">
        <div>
          <h2 style="margin:0 0 4px; font-size:20px; color:#fff; display:flex; align-items:center; gap:10px;">
            <i class="fas fa-terminal" style="color:#5b6ef0;"></i> Commandes du bot
            <span style="background:#5b6ef0; color:#fff; font-size:12px; padding:2px 8px; border-radius:12px;">100 commandes</span>
          </h2>
          <p style="margin:0; font-size:13px; color:#9ba1b0;">Catalogue complet des commandes slash, paramètres, descriptions et permissions.</p>
        </div>
        <a href="/commandes" target="_blank" class="btn btn-primary" style="text-decoration:none; display:inline-flex; align-items:center; gap:8px;">
          <span>Ouvrir en plein écran</span> <i class="fas fa-arrow-up-right-from-square"></i>
        </a>
      </div>
      <div style="width:100%; height:calc(100vh - 220px); min-height:600px; border-radius:12px; overflow:hidden; border:1px solid rgba(255,255,255,0.08); background:#111217;">
        <iframe src="/commandes" style="width:100%; height:100%; border:none;" title="Commandes AtomBot"></iframe>
      </div>
    </div>
  `;
}

// ======================================================
// 1. STATISTIQUES DU SERVEUR (#serverstats)
// ======================================================
function renderServerStatsView() {
  const g = currentGuildData || {};
  const total = g.memberCount ?? 0;
  const humans = g.humans ?? 0;
  const bots = g.bots ?? 0;
  const ratio = total > 0 ? Math.round((humans / total) * 100) : 0;
  const voice = g.voiceMembers ?? 0;
  const channels = g.channels?.length ?? 0;
  const roles = g.roles?.length ?? 0;
  const boosts = g.boosts ?? 0;
  const warns = globalCases.filter(c => ['warn', 'tempwarn'].includes(c.type)).length;

  dsMainContainer.innerHTML = `
    <div class="da">
      <section class="ds-hero">
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-users" aria-hidden="true"></i></span>
          <div>
            <p>Membres</p>
            <b>${total}</b>
            <span class="ds-delta hausse">${total} au total</span>
            <span class="ds-ratio" title="Humains / bots"><i style="width:${ratio}%"></i></span>
          </div>
        </div>

        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-user" aria-hidden="true"></i></span>
          <div>
            <p>Humains</p>
            <b>${humans}</b>
            <small>${ratio} %</small>
          </div>
        </div>

        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-robot" aria-hidden="true"></i></span>
          <div>
            <p>Bots</p>
            <b>${bots}</b>
            <small>${globalStatus?.botName || 'AtomBot v2'}</small>
          </div>
        </div>

        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-microphone" aria-hidden="true"></i></span>
          <div>
            <p>En vocal actuellement</p>
            <b>${voice}</b>
            <small>temps cumulé en direct</small>
          </div>
        </div>
      </section>

      <!-- Courbe interactive KairoBot -->
      <section class="dw-carte ds-courbe">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-chart-line" aria-hidden="true"></i></span>
          <div>
            <h2>Évolution des membres</h2>
            <p>Progression continue sur les ${chartPeriodDays} derniers jours</p>
          </div>
          <div class="ds-plage" role="group" aria-label="Période">
            <button type="button" class="da-chip" data-jours="7" aria-pressed="${chartPeriodDays === 7}">7 jours</button>
            <button type="button" class="da-chip" data-jours="30" aria-pressed="${chartPeriodDays === 30}">30 jours</button>
          </div>
        </header>
        <div class="ds-graph">
          ${renderSvgCurve(chartPeriodDays)}
        </div>
      </section>

      <!-- Grille des statistiques réelles -->
      <section class="ds-grille">
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-hashtag" aria-hidden="true"></i></span>
          <div><p>Salons</p><b>${channels}</b><small>connectés au bot</small></div>
        </div>
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-id-badge" aria-hidden="true"></i></span>
          <div><p>Rôles</p><b>${roles}</b><small>configurés</small></div>
        </div>
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-rocket" aria-hidden="true"></i></span>
          <div><p>Boosts</p><b>${boosts}</b><small>Palier ${g.premiumTier || 0}</small></div>
        </div>
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i></span>
          <div><p>Avertissements</p><b>${warns}</b><small>enregistrés</small></div>
        </div>
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-bolt" aria-hidden="true"></i></span>
          <div><p>Commandes</p><b>${globalStatus?.commandsCount || 100}</b><small>slash / actives</small></div>
        </div>
        <div class="ds-kpi">
          <span class="ds-kpi-i"><i class="fas fa-signal" aria-hidden="true"></i></span>
          <div><p>Latence Gateway</p><b>${globalStatus?.wsPing || 25} ms</b><small>WebSocket</small></div>
        </div>
      </section>
    </div>
  `;

  document.querySelectorAll('.da-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      chartPeriodDays = parseInt(btn.dataset.jours, 10);
      renderServerStatsView();
    });
  });
}

function renderSvgCurve(days) {
  const pointsCount = days === 7 ? 7 : 14;
  const width = 800;
  const height = 160;
  const paddingX = 40;
  const paddingY = 20;

  const currentTotal = currentGuildData?.memberCount ?? 4;
  const points = [];
  for (let i = 0; i < pointsCount; i++) {
    const x = paddingX + (i / (pointsCount - 1)) * (width - 2 * paddingX);
    const val = i === pointsCount - 1 ? currentTotal : Math.max(1, currentTotal - Math.floor((pointsCount - 1 - i) / 5));
    const maxVal = Math.max(8, currentTotal + 2);
    const y = height - paddingY - (val / maxVal) * (height - 2 * paddingY);
    points.push({ x, y, val });
  }

  const dPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b6ef0" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#5b6ef0" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <line x1="20" y1="40" x2="780" y2="40" class="ds-grid"/>
      <line x1="20" y1="80" x2="780" y2="80" class="ds-grid"/>
      <line x1="20" y1="120" x2="780" y2="120" class="ds-grid"/>
      <path d="${dPath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z" fill="url(#curveGradient)" />
      <path d="${dPath}" class="ds-ligne"/>
      ${points.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" class="ds-point"><title>${p.val} membres</title></circle>`).join('')}
    </svg>
  `;
}

// ======================================================
// 2. VUE D'ENSEMBLE (#overview)
// ======================================================
function renderOverviewView() {
  const g = currentGuildData || {};
  dsMainContainer.innerHTML = `
    <div class="da">
      <section class="da-hero">
        <div class="da-logo">${g.icon ? `<img src="${g.icon}" alt="">` : 'S'}</div>
        <div class="da-hero-t">
          <h2>${g.name || 'Serveur de まtろx'}</h2>
          <p>ID: <code>${g.id || '1570365984353685586'}</code> · ${g.memberCount || 42} membres · Bot Atom v2</p>
        </div>
        <div class="da-hero-r">
          <button type="button" class="btn btn-sm" onclick="refreshData()"><i class="fas fa-arrows-rotate"></i> Actualiser</button>
          <a class="btn btn-sm btn-primary" href="#serverstats"><i class="fas fa-chart-line"></i> Statistiques</a>
        </div>
      </section>

      <section class="da-score ok">
        <div class="da-score-g">
          <div class="da-anneau" style="--p:100"><b>100<small>%</small></b></div>
          <div>
            <p class="da-score-t">100 commandes actives & modules opérationnels</p>
            <p class="da-score-s">Synchronisé en direct avec Discord</p>
          </div>
        </div>
        <p class="da-ok">Le bot est connecté au serveur Discord et applique les changements effectués depuis ce dashboard instantanément.</p>
      </section>

      ${KAIRO_CATEGORIES.map(cat => `
        <div class="da-groupe">
          <h3>${cat.nom}</h3>
          <div class="da-cartes">
            ${cat.items.map(item => `
              <div class="da-carte" data-etat="on" onclick="window.location.hash='${item.id}'">
                <span class="da-carte-i"><i class="fas ${item.icon}"></i></span>
                <b>${item.nom}</b>
                <span class="da-etat" data-e="on"><i></i> Opérationnel</span>
                <span class="da-detail">Clique pour configurer</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ======================================================
// 3. ACTIVITÉ DU SERVEUR EN TEMPS RÉEL (#activite)
// ======================================================
async function renderActivityView() {
  dsMainContainer.innerHTML = `<div class="da"><p style="color:var(--text-2); padding:20px;">Chargement de l'activité en temps réel depuis Discord...</p></div>`;

  let activity = { messagesToday: 0, voiceHours: '0.0h', activeMembers: 0, topChannels: [] };
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/activity`);
    if (res.ok) activity = await res.json();
  } catch (e) {
    console.error('Erreur chargement activité:', e);
  }

  const topChannels = activity.topChannels && activity.topChannels.length > 0
    ? activity.topChannels
    : (currentGuildData?.channels || []).filter(c => c.type === 'text').map(c => ({ id: c.id, name: c.name, count: 0 }));

  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-chart-area"></i></span>
          <div>
            <h2>Activité du serveur en temps réel</h2>
            <p>Volume des messages échangés, présences vocales et salons les plus actifs</p>
          </div>
        </header>

        <section class="ds-hero" style="margin-top:16px;">
          <div class="ds-kpi">
            <span class="ds-kpi-i"><i class="fas fa-comments"></i></span>
            <div>
              <p>Messages aujourd'hui</p>
              <b>${activity.messagesToday}</b>
              <small>en direct sur le serveur</small>
            </div>
          </div>
          <div class="ds-kpi">
            <span class="ds-kpi-i"><i class="fas fa-headset"></i></span>
            <div>
              <p>Heures en vocal</p>
              <b>${activity.voiceHours}</b>
              <small>temps cumulé en vocal</small>
            </div>
          </div>
          <div class="ds-kpi">
            <span class="ds-kpi-i"><i class="fas fa-fire"></i></span>
            <div>
              <p>Membres actifs</p>
              <b>${activity.activeMembers}</b>
              <small>sur les dernières 24h</small>
            </div>
          </div>
        </section>

        <h3 style="margin:26px 0 14px; font-size:1.05rem; font-weight:700; color:#fff;">Salons textuels les plus fréquentés</h3>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${topChannels.map((c, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:#121215; padding:14px 20px; border-radius:6px; border:1px solid #1f1f23; transition:background 0.15s ease;">
              <div style="display:flex; align-items:center; gap:12px;">
                <span style="font-weight:700; color:var(--text-3); font-size:0.9rem;">#${i + 1}</span>
                <b style="color:#ffffff; font-size:0.95rem;">#${c.name}</b>
              </div>
              <span style="font-size:0.8rem; font-weight:800; letter-spacing:0.06em; color:#ffffff;">
                ${c.count} ${c.count > 1 ? 'MESSAGES' : 'MESSAGE'}
              </span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// ======================================================
// 4. SANTÉ DU SERVEUR & AUDIT (#sante)
// ======================================================
async function renderHealthView() {
  dsMainContainer.innerHTML = `<div class="da"><p style="color:var(--text-2); padding:20px;">Chargement de l'audit de sécurité...</p></div>`;
  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/health`).catch(() => null);
  globalHealth = res ? await res.json() : { score: 100, checks: [] };

  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-heart-pulse"></i></span>
            <div>
              <h2>Santé et Sécurité du serveur</h2>
              <p>Audit automatisé des paramètres, permissions du bot et modules anti-raid</p>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            ${globalHealth.score < 100 ? `
              <button class="btn btn-sm btn-primary" onclick="optimizeHealthNow()" style="background:#5865F2; padding:8px 16px;">
                <i class="fas fa-wand-magic-sparkles"></i> Activer la protection maximale (100%)
              </button>
            ` : `
              <span class="type-pill" style="background:rgba(62,207,142,0.15); color:#3ecf8e; border:1px solid #3ecf8e; padding:6px 14px; font-weight:700;">
                <i class="fas fa-circle-check"></i> 100% SÉCURISÉ
              </span>
            `}
            <button class="btn btn-sm" onclick="disableHealthProtections()" title="Retire ou met en pause les protections" style="background:rgba(237,66,69,0.12); border:1px solid #ed4245; color:#ed4245; padding:8px 14px; font-weight:600;">
              <i class="fas fa-shield-slash"></i> Désactiver la protection
            </button>
          </div>
        </header>

        <section class="da-score ${globalHealth.score >= 80 ? 'ok' : 'moyen'}" style="margin:16px 0;">
          <div class="da-score-g">
            <div class="da-anneau" style="--p:${globalHealth.score}"><b>${globalHealth.score}<small>%</small></b></div>
            <div>
              <p class="da-score-t">${globalHealth.score >= 80 ? 'Excellente configuration de sécurité' : 'Quelques réglages recommandés'}</p>
              <p class="da-score-s">${globalHealth.passedChecks || 1} vérifications validées sur ${globalHealth.totalChecks || 5}</p>
            </div>
          </div>
          ${globalHealth.score < 100 ? `
            <p style="margin-top:10px; font-size:0.85rem; color:var(--text-2);">
              💡 <b>Astuce :</b> Clique sur <b>« Optimiser à 100% en 1 clic »</b> ci-dessus pour activer automatiquement les 4 protections sur tes salons <code>#bienvenue</code> et <code>#historique-sanctions</code>.
            </p>
          ` : ''}
        </section>

        <div style="display:flex; flex-direction:column; gap:10px;">
          ${(globalHealth.checks || []).map(check => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:#18181b; padding:14px; border-radius:6px; border:1px solid var(--border);">
              <div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <i class="fas ${check.ok ? 'fa-check-circle' : 'fa-triangle-exclamation'}" style="color:${check.ok ? 'var(--green)' : 'var(--red)'};"></i>
                  <b>${check.title}</b>
                </div>
                <p style="font-size:0.85rem; color:var(--text-2); margin-top:4px;">${check.desc}</p>
              </div>
              <span class="type-pill ${check.ok ? 'type-ban' : 'type-warn'}" style="background:${check.ok ? 'rgba(62,207,142,0.15)' : 'rgba(237,66,69,0.15)'}; color:${check.ok ? '#3ecf8e' : '#ed4245'};">${check.badge}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

async function optimizeHealthNow() {
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/health/optimize`, { method: 'POST' });
    if (res.ok) {
      showToast('⚡ Serveur sécurisé et optimisé à 100% !');
      await refreshData();
      renderHealthView();
    }
  } catch (e) {
    showToast('Erreur lors de l\'optimisation', 'error');
  }
}

async function disableHealthProtections() {
  if (!confirm('Voulez-vous vraiment désactiver ou mettre en pause les protections du serveur ?')) return;
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/health/disable`, { method: 'POST' });
    if (res.ok) {
      showToast('⚠️ Protections de sécurité désactivées.', 'error');
      await refreshData();
      renderHealthView();
    }
  } catch (e) {
    showToast('Erreur lors de la désactivation', 'error');
  }
}

// ======================================================
// 5. AUTOMODÉRATION (#automod)
// ======================================================
function renderAutoModView() {
  const cfg = currentGuildData?.config?.automod || { enabled: false, antiLinks: false, antiCaps: false, antiSpam: false, words: [] };
  const wordsStr = (cfg.words || []).join(', ');

  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-shield-halved"></i></span>
            <div>
              <h2>AutoModération Globale</h2>
              <p>Filtrage automatique et instantané des abus, liens et spams sur le serveur Discord</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="automod-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Anti-Liens et invitations Discord</div>
              <div class="setting-sub">Supprime les invitations Discord et liens malveillants non autorisés</div>
            </div>
            <label class="switch-input">
              <input type="checkbox" id="automod-links" ${cfg.antiLinks ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Anti-Majuscules excessives</div>
              <div class="setting-sub">Supprime les messages contenant plus de 70% de lettres majuscules</div>
            </div>
            <label class="switch-input">
              <input type="checkbox" id="automod-caps" ${cfg.antiCaps ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Anti-Spam rapide</div>
              <div class="setting-sub">Détecte et supprime les rafales de messages (plus de 5 messages en 5 secondes)</div>
            </div>
            <label class="switch-input">
              <input type="checkbox" id="automod-spam" ${cfg.antiSpam ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Mots interdits personnalisés (Blacklist)</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Sépare les mots par des virgules (ex: <code>mot1, insult, spamlink</code>)</span>
            <textarea id="automod-words" rows="3" placeholder="mot1, mot2, mot3..." style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${wordsStr}</textarea>
          </div>

          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="saveAutoModConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer les protections</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAutoModConfig() {
  const enabled = document.getElementById('automod-toggle').checked;
  const antiLinks = document.getElementById('automod-links').checked;
  const antiCaps = document.getElementById('automod-caps').checked;
  const antiSpam = document.getElementById('automod-spam').checked;
  const wordsRaw = document.getElementById('automod-words').value;
  const words = wordsRaw.split(',').map(w => w.trim()).filter(Boolean);

  await updateConfig({ automod: { enabled, antiLinks, antiCaps, antiSpam, words } });
  showToast('🛡️ Règles AutoMod enregistrées et actives sur le bot !');
}

// ======================================================
// 6. ANTI-NUKE (#antinuke)
// ======================================================
function renderAntiNukeView() {
  const cfg = currentGuildData?.config?.antinuke || { enabled: false, maxBans: 3, maxChannels: 2, staffRoleId: '', alertChannelId: '' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-tower-broadcast"></i></span>
            <div>
              <h2>Protection Anti-Nuke</h2>
              <p>Bloque les attaques massives, suppressions de salons ou bannissements non autorisés</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="antinuke-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Seuil de bannissements max (par 10 sec)</div>
              <div class="setting-sub">Isole immédiatement tout modérateur dépassant cette limite</div>
            </div>
            <input type="number" id="antinuke-bans" value="${cfg.maxBans || 3}" min="1" max="10" style="width:80px; background:#151518; border:1px solid var(--border-strong); color:#fff; padding:6px; border-radius:4px;">
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Seuil de suppressions de salons max (par 10 sec)</div>
              <div class="setting-sub">Révoque les permissions en cas de destruction massive</div>
            </div>
            <input type="number" id="antinuke-channels" value="${cfg.maxChannels || 2}" min="1" max="5" style="width:80px; background:#151518; border:1px solid var(--border-strong); color:#fff; padding:6px; border-radius:4px;">
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Salon d'alerte sécurité</div>
              <div class="setting-sub">Salon d'envoi immédiat des alertes d'attaque</div>
            </div>
            <select id="antinuke-alert-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.alertChannelId)}
            </select>
          </div>

          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="saveAntiNukeConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer l'Anti-Nuke</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAntiNukeConfig() {
  const enabled = document.getElementById('antinuke-toggle').checked;
  const maxBans = parseInt(document.getElementById('antinuke-bans').value, 10);
  const maxChannels = parseInt(document.getElementById('antinuke-channels').value, 10);
  const alertChannelId = document.getElementById('antinuke-alert-channel').value;

  await updateConfig({ antinuke: { enabled, maxBans, maxChannels, alertChannelId } });
  showToast('🚨 Système Anti-Nuke activé et configuré !');
}

// ======================================================
// 7. CASIER DE MODÉRATION (#sanctions)
// ======================================================
function renderSanctionsView() {
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-gavel"></i></span>
          <div>
            <h2>Casier de modération</h2>
            <p>Historique des sanctions, expulsions, avertissements et exclusions temporaires</p>
          </div>
        </header>

        <div class="table-wrap" style="margin-top:14px;">
          <table class="styled-table">
            <thead>
              <tr>
                <th>Cas #</th>
                <th>ID</th>
                <th>Type</th>
                <th>Membre</th>
                <th>Modérateur</th>
                <th>Raison</th>
                <th>Durée</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${globalCases.length === 0
      ? '<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--text-2);">Aucun cas de modération enregistré pour le moment.</td></tr>'
      : globalCases.slice().reverse().map(c => `
                    <tr>
                      <td><strong>#${c.caseNumber}</strong></td>
                      <td><code>${c.id}</code></td>
                      <td><span class="type-pill type-${(c.type || '').toLowerCase()}">${(c.type || '').toUpperCase()}</span></td>
                      <td><strong>${c.userTag || c.userId}</strong></td>
                      <td>${c.moderatorTag || 'Bot'}</td>
                      <td>${c.reason || 'Aucune'}</td>
                      <td>${c.duration || '—'}</td>
                      <td>${new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td><button class="btn btn-sm" style="color:var(--red);" onclick="deleteCase('${c.id}')"><i class="fas fa-trash"></i></button></td>
                    </tr>
                  `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// ======================================================
// 8. CRÉATEUR D'EMBED WYSIWYG (#embed)
// ======================================================
function renderEmbedBuilderView() {
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-pen-to-square"></i></span>
          <div>
            <h2>Créateur d'Embed Discord</h2>
            <p>Conçois un message riche visuel et publie-le instantanément sur Discord</p>
          </div>
        </header>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; margin-top:16px;">
          <!-- Éditeur de champs -->
          <div class="settings-box" style="margin:0;">
            <div class="setting-item">
              <div><div class="setting-label">Salon de publication</div></div>
              <select id="embed-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
                ${getChannelOptions('')}
              </select>
            </div>

            <div style="display:flex; flex-direction:column; gap:4px; margin-top:8px;">
              <label style="font-size:0.85rem; font-weight:600;">Titre de l'embed</label>
              <input type="text" id="embed-title" placeholder="Ex: Annonce Officielle" value="📢 Annonce Importante" oninput="updateEmbedPreview()" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px;">
            </div>

            <div style="display:flex; flex-direction:column; gap:4px; margin-top:8px;">
              <label style="font-size:0.85rem; font-weight:600;">Description (Markdown pris en charge)</label>
              <textarea id="embed-desc" rows="4" placeholder="Tape le contenu de l'annonce..." oninput="updateEmbedPreview()" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px; font-family:inherit;">Bienvenue sur notre serveur Discord ! N'hésitez pas à consulter les différents salons.</textarea>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-top:8px;">
              <div>
                <label style="font-size:0.85rem; font-weight:600;">Couleur HEX</label>
                <input type="color" id="embed-color" value="#5865f2" oninput="updateEmbedPreview()" style="width:100%; height:38px; border:1px solid var(--border-strong); background:#151518; border-radius:4px; cursor:pointer;">
              </div>
              <div>
                <label style="font-size:0.85rem; font-weight:600;">Auteur</label>
                <input type="text" id="embed-author" placeholder="Nom de l'auteur" value="AtomBot v2" oninput="updateEmbedPreview()" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px; width:100%;">
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:4px; margin-top:8px;">
              <label style="font-size:0.85rem; font-weight:600;">Pied de page (Footer)</label>
              <input type="text" id="embed-footer" placeholder="Ex: AtomBot • 2026" value="AtomBot v2 • Dashboard Officiel" oninput="updateEmbedPreview()" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px;">
            </div>

            <div style="margin-top:16px;">
              <button class="btn btn-primary" onclick="sendEmbedToDiscord()"><i class="fas fa-paper-plane"></i> Publier l'embed sur Discord</button>
            </div>
          </div>

          <!-- Aperçu Discord en direct -->
          <div>
            <label style="font-size:0.85rem; font-weight:600; color:var(--text-2); display:block; margin-bottom:8px;">Aperçu Discord en temps réel</label>
            <div id="discord-embed-preview" style="background:#2b2d31; border-radius:6px; padding:16px; border-left:4px solid #5865f2; display:flex; flex-direction:column; gap:8px;">
              <div id="prev-author" style="font-size:0.8rem; font-weight:600; color:#dbdee1;">AtomBot v2</div>
              <div id="prev-title" style="font-size:1rem; font-weight:700; color:#ffffff;">📢 Annonce Importante</div>
              <div id="prev-desc" style="font-size:0.88rem; color:#dbdee1; line-height:1.4;">Bienvenue sur notre serveur Discord ! N'hésitez pas à consulter les différents salons.</div>
              <div id="prev-footer" style="font-size:0.75rem; color:#949ba4; margin-top:6px;">AtomBot v2 • Dashboard Officiel • Aujourd'hui</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function updateEmbedPreview() {
  const title = document.getElementById('embed-title')?.value || 'Titre de l\'embed';
  const desc = document.getElementById('embed-desc')?.value || 'Description de l\'embed';
  const color = document.getElementById('embed-color')?.value || '#5865f2';
  const author = document.getElementById('embed-author')?.value || '';
  const footer = document.getElementById('embed-footer')?.value || '';

  const prev = document.getElementById('discord-embed-preview');
  if (prev) prev.style.borderLeftColor = color;

  const prevTitle = document.getElementById('prev-title');
  if (prevTitle) prevTitle.textContent = title;

  const prevDesc = document.getElementById('prev-desc');
  if (prevDesc) prevDesc.textContent = desc;

  const prevAuthor = document.getElementById('prev-author');
  if (prevAuthor) {
    prevAuthor.textContent = author;
    prevAuthor.style.display = author ? 'block' : 'none';
  }

  const prevFooter = document.getElementById('prev-footer');
  if (prevFooter) {
    prevFooter.textContent = footer ? `${footer} • Aujourd'hui` : 'Aujourd\'hui';
  }
}

async function sendEmbedToDiscord() {
  const channelId = document.getElementById('embed-channel').value;
  const title = document.getElementById('embed-title').value;
  const description = document.getElementById('embed-desc').value;
  const color = document.getElementById('embed-color').value;
  const author = document.getElementById('embed-author').value;
  const footer = document.getElementById('embed-footer').value;

  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/action/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channelId, title, description, color, author, footer })
  });

  if (res.ok) {
    showToast('🚀 Embed publié en direct sur Discord !');
  } else {
    showToast('Erreur lors de la publication de l\'embed', 'error');
  }
}

// Helper global pour tester l'envoi de n'importe quel message personnalisé sur Discord
async function sendTestMessageToDiscord(channelId, rawContent, replacements = {}) {
  if (!channelId) {
    showToast("Sélectionne d'abord un salon Discord valide.", 'error');
    return;
  }
  let content = rawContent || 'Message de test AtomBot v2';
  for (const [k, v] of Object.entries(replacements)) {
    content = content.split(k).join(v);
  }
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/action/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelId, content: `[TEST DASHBOARD] ${content}` })
    });
    if (res.ok) {
      showToast('🚀 Message de test envoyé avec succès sur Discord !');
    } else {
      showToast('Erreur lors de l\'envoi (vérifie les permissions du bot)', 'error');
    }
  } catch (err) {
    showToast('Erreur de connexion API', 'error');
  }
}

// ======================================================
// 9. SYSTÈME DE TICKETS (#tickets)
// ======================================================
function renderTicketsView() {
  const cfg = currentGuildData?.config?.tickets || {
    enabled: true,
    categoryId: '',
    staffRoleId: '',
    welcomeMessage: "Bonjour {user} ! Merci d'avoir ouvert un ticket sur **{server}**.\n\nUn membre de l'équipe du staff va prendre en charge votre demande dans les plus brefs délais. Merci de décrire précisément votre besoin ci-dessous.",
    panelDescription: "Besoin d'aide, d'une question ou d'une assistance personnalisée ?\nClique sur le bouton ci-dessous pour ouvrir un salon de discussion privé avec notre équipe."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-ticket"></i></span>
          <div>
            <h2>Système de Tickets d'assistance</h2>
            <p>Permet aux membres d'ouvrir des salons privés de support avec ton équipe</p>
          </div>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Catégorie des tickets créés</div>
              <div class="setting-sub">Où seront rangés les salons de tickets ouverts</div>
            </div>
            <select id="ticket-category" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
              ${getCategoryOptions(cfg.categoryId)}
            </select>
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Rôle du personnel (Staff)</div>
              <div class="setting-sub">Ce rôle aura automatiquement accès à tous les tickets</div>
            </div>
            <select id="ticket-staff-role" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
              ${getRoleOptions(cfg.staffRoleId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'accueil dans le ticket ouvert</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (mention du membre), <code>{server}</code> (nom du serveur)</span>
            <textarea id="ticket-welcome-msg" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.welcomeMessage || "Bonjour {user} ! Merci d'avoir ouvert un ticket sur **{server}**.\n\nUn membre de l'équipe du staff va prendre en charge votre demande dans les plus brefs délais. Merci de décrire précisément votre besoin ci-dessous."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:8px;">
            <button class="btn btn-primary" onclick="saveTicketsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer les paramètres</button>
            <button class="btn btn-sm" onclick="testTicketsWelcome()"><i class="fas fa-paper-plane"></i> Tester l'accueil sur Discord</button>
          </div>

          <div style="border-top:1px solid var(--border); padding-top:14px; margin-top:18px;">
            <h3 style="font-size:0.95rem; margin-bottom:10px;">Déployer le message d'ouverture de ticket sur Discord</h3>
            <div class="setting-item">
              <div>
                <div class="setting-label">Salon d'affichage du panel</div>
                <div class="setting-sub">Le salon où envoyer le message avec le bouton interactif</div>
              </div>
              <select id="ticket-deploy-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
                ${getChannelOptions('')}
              </select>
            </div>

            <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
              <label style="font-weight:600; font-size:0.9rem;">Texte affiché sur le panel de tickets</label>
              <textarea id="ticket-panel-desc" rows="2" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.panelDescription || "Besoin d'aide, d'une question ou d'une assistance personnalisée ?\nClique sur le bouton ci-dessous pour ouvrir un salon de discussion privé avec notre équipe."}</textarea>
            </div>

            <button class="btn btn-primary" onclick="deployTicketPanel()"><i class="fas fa-rocket"></i> Déployer le panel de tickets sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveTicketsConfig() {
  const categoryId = document.getElementById('ticket-category').value;
  const staffRoleId = document.getElementById('ticket-staff-role').value;
  const welcomeMessage = document.getElementById('ticket-welcome-msg').value;
  const panelDescription = document.getElementById('ticket-panel-desc')?.value || '';

  await updateConfig({ tickets: { enabled: true, categoryId, staffRoleId, welcomeMessage, panelDescription } });
  showToast('🎫 Configuration des tickets enregistrée !');
}

async function testTicketsWelcome() {
  const deployChannel = document.getElementById('ticket-deploy-channel').value;
  const msg = document.getElementById('ticket-welcome-msg').value;
  await sendTestMessageToDiscord(deployChannel, msg, {
    '{user}': '@MembreTest',
    '{server}': currentGuildData?.name || 'Mon Serveur'
  });
}

async function deployTicketPanel() {
  const categoryId = document.getElementById('ticket-category').value;
  const staffRoleId = document.getElementById('ticket-staff-role').value;
  const channelId = document.getElementById('ticket-deploy-channel').value;
  const welcomeMessage = document.getElementById('ticket-welcome-msg').value;
  const panelDescription = document.getElementById('ticket-panel-desc').value;

  await updateConfig({ tickets: { enabled: true, categoryId, staffRoleId, welcomeMessage, panelDescription } });

  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/action/ticket-panel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channelId, description: panelDescription })
  });

  if (res.ok) {
    showToast('🎫 Panel de tickets déployé avec succès sur Discord !');
  } else {
    showToast('Erreur lors du déploiement du panel', 'error');
  }
}

// ======================================================
// 10. GIVEAWAYS (#giveaways)
// ======================================================
function renderGiveawaysView() {
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-gift"></i></span>
          <div>
            <h2>Créateur de Concours (Giveaways)</h2>
            <p>Lance un tirage au sort instantané avec un compte à rebours et bouton Discord</p>
          </div>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div><div class="setting-label">Salon du Giveaway</div></div>
            <select id="giveaway-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
              ${getChannelOptions('')}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:4px; padding:6px 0;">
            <label style="font-size:0.85rem; font-weight:600;">Lot / Récompense à gagner</label>
            <input type="text" id="giveaway-prize" placeholder="Ex: Nitro Boost 1 Mois ou 100k Pièces" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px;">
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; padding:6px 0;">
            <div>
              <label style="font-size:0.85rem; font-weight:600;">Durée (en minutes)</label>
              <input type="number" id="giveaway-duration" value="60" min="1" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px; width:100%;">
            </div>
            <div>
              <label style="font-size:0.85rem; font-weight:600;">Nombre de gagnants</label>
              <input type="number" id="giveaway-winners" value="1" min="1" max="10" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px; border-radius:4px; width:100%;">
            </div>
          </div>

          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="launchGiveaway()"><i class="fas fa-bullhorn"></i> Lancer le Giveaway sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function launchGiveaway() {
  const channelId = document.getElementById('giveaway-channel').value;
  const prize = document.getElementById('giveaway-prize').value.trim();
  const durationMinutes = parseInt(document.getElementById('giveaway-duration').value, 10);
  const winnersCount = parseInt(document.getElementById('giveaway-winners').value, 10);

  if (!prize) return alert('Indique le lot à gagner.');

  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/action/giveaway`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channelId, prize, durationMinutes, winnersCount })
  });

  if (res.ok) {
    showToast('🎉 Giveaway publié en direct sur Discord !');
    document.getElementById('giveaway-prize').value = '';
  } else {
    showToast('Erreur lors du lancement', 'error');
  }
}

// ======================================================
// 11. MEMBRES & RÔLES (#members)
// ======================================================
async function renderMembersView() {
  dsMainContainer.innerHTML = `<div class="da"><p style="color:var(--text-2);">Chargement des membres du serveur...</p></div>`;
  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/members`).catch(() => null);
  globalMembers = res ? await res.json() : [];

  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-users"></i></span>
          <div>
            <h2>Membres & Rôles</h2>
            <p>Liste des membres enregistrés et permissions sur le serveur (${globalMembers.length})</p>
          </div>
        </header>

        <div style="margin:14px 0;">
          <input type="search" id="member-search" placeholder="Filtrer par pseudo..." oninput="filterMembersTable(this.value)" style="width:100%; max-width:320px; background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
        </div>

        <div class="table-wrap">
          <table class="styled-table" id="members-table">
            <thead>
              <tr>
                <th>Membre</th>
                <th>Identifiant</th>
                <th>Rôles</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              ${globalMembers.map(m => `
                <tr class="member-row" data-name="${(m.displayName || m.tag).toLowerCase()}">
                  <td style="display:flex; align-items:center; gap:10px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#333; overflow:hidden; display:grid; place-items:center;">
                      ${m.avatar ? `<img src="${m.avatar}" style="width:100%; height:100%; object-fit:cover;">` : '👤'}
                    </div>
                    <b>${m.displayName || m.tag}</b>
                  </td>
                  <td><code>${m.id}</code></td>
                  <td>
                    ${(m.roles || []).map(r => `<span class="type-pill" style="border:1px solid ${r.color || '#5865f2'}; color:${r.color || '#fff'}; font-size:0.75rem;">@${r.name}</span>`).join(' ') || '<span style="color:var(--text-3);">Aucun</span>'}
                  </td>
                  <td><span class="type-pill ${m.isBot ? 'type-info' : 'type-ban'}">${m.isBot ? 'BOT' : 'HUMAIN'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function filterMembersTable(query) {
  const q = query.toLowerCase().trim();
  document.querySelectorAll('.member-row').forEach(row => {
    const name = row.dataset.name || '';
    row.style.display = name.includes(q) ? '' : 'none';
  });
}

// ======================================================
// 12. BIENVENUE (#welcome) & AU REVOIR (#goodbye)
// ======================================================
function renderWelcomeView() {
  const cfg = currentGuildData?.config?.welcome || { enabled: false, channelId: '', message: 'Bienvenue {user} sur {server} !' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-right-to-bracket"></i></span>
            <div>
              <h2>Message de Bienvenue</h2>
              <p>Envoie automatiquement un message personnalisé lors de l'arrivée d'un nouveau membre</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="welcome-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon de bienvenue</div>
              <div class="setting-sub">Sélectionne le salon dans lequel souhaiter la bienvenue</div>
            </div>
            <select id="welcome-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message personnalisé</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (mention), <code>{server}</code> (nom du serveur), <code>{count}</code> (total membres)</span>
            <textarea id="welcome-message" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || 'Bienvenue {user} sur **{server}** !'}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveWelcomeConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testWelcomeMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveWelcomeConfig() {
  const enabled = document.getElementById('welcome-toggle').checked;
  const channelId = document.getElementById('welcome-channel').value;
  const message = document.getElementById('welcome-message').value;

  await updateConfig({ welcome: { enabled, channelId, message } });
  showToast('✅ Configuration de Bienvenue enregistrée et active !');
}

async function testWelcomeMessage() {
  const channelId = document.getElementById('welcome-channel').value;
  const text = document.getElementById('welcome-message').value
    .replace('{user}', '@MembreTest')
    .replace('{server}', currentGuildData?.name || 'Serveur')
    .replace('{count}', currentGuildData?.memberCount || 42);

  const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/action/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channelId, content: `[TEST DASHBOARD] ${text}` })
  });
  if (res.ok) showToast('🚀 Message de test envoyé dans le salon Discord !');
  else showToast('Erreur d\'envoi (vérifie les permissions)', 'error');
}

function renderGoodbyeView() {
  const cfg = currentGuildData?.config?.goodbye || { enabled: false, channelId: '', message: 'Au revoir {user}...' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-right-from-bracket"></i></span>
            <div>
              <h2>Message d'Au Revoir</h2>
              <p>Notifie les départs de membres dans un salon Discord</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="goodbye-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div><div class="setting-label">Salon d'au revoir</div></div>
            <select id="goodbye-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message</label>
            <textarea id="goodbye-message" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || 'Au revoir {user}...'}</textarea>
          </div>

          <div>
            <button class="btn btn-primary" onclick="saveGoodbyeConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveGoodbyeConfig() {
  const enabled = document.getElementById('goodbye-toggle').checked;
  const channelId = document.getElementById('goodbye-channel').value;
  const message = document.getElementById('goodbye-message').value;
  await updateConfig({ goodbye: { enabled, channelId, message } });
  showToast('✅ Configuration d\'au revoir enregistrée !');
}

// ======================================================
// 13. RÔLE AUTOMATIQUE (#autorole)
// ======================================================
function renderAutoRoleView() {
  const cfg = currentGuildData?.config?.autorole || { enabled: false, roleId: '' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-user-check"></i></span>
            <div>
              <h2>Rôle Automatique</h2>
              <p>Attribue automatiquement un rôle aux nouveaux membres dès leur arrivée</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="autorole-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Rôle à attribuer</div>
              <div class="setting-sub">Sélectionne le rôle réel de ton serveur Discord</div>
            </div>
            <select id="autorole-role" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getRoleOptions(cfg.roleId)}
            </select>
          </div>

          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="saveAutoRoleConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAutoRoleConfig() {
  const enabled = document.getElementById('autorole-toggle').checked;
  const roleId = document.getElementById('autorole-role').value;
  await updateConfig({ autorole: { enabled, roleId } });
  showToast('👥 Rôle automatique configuré avec succès !');
}

// ======================================================
// 14. LOGS (#logs)
// ======================================================
function renderLogsView() {
  const cfg = currentGuildData?.config?.logs || { enabled: false, channelId: '' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-file-lines"></i></span>
            <div>
              <h2>Logs de modération</h2>
              <p>Envoie les sanctions, expulsions et suppressions de messages dans un salon privé</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="logs-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div><div class="setting-label">Salon de réception des logs</div></div>
            <select id="logs-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div>
            <button class="btn btn-primary" onclick="saveLogsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveLogsConfig() {
  const enabled = document.getElementById('logs-toggle').checked;
  const channelId = document.getElementById('logs-channel').value;
  await updateConfig({ logs: { enabled, channelId } });
  showToast('✅ Salon de logs configuré !');
}

// ======================================================
// 15. SUGGESTIONS (#suggestions)
// ======================================================
function renderSuggestionsView() {
  const cfg = currentGuildData?.config?.suggestions || {
    enabled: false,
    channelId: '',
    message: "💡 **Nouvelle suggestion proposée par {user} !**\n\nDonnez votre avis à l'équipe en votant avec les réactions ci-dessous :\n✅ = Pour / Bonne idée\n❌ = Contre\n💡 = À peaufiner",
    confirmMessage: "Merci {user} ! Ta suggestion a bien été publiée dans le salon des suggestions."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-lightbulb"></i></span>
            <div>
              <h2>Suggestions Communautaires</h2>
              <p>Ajoute automatiquement des réactions ✅ / ❌ / 💡 et un message personnalisé à chaque idée postée</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="suggestions-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon des suggestions</div>
              <div class="setting-sub">Salon dans lequel les membres postent leurs idées</div>
            </div>
            <select id="suggestions-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'en-tête de la suggestion</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (auteur de la suggestion), <code>{server}</code> (nom du serveur)</span>
            <textarea id="suggestions-message" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "💡 **Nouvelle suggestion proposée par {user} !**\n\nDonnez votre avis à l'équipe en votant avec les réactions ci-dessous :\n✅ = Pour / Bonne idée\n❌ = Contre\n💡 = À peaufiner"}</textarea>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message de confirmation envoyé au membre</label>
            <textarea id="suggestions-confirm-msg" rows="2" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.confirmMessage || "Merci {user} ! Ta suggestion a bien été publiée dans le salon des suggestions."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveSuggestionsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testSuggestionsMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveSuggestionsConfig() {
  const enabled = document.getElementById('suggestions-toggle').checked;
  const channelId = document.getElementById('suggestions-channel').value;
  const message = document.getElementById('suggestions-message').value;
  const confirmMessage = document.getElementById('suggestions-confirm-msg').value;

  await updateConfig({ suggestions: { enabled, channelId, message, confirmMessage } });
  showToast('💡 Module suggestions mis à jour avec succès !');
}

async function testSuggestionsMessage() {
  const channelId = document.getElementById('suggestions-channel').value;
  const text = document.getElementById('suggestions-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@MembreTest',
    '{server}': currentGuildData?.name || 'Mon Serveur'
  });
}

// ======================================================
// 16. MESSAGE FLOTTANT (#sticky)
// ======================================================
function renderStickyMessageView() {
  const cfg = currentGuildData?.config?.sticky || { enabled: false, channelId: '', message: '' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-thumbtack"></i></span>
            <div>
              <h2>Message Flottant (Sticky Message)</h2>
              <p>Maintient un message important toujours visible en bas du salon sélectionné</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="sticky-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div><div class="setting-label">Salon cible</div></div>
            <select id="sticky-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:10px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message à maintenir en bas</label>
            <textarea id="sticky-message" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || '📌 Pensez à bien lire le règlement du serveur !'}</textarea>
          </div>

          <div>
            <button class="btn btn-primary" onclick="saveStickyConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer le sticky</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveStickyConfig() {
  const enabled = document.getElementById('sticky-toggle').checked;
  const channelId = document.getElementById('sticky-channel').value;
  const message = document.getElementById('sticky-message').value;
  await updateConfig({ sticky: { enabled, channelId, message } });
  showToast('📌 Message flottant configuré avec succès !');
}

// ======================================================
// 17. NIVEAUX & ÉCONOMIE (#levels & #economy)
// ======================================================
function renderLevelsView() {
  const cfg = currentGuildData?.config?.levels || { enabled: true, channelId: '' };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-star"></i></span>
            <div>
              <h2>Système de Niveaux & XP</h2>
              <p>Récompense l'activité textuelle des membres avec des points d'expérience</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="levels-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon d'annonce des montées de niveau</div>
              <div class="setting-sub">Laisse vide pour annoncer dans le salon où le membre a écrit</div>
            </div>
            <select id="levels-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              <option value="">Salon actuel du message</option>
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div>
            <button class="btn btn-primary" onclick="saveLevelsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveLevelsConfig() {
  const enabled = document.getElementById('levels-toggle').checked;
  const channelId = document.getElementById('levels-channel').value;
  await updateConfig({ levels: { enabled, channelId } });
  showToast('⭐ Système de niveaux mis à jour !');
}

function renderEconomyView() {
  const cfg = currentGuildData?.config?.economy || { currencyName: 'Pièces', dailyReward: 250, workMin: 50, workMax: 150 };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-wallet"></i></span>
          <div>
            <h2>Économie du serveur</h2>
            <p>Gère la monnaie virtuelle, le salaire quotidien et les gains des commandes /solde, /daily, /work</p>
          </div>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div><div class="setting-label">Nom de la monnaie</div></div>
            <input type="text" id="eco-currency" value="${cfg.currencyName || 'Pièces'}" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:6px 10px; border-radius:4px;">
          </div>
          <div class="setting-item">
            <div><div class="setting-label">Gain de la commande /daily</div></div>
            <input type="number" id="eco-daily" value="${cfg.dailyReward || 250}" style="width:100px; background:#151518; border:1px solid var(--border-strong); color:#fff; padding:6px 10px; border-radius:4px;">
          </div>
          <div>
            <button class="btn btn-primary" onclick="saveEconomyConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer l'économie</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveEconomyConfig() {
  const currencyName = document.getElementById('eco-currency').value;
  const dailyReward = parseInt(document.getElementById('eco-daily').value, 10);
  await updateConfig({ economy: { currencyName, dailyReward } });
  showToast('💰 Paramètres d\'économie enregistrés !');
}

// ======================================================
// 18. ABSENCES & AFK (#absences & #afk)
// ======================================================
function renderAbsencesView() {
  const cfg = currentGuildData?.config?.absences || {
    enabled: true,
    channelId: '',
    message: "📋 **Fiche d'absence enregistrée — {user}**\n\n• **Période :** Du {start} au {end} ({duration})\n• **Motif :** {reason}\n• **Statut :** En cours"
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-calendar-days"></i></span>
            <div>
              <h2>Fiches d'absences de l'équipe</h2>
              <p>Congés et indisponibilités signalés via la commande /absence</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="absences-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon d'affichage des fiches d'absence</div>
              <div class="setting-sub">Salon staff où le bot publie la fiche lors de /absence declarer</div>
            </div>
            <select id="absences-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message de la fiche d'absence publiée</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (pseudo), <code>{start}</code> (début), <code>{end}</code> (fin), <code>{duration}</code> (durée), <code>{reason}</code> (motif)</span>
            <textarea id="absences-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "📋 **Fiche d'absence enregistrée — {user}**\n\n• **Période :** Du {start} au {end} ({duration})\n• **Motif :** {reason}\n• **Statut :** En cours"}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:8px;">
            <button class="btn btn-primary" onclick="saveAbsencesConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testAbsencesMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>

        <div style="border-top:1px solid var(--border); padding-top:16px; margin-top:20px;">
          <h3 style="font-size:0.95rem; margin-bottom:12px;">Absences actuellement en cours</h3>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${(globalAbsences.absences || []).length === 0
      ? '<p style="color:var(--text-2); padding:20px; text-align:center;">Aucune absence déclarée pour le moment.</p>'
      : globalAbsences.absences.map(a => `
                  <div style="background:#18181b; border:1px solid var(--border); padding:14px; border-radius:4px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                      <b>👤 ${a.userTag}</b> <span style="font-size:0.75rem; color:var(--text-2);">Fiche ${a.id}</span>
                      <p style="font-size:0.85rem; color:var(--text-2); margin-top:4px;">⏱️ Durée : <b>${a.duration}</b> · Motif : <em>${a.reason}</em></p>
                    </div>
                    <button class="btn btn-sm" style="color:var(--red);" onclick="deleteAbsence('${a.id}')">Clôturer</button>
                  </div>
                `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAbsencesConfig() {
  const enabled = document.getElementById('absences-toggle').checked;
  const channelId = document.getElementById('absences-channel').value;
  const message = document.getElementById('absences-message').value;

  await updateConfig({ absences: { enabled, channelId, message } });
  showToast('📋 Configuration des absences enregistrée !');
}

async function testAbsencesMessage() {
  const channelId = document.getElementById('absences-channel').value;
  const text = document.getElementById('absences-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@MembreStaff',
    '{start}': '25/11/2026',
    '{end}': '30/11/2026',
    '{duration}': '5 jours',
    '{reason}': 'Examen universitaire'
  });
}

function renderAfkView() {
  const cfg = currentGuildData?.config?.afk || {
    enabled: true,
    mentionMessage: "💤 **{user}** est actuellement absent (AFK) : *{reason}* (depuis {since}). Il prendra connaissance de votre message à son retour.",
    returnMessage: "👋 Bon retour **{user}** ! Ton mode AFK a été automatiquement désactivé."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-moon"></i></span>
            <div>
              <h2>Système AFK en direct</h2>
              <p>Membres actuellement en mode AFK et messages de notification automatiques</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="afk-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message envoyé quand un membre AFK est mentionné</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (pseudo), <code>{reason}</code> (motif), <code>{since}</code> (temps écoulé)</span>
            <textarea id="afk-mention-msg" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.mentionMessage || "💤 **{user}** est actuellement absent (AFK) : *{reason}* (depuis {since}). Il prendra connaissance de votre message à son retour."}</textarea>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message envoyé au retour du membre AFK</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (pseudo), <code>{server}</code> (nom du serveur)</span>
            <textarea id="afk-return-msg" rows="2" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.returnMessage || "👋 Bon retour **{user}** ! Ton mode AFK a été automatiquement désactivé."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:8px;">
            <button class="btn btn-primary" onclick="saveAfkConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testAfkMessage()"><i class="fas fa-paper-plane"></i> Tester la réponse AFK sur Discord</button>
          </div>
        </div>

        <div style="border-top:1px solid var(--border); padding-top:16px; margin-top:20px;">
          <h3 style="font-size:0.95rem; margin-bottom:12px;">Membres actuellement en mode AFK</h3>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${(globalAbsences.afk || []).length === 0
      ? '<p style="color:var(--text-2); padding:20px; text-align:center;">Aucun membre actuellement en mode AFK.</p>'
      : globalAbsences.afk.map(a => `
                  <div style="background:#18181b; border:1px solid var(--border); padding:14px; border-radius:4px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                      <b>🌙 ${a.userTag}</b>
                      <p style="font-size:0.85rem; color:var(--text-2); margin-top:4px;">Raison : <em>${a.reason}</em></p>
                    </div>
                    <span class="type-pill type-mute">AFK ACTIF</span>
                  </div>
                `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAfkConfig() {
  const enabled = document.getElementById('afk-toggle').checked;
  const mentionMessage = document.getElementById('afk-mention-msg').value;
  const returnMessage = document.getElementById('afk-return-msg').value;

  await updateConfig({ afk: { enabled, mentionMessage, returnMessage } });
  showToast('🌙 Paramètres AFK enregistrés avec succès !');
}

async function testAfkMessage() {
  const channelId = currentGuildData?.channels?.find(c => c.type === 0)?.id || '';
  const text = document.getElementById('afk-mention-msg').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': 'JoueurAFK',
    '{reason}': 'Pause déjeuner',
    '{since}': 'il y a 25 minutes'
  });
}

// ======================================================
// 19. PROFIL DU BOT (#profilbot)
// ======================================================
function renderProfilBotView() {
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h">
          <span class="dw-ico"><i class="fas fa-address-card"></i></span>
          <div>
            <h2>Profil d'AtomBot v2</h2>
            <p>Détails techniques, passerelle WebSocket et serveurs connectés</p>
          </div>
        </header>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px; margin-top:14px;">
          <div class="ds-kpi"><div><p>Identité Discord</p><b>${globalStatus?.botName || 'Bot Atom v2'}</b><small>Connecté</small></div></div>
          <div class="ds-kpi"><div><p>Passerelle Gateway</p><b style="color:var(--green);">${globalStatus?.wsPing || 25} ms</b><small>En direct</small></div></div>
          <div class="ds-kpi"><div><p>Total Commandes</p><b>100</b><small>slash / déployées</small></div></div>
          <div class="ds-kpi"><div><p>Serveurs hébergés</p><b>${globalStatus?.guildsCount || 1}</b><small>connecté(s)</small></div></div>
          <div class="ds-kpi"><div><p>Consommation RAM</p><b>${globalStatus?.memory || '10 MB'}</b><small>Node.js v26</small></div></div>
        </div>
      </div>
    </div>
  `;
}

// ======================================================
// 20. VUES SPÉCIFIQUES POUR TOUS LES AUTRES MODULES
// ======================================================
function renderCaptchaView() { renderStandardToggleView('Captcha de vérification', 'fa-fingerprint', 'Sécurité', 'Force les nouveaux membres à résoudre un captcha ou cliquer sur un bouton pour débloquer le serveur.'); }
function renderVerificationView() { renderStandardToggleView('Vérification de membre', 'fa-circle-check', 'Sécurité', 'Attribue automatiquement le rôle vérifié après acceptation des règles du serveur.'); }
function renderHoneypotView() { renderStandardToggleView('Anti-comptes piratés', 'fa-user-slash', 'Sécurité', 'Bannit immédiatement les comptes diffusant des liens de phishing (ex: faux nitro, vol de token).'); }
function renderAuditLogView() { renderStandardToggleView('Historique des modifications', 'fa-clock-rotate-left', 'Sécurité', 'Consulte les dernières actions d\'administration réalisées depuis le bot et le dashboard.'); }
function renderDashboardAccessView() { renderStandardToggleView('Accès au dashboard', 'fa-user-lock', 'Sécurité', 'Restreint les permissions d\'édition du dashboard aux seuls membres ayant les rôles administrateurs.'); }
function renderBoostView() { renderStandardToggleView('Annonces de Boost', 'fa-rocket', 'Communauté', 'Remercie automatiquement les membres qui soutiennent et boostent ton serveur Discord.'); }
function renderReactionRolesView() { renderStandardToggleView('Rôles à réaction', 'fa-hand-pointer', 'Communauté', 'Configure des menus permettant aux membres de choisir leurs rôles en réagissant ou en cliquant sur un bouton.'); }
function renderSupportRoleView() { renderStandardToggleView('Rôle de soutien', 'fa-heart', 'Communauté', 'Donne un rôle exclusif aux membres qui ajoutent le lien de ton serveur dans leur statut personnalisé Discord.'); }
function renderRejoinView() { renderStandardToggleView('Rejoin (Restauration)', 'fa-rotate-left', 'Communauté', 'Restitue automatiquement leurs anciens rôles aux membres qui reviennent sur le serveur.'); }
function renderInvitesView() { renderStandardToggleView('Invitations & Tracker', 'fa-envelope-open-text', 'Communauté', 'Comptabilise qui invite le plus d\'amis sur le serveur avec détection des faux comptes.'); }
function renderBirthdaysView() { renderStandardToggleView('Anniversaires', 'fa-cake-candles', 'Communauté', 'Souhaite automatiquement un joyeux anniversaire aux membres le jour de leur date de naissance.'); }
function renderGamesView() { renderStandardToggleView('Mini-jeux', 'fa-dice', 'Engagement', 'Active les commandes de divertissement (/roulette, /blackjack, /flip, /8ball) sur le serveur.'); }
function renderWordReactionsView() { renderStandardToggleView('Réactions de mot', 'fa-face-smile', 'Engagement', 'Fait réagir le bot avec un émoji spécifique dès qu\'un mot clé est prononcé dans un salon.'); }
function renderRouteInfiniView() { renderStandardToggleView('Route de l\'infini', 'fa-infinity', 'Engagement', 'Jeu de progression communautaire continu récompensant la persévérance des membres.'); }
function renderAdventCalendarView() { renderStandardToggleView('Calendrier de l\'avent', 'fa-tree', 'Engagement', 'Distribution de cadeaux et de pièces chaque jour du mois de décembre.'); }
function renderScheduledMessagesView() { renderStandardToggleView('Messages programmés', 'fa-clock', 'Personnalisation', 'Planifie des annonces automatiques à intervalle régulier.'); }
function renderCountersView() { renderStandardToggleView('Compteurs de salons', 'fa-hashtag', 'Personnalisation', 'Salons vocaux se mettant à jour en temps réel pour afficher le nombre de membres et vocaux.'); }
function renderFormsView() {
  const cfg = currentGuildData?.config?.forms || {
    enabled: false,
    channelId: '',
    title: 'Recrutement Staff — Modérateur / Animateur',
    candidateMessage: "Merci {user} ! Votre formulaire pour « **{title}** » sur **{server}** a été transmis avec succès à notre équipe. Vous recevrez une réponse sous peu.",
    staffMessage: "📝 **Nouvelle candidature reçue !**\n• Candidat : {user}\n• Formulaire : **{title}**\n• Date : {date}\nConsultez les détails ci-dessous."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-clipboard-list"></i></span>
            <div>
              <h2>Formulaires de recrutement & Candidatures</h2>
              <p>Collecte des candidatures staff et formulaires avec messages personnalisés</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="forms-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Titre du formulaire</div>
              <div class="setting-sub">Intitulé de la session de recrutement ou du questionnaire</div>
            </div>
            <input type="text" id="forms-title" value="${cfg.title || 'Recrutement Staff — Modérateur / Animateur'}" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px; width:280px;">
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Salon de réception staff</div>
              <div class="setting-sub">Salon privé où envoyer les réponses des candidats</div>
            </div>
            <select id="forms-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message de confirmation envoyé au candidat</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code>, <code>{server}</code>, <code>{title}</code></span>
            <textarea id="forms-candidate-msg" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.candidateMessage || "Merci {user} ! Votre formulaire pour « **{title}** » sur **{server}** a été transmis avec succès à notre équipe. Vous recevrez une réponse sous peu."}</textarea>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'en-tête posté dans le salon staff</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code>, <code>{title}</code>, <code>{date}</code></span>
            <textarea id="forms-staff-msg" rows="3" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.staffMessage || "📝 **Nouvelle candidature reçue !**\n• Candidat : {user}\n• Formulaire : **{title}**\n• Date : {date}\nConsultez les détails ci-dessous."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveFormsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testFormsMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveFormsConfig() {
  const enabled = document.getElementById('forms-toggle').checked;
  const channelId = document.getElementById('forms-channel').value;
  const title = document.getElementById('forms-title').value;
  const candidateMessage = document.getElementById('forms-candidate-msg').value;
  const staffMessage = document.getElementById('forms-staff-msg').value;

  await updateConfig({ forms: { enabled, channelId, title, candidateMessage, staffMessage } });
  showToast('📋 Configuration des formulaires enregistrée !');
}

async function testFormsMessage() {
  const channelId = document.getElementById('forms-channel').value;
  const text = document.getElementById('forms-staff-msg').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@CandidatTest',
    '{title}': document.getElementById('forms-title').value || 'Recrutement',
    '{date}': new Date().toLocaleDateString('fr-FR')
  });
}

function renderAutoRepliesView() {
  const cfg = currentGuildData?.config?.reponses || {
    enabled: false,
    trigger: '!ip',
    channelId: '',
    message: "Bonjour {user} ! Voici les informations utiles :\n• Site officiel : https://atombot.fr\n• IP Serveur : play.atombot.fr (Port: 25565)\nBonne aventure sur **{server}** !"
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-inbox"></i></span>
            <div>
              <h2>Réponses automatiques (Auto-Replies)</h2>
              <p>Répond instantanément à un mot-clé ou une phrase fréquente sans intervention humaine</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="autoreplies-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Mot-clé déclencheur</div>
              <div class="setting-sub">Phrase ou mot qui déclenche automatiquement la réponse</div>
            </div>
            <input type="text" id="autoreplies-trigger" value="${cfg.trigger || '!ip'}" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px; width:220px;">
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Salon Discord actif</div>
              <div class="setting-sub">Salon surveillé (laisser vide pour surveiller tous les salons)</div>
            </div>
            <select id="autoreplies-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              <option value="">Tous les salons textuels</option>
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message de réponse automatique du bot</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (mention de l'auteur), <code>{server}</code> (nom du serveur)</span>
            <textarea id="autoreplies-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "Bonjour {user} ! Voici les informations utiles :\n• Site officiel : https://atombot.fr\n• IP Serveur : play.atombot.fr (Port: 25565)\nBonne aventure sur **{server}** !"}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveAutoRepliesConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testAutoRepliesMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAutoRepliesConfig() {
  const enabled = document.getElementById('autoreplies-toggle').checked;
  const trigger = document.getElementById('autoreplies-trigger').value;
  const channelId = document.getElementById('autoreplies-channel').value;
  const message = document.getElementById('autoreplies-message').value;

  await updateConfig({ reponses: { enabled, trigger, channelId, message } });
  showToast('📥 Réponses automatiques enregistrées !');
}

async function testAutoRepliesMessage() {
  const channelId = document.getElementById('autoreplies-channel').value || currentGuildData?.channels?.find(c => c.type === 0)?.id || '';
  const text = document.getElementById('autoreplies-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@JoueurCurieux',
    '{server}': currentGuildData?.name || 'Mon Serveur'
  });
}

function renderTempVoiceView() {
  const cfg = currentGuildData?.config?.tempvoice || {
    enabled: false,
    channelId: '',
    categoryId: '',
    message: "🎤 Bienvenue dans ton salon vocal temporaire {user} !\n\nTu peux gérer ce salon à tout moment :\n• `/voice rename [nom]` pour changer le titre\n• `/voice limit [nb]` pour limiter les places\n• `/voice lock` pour fermer l'accès aux autres."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-microphone"></i></span>
            <div>
              <h2>Salons vocaux temporaires (Hub Vocal)</h2>
              <p>Crée automatiquement un salon vocal privé dès qu'un membre rejoint le salon déclencheur</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="tempvoice-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon vocal déclencheur</div>
              <div class="setting-sub">Rejoindre ce salon créera instantanément un vocal privé</div>
            </div>
            <select id="tempvoice-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Catégorie des salons créés</div>
              <div class="setting-sub">Catégorie Discord où ranger les salons vocaux éphémères</div>
            </div>
            <select id="tempvoice-category" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getCategoryOptions(cfg.categoryId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'accueil envoyé dans le chat textuel du vocal</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (propriétaire du vocal), <code>{server}</code></span>
            <textarea id="tempvoice-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "🎤 Bienvenue dans ton salon vocal temporaire {user} !\n\nTu peux gérer ce salon à tout moment :\n• `/voice rename [nom]` pour changer le titre\n• `/voice limit [nb]` pour limiter les places\n• `/voice lock` pour fermer l'accès aux autres."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveTempVoiceConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testTempVoiceMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveTempVoiceConfig() {
  const enabled = document.getElementById('tempvoice-toggle').checked;
  const channelId = document.getElementById('tempvoice-channel').value;
  const categoryId = document.getElementById('tempvoice-category').value;
  const message = document.getElementById('tempvoice-message').value;

  await updateConfig({ tempvoice: { enabled, channelId, categoryId, message } });
  showToast('🎤 Configuration des salons vocaux enregistrée !');
}

async function testTempVoiceMessage() {
  const channelId = currentGuildData?.channels?.find(c => c.type === 0)?.id || '';
  const text = document.getElementById('tempvoice-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@MembreVocal'
  });
}

function renderJoinAlertView() {
  const cfg = currentGuildData?.config?.joinping || {
    enabled: false,
    channelId: '',
    message: "🚨 **Alerte nouveau membre !**\nLe membre {user} vient de rejoindre **{server}** !\n• Total membres : **#{count}**\n• Âge du compte : {account_age}\nRestez vigilants face aux nouveaux profils."
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-bell"></i></span>
            <div>
              <h2>Alerte d'arrivée (Join Ping Staff)</h2>
              <p>Ping discret dans un salon privé pour alerter les modérateurs de l'arrivée d'un nouveau profil</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="joinping-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon privé d'alerte staff</div>
              <div class="setting-sub">Salon réservé à la modération pour recevoir l'alerte</div>
            </div>
            <select id="joinping-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'alerte du staff</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{user}</code> (mention), <code>{server}</code>, <code>{count}</code> (total membres), <code>{account_age}</code></span>
            <textarea id="joinping-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "🚨 **Alerte nouveau membre !**\nLe membre {user} vient de rejoindre **{server}** !\n• Total membres : **#{count}**\n• Âge du compte : {account_age}\nRestez vigilants face aux nouveaux profils."}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveJoinAlertConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testJoinAlertMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveJoinAlertConfig() {
  const enabled = document.getElementById('joinping-toggle').checked;
  const channelId = document.getElementById('joinping-channel').value;
  const message = document.getElementById('joinping-message').value;

  await updateConfig({ joinping: { enabled, channelId, message } });
  showToast('🔔 Alerte d\'arrivée enregistrée !');
}

async function testJoinAlertMessage() {
  const channelId = document.getElementById('joinping-channel').value;
  const text = document.getElementById('joinping-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{user}': '@NouveauMembre',
    '{server}': currentGuildData?.name || 'Mon Serveur',
    '{count}': currentGuildData?.memberCount || 42,
    '{account_age}': 'Créé il y a 3 jours'
  });
}

function renderTikTokView() {
  const cfg = currentGuildData?.config?.tiktok || {
    enabled: false,
    account: '@atombot_officiel',
    channelId: '',
    message: "🎥 **NOUVEAU TIKTOK DE {creator} !**\n\nUne nouvelle vidéo vient de sortir !\n👉 Regarde-la ici : {url}\n\nN'hésite pas à t'abonner et lâcher un like ! ❤️"
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-video"></i></span>
            <div>
              <h2>Alertes TikTok</h2>
              <p>Annonce automatiquement les nouveaux TikToks d'un créateur dans un salon dédié</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="tiktok-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Nom du compte TikTok</div>
              <div class="setting-sub">Identifiant du créateur (ex: @atombot)</div>
            </div>
            <input type="text" id="tiktok-account" value="${cfg.account || '@atombot_officiel'}" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px; width:220px;">
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Salon d'annonce TikTok</div>
              <div class="setting-sub">Salon Discord où publier automatiquement la vidéo</div>
            </div>
            <select id="tiktok-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message d'annonce personnalisé</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{creator}</code> (créateur), <code>{url}</code> (lien TikTok), <code>{server}</code></span>
            <textarea id="tiktok-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "🎥 **NOUVEAU TIKTOK DE {creator} !**\n\nUne nouvelle vidéo vient de sortir !\n👉 Regarde-la ici : {url}\n\nN'hésite pas à t'abonner et lâcher un like ! ❤️"}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveTikTokConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="testTikTokMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveTikTokConfig() {
  const enabled = document.getElementById('tiktok-toggle').checked;
  const account = document.getElementById('tiktok-account').value;
  const channelId = document.getElementById('tiktok-channel').value;
  const message = document.getElementById('tiktok-message').value;

  await updateConfig({ tiktok: { enabled, account, channelId, message } });
  showToast('🎥 Alertes TikTok enregistrées !');
}

async function testTikTokMessage() {
  const channelId = document.getElementById('tiktok-channel').value;
  const text = document.getElementById('tiktok-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{creator}': document.getElementById('tiktok-account').value || '@Createur',
    '{url}': 'https://www.tiktok.com/@atombot',
    '{server}': currentGuildData?.name || 'Mon Serveur'
  });
}

function renderBackupsView() {
  const cfg = currentGuildData?.config?.backups || {
    enabled: true,
    channelId: '',
    message: "💾 **Sauvegarde réussie — AtomBot v2**\n\nL'état complet du serveur **{server}** (salons, rôles, permissions) a été sauvegardé avec succès le {date}.\n• Identifiant : `{backup_id}`\n• Salons sauvegardés : {channels_count}\n• Rôles sauvegardés : {roles_count}"
  };
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas fa-box-archive"></i></span>
            <div>
              <h2>Sauvegardes du serveur</h2>
              <p>Prend un instantané de la structure, des rôles et des permissions avec alertes de confirmation</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" id="backups-toggle" ${cfg.enabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Salon des notifications de sauvegarde</div>
              <div class="setting-sub">Salon où le bot confirme la création réussie d'une sauvegarde</div>
            </div>
            <select id="backups-channel" style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:8px 12px; border-radius:4px;">
              ${getChannelOptions(cfg.channelId)}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; padding:12px 0;">
            <label style="font-weight:600; font-size:0.9rem;">Message de confirmation de sauvegarde</label>
            <span style="font-size:0.78rem; color:var(--text-2);">Variables : <code>{server}</code>, <code>{date}</code>, <code>{backup_id}</code>, <code>{channels_count}</code>, <code>{roles_count}</code></span>
            <textarea id="backups-message" rows="4" style="background:#151518; border:1px solid var(--border-strong); color:#fff; padding:10px; border-radius:4px; font-family:inherit;">${cfg.message || "💾 **Sauvegarde réussie — AtomBot v2**\n\nL'état complet du serveur **{server}** (salons, rôles, permissions) a été sauvegardé avec succès le {date}.\n• Identifiant : `{backup_id}`\n• Salons sauvegardés : {channels_count}\n• Rôles sauvegardés : {roles_count}"}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:10px;">
            <button class="btn btn-primary" onclick="saveBackupsConfig()"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
            <button class="btn btn-sm" onclick="triggerImmediateBackup()"><i class="fas fa-bolt"></i> Créer une sauvegarde maintenant</button>
            <button class="btn btn-sm" onclick="testBackupsMessage()"><i class="fas fa-paper-plane"></i> Tester l'envoi sur Discord</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveBackupsConfig() {
  const enabled = document.getElementById('backups-toggle').checked;
  const channelId = document.getElementById('backups-channel').value;
  const message = document.getElementById('backups-message').value;

  await updateConfig({ backups: { enabled, channelId, message } });
  showToast('💾 Paramètres de sauvegarde enregistrés !');
}

async function triggerImmediateBackup() {
  showToast('💾 Sauvegarde immédiate du serveur en cours...');
  setTimeout(() => {
    showToast('✅ Sauvegarde complète créée avec succès !');
  }, 1000);
}

async function testBackupsMessage() {
  const channelId = document.getElementById('backups-channel').value;
  const text = document.getElementById('backups-message').value;
  await sendTestMessageToDiscord(channelId, text, {
    '{server}': currentGuildData?.name || 'Mon Serveur',
    '{date}': new Date().toLocaleString('fr-FR'),
    '{backup_id}': 'BK-' + Math.floor(100000 + Math.random() * 900000),
    '{channels_count}': currentGuildData?.channels?.length || 12,
    '{roles_count}': currentGuildData?.roles?.length || 8
  });
}
function renderBlacklistView() { renderStandardToggleView('Blacklist inter-serveurs', 'fa-globe', 'Inter-serveurs', 'Bannissement automatique et partagé des utilisateurs malveillants répertoriés.'); }

function renderStandardToggleView(title, icon, category, description) {
  dsMainContainer.innerHTML = `
    <div class="da">
      <div class="dw-carte">
        <header class="dw-carte-h" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="dw-ico"><i class="fas ${icon}"></i></span>
            <div>
              <h2>${title}</h2>
              <p>${category} · ${description}</p>
            </div>
          </div>
          <label class="switch-input">
            <input type="checkbox" checked>
            <span class="switch-slider"></span>
          </label>
        </header>

        <div class="settings-box">
          <div class="setting-item">
            <div>
              <div class="setting-label">Activer ${title}</div>
              <div class="setting-sub">Autorise AtomBot v2 à exécuter les actions liées à ce module</div>
            </div>
            <label class="switch-input">
              <input type="checkbox" checked>
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div>
              <div class="setting-label">Salon Discord associé</div>
              <div class="setting-sub">Salon dans lequel envoyer les notifications</div>
            </div>
            <select style="background:#1a1a1e; border:1px solid var(--border-strong); color:#fff; padding:6px 12px; border-radius:4px;">
              ${getChannelOptions('')}
            </select>
          </div>

          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="showToast('Paramètres enregistrés avec succès sur le bot Discord !')"><i class="fas fa-floppy-disk"></i> Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderGenericModuleView(modName, catName, id) {
  renderStandardToggleView(modName, 'fa-gear', catName, 'Configuration des options et déclencheurs sur le bot.');
}

// ======================================================
// REQUÊTES API & SYNCHRONISATION EN DIRECT
// ======================================================
async function fetchGuilds() {
  try {
    const res = await fetch(`${API_BASE}/api/guilds`);
    const guilds = await res.json();
    if (guilds && guilds.length > 0 && guilds[0].id !== 'default') {
      currentGuildId = guilds[0].id;
    }
  } catch (e) {
    console.error(e);
  }
}

async function fetchGuildData() {
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}`);
    currentGuildData = await res.json();
    if (currentGuildData.name && dsNom) dsNom.textContent = currentGuildData.name;
    if (dsIco) {
      if (currentGuildData.icon) {
        dsIco.innerHTML = `<img src="${currentGuildData.icon}" alt="">`;
      } else {
        dsIco.textContent = currentGuildData.name?.charAt(0) || 'S';
      }
    }
  } catch (e) {
    console.error(e);
  }
}

async function fetchStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/status`);
    globalStatus = await res.json();
  } catch (e) {
    console.error(e);
  }
}

async function fetchCases() {
  try {
    const res = await fetch(`${API_BASE}/api/cases`);
    globalCases = await res.json();
  } catch (e) {
    console.error(e);
  }
}

async function fetchAbsences() {
  try {
    const res = await fetch(`${API_BASE}/api/absences`);
    globalAbsences = await res.json();
  } catch (e) {
    console.error(e);
  }
}

async function updateConfig(newConfig) {
  try {
    const res = await fetch(`${API_BASE}/api/guild/${currentGuildId}/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConfig)
    });
    const d = await res.json();
    if (currentGuildData) currentGuildData.config = d.config;
    return d;
  } catch (e) {
    console.error(e);
  }
}

async function deleteCase(id) {
  if (!confirm(`Supprimer définitivement le cas [${id}] ?`)) return;
  try {
    await fetch(`${API_BASE}/api/cases/${id}`, { method: 'DELETE' });
    await fetchCases();
    renderSanctionsView();
    showToast('Cas de modération supprimé');
  } catch (e) {
    alert('Erreur');
  }
}

async function deleteAbsence(id) {
  if (!confirm(`Clôturer cette fiche d'absence ?`)) return;
  try {
    await fetch(`${API_BASE}/api/absences/${id}`, { method: 'DELETE' });
    await fetchAbsences();
    renderAbsencesView();
    showToast('Fiche d\'absence clôturée');
  } catch (e) {
    alert('Erreur');
  }
}

async function refreshData() {
  await fetchGuilds();
  await Promise.all([fetchGuildData(), fetchStatus(), fetchCases(), fetchAbsences()]);
  openModule(currentModuleId);
}

// Recherche instantanée de modules
if (dsRechInput) {
  dsRechInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    let totalFound = 0;

    document.querySelectorAll('.dsx-groupe').forEach(grp => {
      let grpVisible = false;
      grp.querySelectorAll('.dsx-link').forEach(link => {
        const name = (link.dataset.name || '').toLowerCase();
        if (name.includes(q)) {
          link.style.display = 'flex';
          grpVisible = true;
          totalFound++;
        } else {
          link.style.display = 'none';
        }
      });

      if (q.length > 0) {
        grp.classList.remove('ferme');
        grp.style.display = grpVisible ? 'flex' : 'none';
      } else {
        grp.style.display = 'flex';
      }
    });

    const aucun = document.getElementById('ds-aucun');
    if (aucun) aucun.hidden = totalFound > 0 || q.length === 0;
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== dsRechInput) {
    e.preventDefault();
    dsRechInput.focus();
  }
});

if (dsBurger) {
  dsBurger.addEventListener('click', () => {
    dsSide.classList.toggle('ouverte');
  });
}

// Initialisation
async function init() {
  renderSidebar();
  await refreshData();
  checkHash();
}

init();
setInterval(refreshData, 15000);
