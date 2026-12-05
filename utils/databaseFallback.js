const fs = require('node:fs');
const path = require('node:path');

// Utilise la base du bot si elle existe ; sinon un fichier JSON local au dashboard.
try {
  module.exports = require('../../utils/database');
} catch {
  const file = path.join(__dirname, '..', 'data', 'guilds.json');

  function load() {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf-8'));
    } catch {
      return {};
    }
  }

  function save(all) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(all, null, 2), 'utf-8');
  }

  function getGuildConfig(guildId) {
    return load()[guildId] || {};
  }

  function updateGuildConfig(guildId, partial) {
    const all = load();
    const current = all[guildId] || {};
    const merged = { ...current };
    for (const [key, value] of Object.entries(partial || {})) {
      merged[key] = value && typeof value === 'object' && !Array.isArray(value)
        ? { ...(current[key] || {}), ...value }
        : value;
    }
    all[guildId] = merged;
    save(all);
    return merged;
  }

  function addCase() {
    return null;
  }

  module.exports = { getGuildConfig, updateGuildConfig, addCase };
}
