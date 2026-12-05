// Utilise discord.js quand le dashboard tourne dans le dossier du bot ;
// sinon fournit les constantes minimales pour que le dashboard démarre seul.
try {
  module.exports = require('discord.js');
} catch {
  class Builder {
    constructor() { this.data = {}; }
    toJSON() { return this.data; }
  }
  const chain = (name) => function (value) { this.data[name] = value; return this; };

  class EmbedBuilder extends Builder {}
  for (const m of ['setTitle', 'setDescription', 'setColor', 'setAuthor', 'setFooter', 'setImage', 'setThumbnail', 'setTimestamp']) {
    EmbedBuilder.prototype[m] = chain(m);
  }

  class ButtonBuilder extends Builder {}
  for (const m of ['setCustomId', 'setLabel', 'setEmoji', 'setStyle']) {
    ButtonBuilder.prototype[m] = chain(m);
  }

  class ActionRowBuilder extends Builder {
    addComponents(...c) { this.data.components = c.flat(); return this; }
  }

  module.exports = {
    ChannelType: { GuildText: 0, GuildVoice: 2, GuildCategory: 4, GuildAnnouncement: 5 },
    ButtonStyle: { Primary: 1, Secondary: 2, Success: 3, Danger: 4, Link: 5 },
    PermissionFlagsBits: { Administrator: 8n },
    EmbedBuilder,
    ButtonBuilder,
    ActionRowBuilder
  };
}
