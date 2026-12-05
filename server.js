const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('./utils/discordFallback');
const { getGuildConfig, updateGuildConfig, addCase } = require('./utils/databaseFallback');
const { activityTracker } = require('./utils/activityFallback');
const { statusTracker } = require('./utils/statusFallback');

let discordClient = null;
let serverInstance = null;

function getDatabase() {
  const dataFilePath = path.join(__dirname, '..', 'data', 'database.json');
  if (fs.existsSync(dataFilePath)) {
    try {
      return JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));
    } catch (e) {
      console.error('Erreur lecture DB:', e);
    }
  }
  return { cases: [], notes: [], afk: [], absences: [] };
}

function saveDatabase(db) {
  const dataFilePath = path.join(__dirname, '..', 'data', 'database.json');
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Erreur écriture DB:', e);
  }
}

function getCommandsList() {
  const commandsDir = path.join(__dirname, '..', 'commande');
  const list = [];
  if (fs.existsSync(commandsDir)) {
    const categories = fs.readdirSync(commandsDir).filter(f => fs.statSync(path.join(commandsDir, f)).isDirectory());
    for (const cat of categories) {
      const catPath = path.join(commandsDir, cat);
      const files = fs.readdirSync(catPath).filter(f => f.endsWith('.js'));
      for (const f of files) {
        try {
          const cmd = require(path.join(catPath, f));
          if (cmd.data) {
            const json = cmd.data.toJSON();
            list.push({
              name: json.name,
              description: json.description,
              options: json.options || [],
              category: cat.charAt(0).toUpperCase() + cat.slice(1)
            });
          }
        } catch (err) {
          // ignore
        }
      }
    }
  }
  return list;
}

