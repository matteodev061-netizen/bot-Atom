// Utilise le tracker de statut du bot s'il existe ; sinon un tracker autonome
// qui renvoie le format attendu par /statut, l'accueil et le dashboard.
try {
  module.exports = require('../../utils/statusTracker');
} catch {
  const startedAt = Date.now();
  const HOUR = 60 * 60 * 1000;
  let client = null;
  let server = null;

  function bars(etat) {
    const now = Date.now();
    return Array.from({ length: 24 }, (_, i) => {
      const de = now - (24 - i) * HOUR;
      const a = de + HOUR;
      const measured = a > startedAt;
      return measured
        ? { de, a, etat, ok: etat === 'ok' ? 1 : 0, total: 1 }
        : { de, a, etat: 'none', ok: 0, total: 0 };
    });
  }

  const statusTracker = {
    forceBotDown: false,
    setClient(c) { client = c; },
    setServerInstance(s) { server = s; },
    setForceBotDown(v) { this.forceBotDown = Boolean(v); },
    getStatusData() {
      const connected = Boolean(client?.isReady?.());
      const botEtat = this.forceBotDown ? 'down' : connected ? 'ok' : 'inconnu';
      const dashEtat = server ? 'ok' : 'inconnu';
      const ping = connected && client.ws?.ping >= 0 ? Math.round(client.ws.ping) : null;
      const servers = connected ? client.guilds.cache.size : null;
      const users = connected ? client.guilds.cache.reduce((n, g) => n + (g.memberCount || 0), 0) : null;

      return {
        services: [
          {
            id: 'bot',
            nom: 'Bot Discord',
            desc: connected ? 'Connexion au gateway Discord.' : 'Le bot n’est pas connecté à ce dashboard.',
            etat: botEtat,
            dispo: botEtat === 'ok' ? 100 : null,
            barres: bars(botEtat === 'inconnu' ? 'none' : botEtat)
          },
          {
            id: 'dashboard',
            nom: 'Dashboard web',
            desc: 'Site et API du dashboard.',
            etat: dashEtat,
            dispo: dashEtat === 'ok' ? 100 : null,
            barres: bars(dashEtat === 'inconnu' ? 'none' : dashEtat)
          }
        ],
        servers,
        users,
        commandes: 0,
        latence: { serie: ping == null ? [] : [ping], min: ping, moy: ping, max: ping },
        incidents: [],
        depuis: startedAt,
        mesures: 1,
        botName: client?.user?.username || 'AtomBot v2',
        wsPing: ping,
        guildsCount: servers || 0,
        memory: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
        uptime: Math.floor((Date.now() - startedAt) / 1000)
      };
    }
  };

  module.exports = { statusTracker };
}
