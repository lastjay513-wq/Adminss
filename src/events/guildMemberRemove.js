const { EmbedBuilder } = require('discord.js');
const { LOG_CHANNEL_NAME } = require('../../config');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    const guild = member.guild;
    const logChannel =
      guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME) ||
      guild.channels.cache.find(c => c.name.includes('log'));

    if (!logChannel) return;

    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('📤 Member Left')
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '👤 User', value: `${member.user.tag}`, inline: true },
        { name: '🆔 User ID', value: member.user.id, inline: true },
        { name: '👥 Member Count', value: `${guild.memberCount}`, inline: true },
        {
          name: '🏷️ Roles',
          value: member.roles.cache.filter(r => r.id !== guild.id).map(r => r.toString()).join(', ') || 'None',
          inline: false,
        },
      )
      .setTimestamp()
      .setFooter({ text: guild.name });

    logChannel.send({ embeds: [embed] });
  },
};