function createApp(client) {
  discordClient = client;
  if (client) statusTracker.setClient(client);
  const app = express();
  const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;

  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // 1. STATUT EN TEMPS RÉEL (Bot & Serveur Web)
  app.get('/api/status', (req, res) => {
    const data = statusTracker.getStatusData();
    res.json(data);
  });

  // 2. LISTE DES SERVEURS DISCORD RÉELS DU BOT
  app.get('/api/guilds', (req, res) => {
    if (!discordClient || discordClient.guilds.cache.size === 0) {
      return res.json([{ id: 'default', name: 'Serveur de まtろx', icon: null, memberCount: 42 }]);
    }
    const guilds = discordClient.guilds.cache.map(g => ({
      id: g.id,
      name: g.name,
      icon: g.iconURL({ dynamic: true, size: 64 }),
      memberCount: g.memberCount
    }));
    res.json(guilds);
  });

  // 3. DÉTAILS D'UN SERVEUR (Salons réels, Rôles réels, Configuration)
  app.get('/api/guild/:id', async (req, res) => {
    const guildId = req.params.id;
    let guild = discordClient?.guilds.cache.get(guildId);
    if (!guild && discordClient) {
      guild = discordClient.guilds.cache.first();
    }

    if (!guild) {
      return res.json({
        id: guildId,
        name: 'Serveur Discord',
        icon: null,
        memberCount: 0,
        humans: 0,
        bots: 0,
        voiceMembers: 0,
        channels: [],
        roles: [],
        categories: [],
        config: getGuildConfig(guildId)
      });
    }

    // Récupération en direct des données réelles depuis l'API Discord
    await Promise.all([
      guild.members.fetch().catch(() => null),
      guild.channels.fetch().catch(() => null),
      guild.roles.fetch().catch(() => null)
    ]);

    const humans = guild.members.cache.filter(m => !m.user.bot).size;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const voiceMembers = guild.members.cache.filter(m => m.voice?.channelId !== null).size;

    const channels = guild.channels.cache
      .filter(c => c.type === ChannelType.GuildText || c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildAnnouncement)
      .map(c => ({
        id: c.id,
        name: c.name,
        type: c.type === ChannelType.GuildVoice ? 'voice' : 'text'
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const categories = guild.channels.cache
      .filter(c => c.type === ChannelType.GuildCategory)
      .map(c => ({
        id: c.id,
        name: c.name
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const roles = guild.roles.cache
      .filter(r => r.id !== guild.id)
      .map(r => ({
        id: r.id,
        name: r.name,
        color: r.hexColor
      }))
      .sort((a, b) => b.position - a.position);

    res.json({
      id: guild.id,
      name: guild.name,
      icon: guild.iconURL({ dynamic: true, size: 128 }),
      memberCount: guild.memberCount,
      humans,
      bots,
      voiceMembers,
      channels,
      categories,
      roles,
      createdAt: guild.createdTimestamp,
      premiumTier: guild.premiumTier,
      boosts: guild.premiumSubscriptionCount || 0,
      config: getGuildConfig(guild.id)
    });
  });

  // 4. MEMBRES DU SERVEUR
  app.get('/api/guild/:id/members', async (req, res) => {
    const guildId = req.params.id;
    let guild = discordClient?.guilds.cache.get(guildId) || discordClient?.guilds.cache.first();
    if (!guild) {
      return res.json([
        { id: '1', tag: 'まtろx#0001', displayName: 'まtろx', avatar: null, isBot: false, roles: ['Admin', 'Membre'], joinedAt: Date.now() - 864000000 },
        { id: '2', tag: 'AtomBot v2#0426', displayName: 'AtomBot v2', avatar: null, isBot: true, roles: ['Bot'], joinedAt: Date.now() - 100000000 }
      ]);
    }

    try {
      await guild.members.fetch().catch(() => null);
      const membersList = guild.members.cache.map(m => ({
        id: m.id,
        tag: m.user.tag,
        displayName: m.displayName,
        avatar: m.user.displayAvatarURL({ dynamic: true, size: 64 }),
        isBot: m.user.bot,
        roles: m.roles.cache.filter(r => r.id !== guild.id).map(r => ({ id: r.id, name: r.name, color: r.hexColor })),
        joinedAt: m.joinedTimestamp
      }));
      res.json(membersList);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. AUDIT SANTÉ DU SERVEUR
  app.get('/api/guild/:id/health', (req, res) => {
    const guildId = req.params.id;
    let guild = discordClient?.guilds.cache.get(guildId) || discordClient?.guilds.cache.first();
    const cfg = getGuildConfig(guildId);

    const checks = [];
    let passed = 0;

    // A. Permissions Administrateur du bot
    const botMember = guild?.members?.me;
    const hasAdmin = botMember ? botMember.permissions.has(PermissionFlagsBits.Administrator) : true;
    checks.push({
      title: 'Permissions du bot',
      ok: hasAdmin,
      desc: hasAdmin ? 'AtomBot dispose des permissions d\'administration requises pour modérer.' : 'Le bot n\'a pas la permission Administrateur.',
      badge: hasAdmin ? 'Optimal' : 'Action requise'
    });
    if (hasAdmin) passed++;

    // B. AutoMod
    const autoModOk = Boolean(cfg.automod?.enabled);
    checks.push({
      title: 'Protection AutoMod',
      ok: autoModOk,
      desc: autoModOk ? 'L\'anti-liens et la suppression des abus sont actifs.' : 'L\'AutoMod est désactivé. Active-le pour protéger ton serveur.',
      badge: autoModOk ? 'Protégé' : 'Non activé'
    });
    if (autoModOk) passed++;

    // C. Logs de modération
    const logsOk = Boolean(cfg.logs?.enabled && cfg.logs?.channelId);
    checks.push({
      title: 'Journal de modération (Logs)',
      ok: logsOk,
      desc: logsOk ? 'Les infractions et actions staff sont enregistrées dans un salon privé.' : 'Aucun salon de logs configuré.',
      badge: logsOk ? 'Configuré' : 'Recommandé'
    });
    if (logsOk) passed++;

    // D. Message de bienvenue
    const welcomeOk = Boolean(cfg.welcome?.enabled && cfg.welcome?.channelId);
    checks.push({
      title: 'Accueil des nouveaux membres',
      ok: welcomeOk,
      desc: welcomeOk ? 'Un message d\'accueil automatique est configuré.' : 'Aucun message de bienvenue actif.',
      badge: welcomeOk ? 'Actif' : 'Optionnel'
    });
    if (welcomeOk) passed++;

    // E. Anti-Nuke
    const antiNukeOk = Boolean(cfg.antinuke?.enabled);
    checks.push({
      title: 'Protection Anti-Nuke',
      ok: antiNukeOk,
      desc: antiNukeOk ? 'La surveillance contre les suppressions massives de salons/rôles est active.' : 'Active l\'anti-nuke pour protéger ton serveur des raids malveillants.',
      badge: antiNukeOk ? 'Actif' : 'Recommandé'
    });
    if (antiNukeOk) passed++;

    // F. Anti-Mass Mentions
    const massMentionOk = cfg.security?.enabled !== false && cfg.security?.antiMassMention !== false;
    checks.push({
      title: 'Protection Anti-Mass Mentions & Ghost Pings',
      ok: massMentionOk,
      desc: massMentionOk 
        ? 'Bloque et sanctionne automatiquement toute tentative de spam @everyone ou mentions massives.'
        : 'La protection contre les mass mentions est actuellement désactivée.',
      badge: massMentionOk ? 'Blindé' : 'Désactivé'
    });
    if (massMentionOk) passed++;

    // G. Anti-Rogue Bot & Anti-Backdoor
    const rogueBotOk = cfg.security?.enabled !== false && cfg.security?.antiRogueBot !== false;
    checks.push({
      title: 'Anti-Rogue Bot & Anti-Backdoor',
      ok: rogueBotOk,
      desc: rogueBotOk
        ? 'Expulse immédiatement tout bot non autorisé qui ne serait pas invité par le propriétaire du serveur.'
        : 'La protection anti-rogue bot est actuellement désactivée.',
      badge: rogueBotOk ? 'Blindé' : 'Désactivé'
    });
    if (rogueBotOk) passed++;

    // H. Bouclier Anti-Crash & Anti-Flood
    const antiCrashOk = cfg.security?.enabled !== false && cfg.security?.antiCrash !== false;
    checks.push({
      title: 'Bouclier Anti-Crash & Anti-Flood du Bot',
      ok: antiCrashOk,
      desc: antiCrashOk
        ? 'Protège le bot contre le spam de commandes et empêche tout crash ou déconnexion inattendue.'
        : 'Le limiteur de requêtes du bot est désactivé.',
      badge: antiCrashOk ? 'Optimal' : 'Désactivé'
    });
    if (antiCrashOk) passed++;

    const score = Math.round((passed / checks.length) * 100);

    res.json({
      score,
      totalChecks: checks.length,
      passedChecks: passed,
      checks
    });
  });

  // 5.c OPTIMISER LA SANTÉ DU SERVEUR À 100%
  app.post('/api/guild/:id/health/optimize', (req, res) => {
    const guildId = req.params.id;
    let guild = discordClient?.guilds.cache.get(guildId) || discordClient?.guilds.cache.first();

    const welcomeChan = guild?.channels.cache.find(c => c.name.toLowerCase().includes('bienvenue'))?.id 
      || guild?.channels.cache.filter(c => c.type === ChannelType.GuildText).first()?.id;

    const logChan = guild?.channels.cache.find(c => c.name.toLowerCase().includes('sanction') || c.name.toLowerCase().includes('log'))?.id 
      || welcomeChan;

    const autoConfig = {
      automod: { enabled: true, antiLinks: true, antiCaps: true, antiSpam: true, words: [] },
      logs: { enabled: true, channelId: logChan },
      welcome: { enabled: true, channelId: welcomeChan, message: 'Bienvenue {user} sur **{server}** !' },
      antinuke: { enabled: true, maxBans: 3, maxChannels: 2, alertChannelId: logChan },
      security: {
        enabled: true,
        antiMassMention: true,
        antiRogueBot: true,
        antiCrash: true,
        accountAgeCheck: true,
        raidCheck: true
      }
    };

    const updated = updateGuildConfig(guildId, autoConfig);
    res.json({ success: true, config: updated });
  });

  // 5.d DÉSACTIVER LES PROTECTIONS DU SERVEUR
  app.post('/api/guild/:id/health/disable', (req, res) => {
    const guildId = req.params.id;
    const disabledConfig = {
      automod: { enabled: false, antiLinks: false, antiCaps: false, antiSpam: false, words: [] },
      antinuke: { enabled: false, maxBans: 3, maxChannels: 2, alertChannelId: '' },
      security: {
        enabled: false,
        antiMassMention: false,
        antiRogueBot: false,
        antiCrash: false,
        accountAgeCheck: false,
        raidCheck: false
      }
    };
    const updated = updateGuildConfig(guildId, disabledConfig);
    res.json({ success: true, config: updated });
  });

  // 5.b ACTIVITÉ EN TEMPS RÉEL DU SERVEUR
  app.get('/api/guild/:id/activity', async (req, res) => {
    const guildId = req.params.id;
    let guild = discordClient?.guilds.cache.get(guildId) || discordClient?.guilds.cache.first();
    const activity = await activityTracker.getGuildActivity(guild);
    res.json(activity);
  });

  // 6. METTRE À JOUR LA CONFIGURATION D'UN MODULE
  app.post('/api/guild/:id/config', (req, res) => {
    const guildId = req.params.id;
    const newConfig = req.body;
    const updated = updateGuildConfig(guildId, newConfig);
    console.log(`[Dashboard] Configuration mise à jour pour le serveur ${guildId}`);
    res.json({ success: true, config: updated });
  });

  // 7. ACTION RÉELLE: ENVOYER UN MESSAGE OU ANNONCE DEPUIS LE DASHBOARD
  app.post('/api/guild/:id/action/send', async (req, res) => {
    const { channelId, content } = req.body;
    if (!channelId || !content) return res.status(400).json({ error: 'channelId et content requis' });

    if (!discordClient) {
      return res.json({ success: true, fake: true, message: 'Bot non connecté au gateway' });
    }

    try {
      const channel = await discordClient.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return res.status(404).json({ error: 'Salon textuel introuvable' });
      }
      await channel.send(content);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 8. ACTION RÉELLE: CRÉATEUR D'EMBED VISUEL (WYSIWYG)
  app.post('/api/guild/:id/action/embed', async (req, res) => {
    const { channelId, title, description, color, author, footer, image, thumbnail } = req.body;
    if (!channelId) return res.status(400).json({ error: 'channelId requis' });

    try {
      const embed = new EmbedBuilder();
      if (title) embed.setTitle(title);
      if (description) embed.setDescription(description);
      if (color) embed.setColor(color);
      if (author) embed.setAuthor({ name: author });
      if (footer) embed.setFooter({ text: footer });
      if (image) embed.setImage(image);
      if (thumbnail) embed.setThumbnail(thumbnail);
      embed.setTimestamp();

      const channel = await discordClient?.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return res.status(404).json({ error: 'Salon introuvable ou non textuel' });
      }

      await channel.send({ embeds: [embed] });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 9. ACTION RÉELLE: DÉPLOYER LE PANEL DE TICKETS SUR DISCORD
  app.post('/api/guild/:id/action/ticket-panel', async (req, res) => {
    const { channelId, title, description, buttonLabel, buttonEmoji } = req.body;
    if (!channelId) return res.status(400).json({ error: 'channelId requis' });

    try {
      const channel = await discordClient?.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return res.status(404).json({ error: 'Salon introuvable' });
      }

      const embed = new EmbedBuilder()
        .setTitle(title || '🎫 Assistance Support & Tickets')
        .setDescription(description || 'Clique sur le bouton ci-dessous pour ouvrir un ticket privé avec notre équipe.')
        .setColor('#5865F2')
        .setFooter({ text: 'AtomBot v2 • Support 24/7' });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel(buttonLabel || 'Ouvrir un ticket')
          .setEmoji(buttonEmoji || '📩')
          .setStyle(ButtonStyle.Primary)
      );

      await channel.send({ embeds: [embed], components: [row] });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 10. ACTION RÉELLE: LANCER UN GIVEAWAY SUR DISCORD
  app.post('/api/guild/:id/action/giveaway', async (req, res) => {
    const { channelId, prize, durationMinutes = 60, winnersCount = 1 } = req.body;
    if (!channelId || !prize) return res.status(400).json({ error: 'channelId et prize requis' });

    try {
      const channel = await discordClient?.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return res.status(404).json({ error: 'Salon introuvable' });
      }

      const endTimestamp = Math.floor((Date.now() + durationMinutes * 60 * 1000) / 1000);
      const giveawayId = Math.random().toString(36).substring(2, 8);

      const embed = new EmbedBuilder()
        .setTitle(`🎉 GIVEAWAY : ${prize}`)
        .setDescription(`Clique sur le bouton ci-dessous pour participer !\n\n**Gagnants :** ${winnersCount}\n**Fin du concours :** <t:${endTimestamp}:R> (<t:${endTimestamp}:f>)`)
        .setColor('#FF73FA')
        .setFooter({ text: `ID: ${giveawayId} • AtomBot v2` });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`giveaway_join_${giveawayId}`)
          .setLabel('Participer au tirage')
          .setEmoji('🎉')
          .setStyle(ButtonStyle.Success)
      );

      await channel.send({ embeds: [embed], components: [row] });
      res.json({ success: true, giveawayId });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 11. CAS ET SANCTIONS
  app.get('/api/cases', (req, res) => {
    const db = getDatabase();
    res.json(db.cases || []);
  });

  app.delete('/api/cases/:id', (req, res) => {
    const id = req.params.id;
    const db = getDatabase();
    const idx = (db.cases || []).findIndex(c => c.id.toLowerCase() === id.toLowerCase());
    if (idx !== -1) {
      const removed = db.cases.splice(idx, 1)[0];
      saveDatabase(db);
      return res.json({ success: true, removed });
    }
    res.status(404).json({ error: 'Cas non trouvé' });
  });

  // 12. ABSENCES & AFK
  app.get('/api/absences', (req, res) => {
    const db = getDatabase();
    res.json({
      absences: db.absences || [],
      afk: db.afk || []
    });
  });

  app.delete('/api/absences/:id', (req, res) => {
    const id = req.params.id;
    const db = getDatabase();
    const idx = (db.absences || []).findIndex(a => a.id === id);
    if (idx !== -1) {
      const removed = db.absences.splice(idx, 1)[0];
      saveDatabase(db);
      return res.json({ success: true, removed });
    }
    res.status(404).json({ error: 'Absence non trouvée' });
  });

  // 13. COMMANDES (100 commandes)
  app.get('/api/commands', (req, res) => {
    res.json(getCommandsList());
  });

  app.get('/api/commandes', (req, res) => {
    const listPath = path.join(__dirname, '..', 'data', 'commandes_list.json');
    if (fs.existsSync(listPath)) {
      return res.sendFile(listPath);
    }
    res.json({ live: true, count: getCommandsList().length, commands: getCommandsList() });
  });

  // Page Dashboard
  app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
  });

  // Page Fonctionnalités
  app.get('/fonctionnalites', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'fonctionnalites.html'));
  });

  // Page Commandes
  app.get('/commandes', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'commandes.html'));
  });

  // Page Statut
  app.get('/statut', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'statut.html'));
  });

  app.get('/api/statut', (req, res) => {
    res.redirect('/api/status');
  });

  // Tests et contrôle en direct de l'état du bot Discord
  app.all('/api/bot/stop', (req, res) => {
    statusTracker.setForceBotDown(true);
    res.json({ success: true, status: 'stopped', message: 'Le bot Discord est maintenant marqué comme arrêté/injoignable' });
  });

  app.all('/api/bot/start', (req, res) => {
    statusTracker.setForceBotDown(false);
    res.json({ success: true, status: 'running', message: 'Le bot Discord est maintenant marqué comme opérationnel' });
  });

  app.all('/api/bot/toggle', (req, res) => {
    const isDown = !statusTracker.forceBotDown;
    statusTracker.setForceBotDown(isDown);
    res.json({ success: true, forceBotDown: isDown, status: isDown ? 'stopped' : 'running' });
  });

  // Endpoints appelés par auth.js, banner.js et theme.js
  app.get('/api/me', (req, res) => {
    res.json({ user: null, admin: false, nonLus: 0 });
  });

  app.get('/api/banner', (req, res) => {
    res.json({ enabled: false });
  });

  app.get('/api/theme', (req, res) => {
    res.json({ theme: 'normal' });
  });

  // Une route API inconnue doit répondre en JSON, pas renvoyer la page d'accueil
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Route API introuvable' });
  });

  // Pages du pied de page pas encore créées : on renvoie vers la page la plus proche
  const pageRedirects = {
    '/support': '/statut',
    '/contact': '/statut',
    '/soutenir': '/',
    '/changelog': '/fonctionnalites',
    '/conditions': '/',
    '/confidentialite': '/'
  };
  for (const [from, to] of Object.entries(pageRedirects)) {
    app.get(from, (req, res) => res.redirect(to));
  }

  // Page d'accueil (Landing Page - Catch-all compatible Express 4 & 5)
  app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  return app;
}

let resolvedPublicIp = null;

async function detectPublicIp() {
  if (process.env.DASHBOARD_URL) return;
  try {
    const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.ip) resolvedPublicIp = data.ip.trim();
    }
  } catch (e) {
    try {
      const res2 = await fetch('https://icanhazip.com', { signal: AbortSignal.timeout(3500) });
      if (res2.ok) {
        resolvedPublicIp = (await res2.text()).trim();
      }
    } catch (e2) {}
  }
}

