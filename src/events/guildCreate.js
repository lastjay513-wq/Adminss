module.exports = {
  name: 'guildCreate',
  async execute(guild, client) {
    console.log(`📡 Joined guild: ${guild.name} (${guild.id})`);
    try {
      const invites = await guild.invites.fetch();
      if (!client.inviteCache) client.inviteCache = new Map();
      client.inviteCache.set(guild.id, new Map(invites.map(i => [i.code, { uses: i.uses }])));
    } catch (_) {}
  },
};
