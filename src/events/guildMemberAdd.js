const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const { LOG_CHANNEL_NAME } = require('../../config');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const guild = member.guild;

    // Find log channel
    const logChannel =
      guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME) ||
      guild.channels.cache.find(c => c.name.includes('log') || c.name.includes('audit'));

    if (!logChannel) return;

    // Try to find which invite was used
    let usedInvite = null;
    try {
      const newInvites = await guild.invites.fetch();
      // We track old invites via client cache
      if (!client.inviteCache) client.inviteCache = new Map();
      const oldInvites = client.inviteCache.get(guild.id) || new Map();

      usedInvite = newInvites.find(inv => {
        const old = oldInvites.get(inv.code);
        return old ? inv.uses > old.uses : inv.uses > 0;
      });

      // Update cache
      const inviteMap = new Map(newInvites.map(i => [i.code, { uses: i.uses, inviter: i.inviter }]));
      client.inviteCache.set(guild.id, inviteMap);
    } catch (_) {}

    const accountAge = Math.floor((Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24));

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle('📥 Member Joined')
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '👤 User', value: `${member.user} (${member.user.tag})`, inline: true },
        { name: '🆔 User ID', value: member.user.id, inline: true },
        { name: '📅 Account Age', value: `${accountAge} days old`, inline: true },
        { name: '👥 Member Count', value: `${guild.memberCount}`, inline: true },
        {
          name: '🔗 Invite Used',
          value: usedInvite
            ? `Code: \`${usedInvite.code}\` by ${usedInvite.inviter?.tag || 'Unknown'} (${usedInvite.uses} uses)`
            : 'Unknown',
          inline: false,
        },
      )
      .setTimestamp()
      .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) });

    logChannel.send({ embeds: [embed] });
  },
};