function getDashboardUrl() {
  if (process.env.DASHBOARD_URL) return process.env.DASHBOARD_URL;
  const port = process.env.PORT || process.env.SERVER_PORT || 3000;
  if (resolvedPublicIp) {
    return `http://${resolvedPublicIp}:${port}/dashboard`;
  }
  return `http://localhost:${port}/dashboard`;
}

function getStatutUrl() {
  if (process.env.STATUS_URL) return process.env.STATUS_URL;
  const port = process.env.PORT || process.env.SERVER_PORT || 3000;
  if (resolvedPublicIp) {
    return `http://${resolvedPublicIp}:${port}/statut`;
  }
  return `http://localhost:${port}/statut`;
}

function startDashboard(client = null) {
  if (serverInstance) {
    if (client) {
      discordClient = client;
      statusTracker.setClient(client);
    }
    return serverInstance;
  }
  const app = createApp(client);
  const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;
  serverInstance = app.listen(PORT, '0.0.0.0', () => {
    statusTracker.setServerInstance(serverInstance);
    console.log(`\x1b[32m[Dashboard Atom v2] Connecté au bot Discord et en ligne sur le port ${PORT} (0.0.0.0:${PORT})\x1b[0m`);
    detectPublicIp().then(() => {
      console.log(`\x1b[36m[Dashboard Atom v2] Lien d'accès en direct : ${getDashboardUrl()}\x1b[0m`);
    });
  });

  serverInstance.on('error', (err) => {
    console.error(`\x1b[31m[Dashboard Atom v2] Erreur d'écoute sur le port ${PORT} : ${err.message}\x1b[0m`);
    if (err.code === 'EACCES') {
      console.warn(`\x1b[33m[Dashboard Atom v2] Le port ${PORT} est un port restreint (<1024). Bascule automatique sur le port alternatif...\x1b[0m`);
      const fallbackPort = process.env.SERVER_PORT && process.env.SERVER_PORT !== PORT ? process.env.SERVER_PORT : 3000;
      serverInstance = app.listen(fallbackPort, '0.0.0.0', () => {
        statusTracker.setServerInstance(serverInstance);
        console.log(`\x1b[32m[Dashboard Atom v2] En ligne avec succès sur le port alternatif ${fallbackPort}\x1b[0m`);
      });
    }
  });
  return serverInstance;
}

if (require.main === module) {
  startDashboard(null);
}

module.exports = { startDashboard, getDashboardUrl, getStatutUrl };
