// Utilise le tracker du bot s'il existe ; sinon renvoie une activité vide mais valide.
try {
  module.exports = require('../../utils/activityTracker');
} catch {
  module.exports = {
    activityTracker: {
      async getGuildActivity() {
        return { messagesToday: 0, voiceHours: 0, activeMembers: 0, topChannels: [], history: [] };
      }
    }
  };
}
