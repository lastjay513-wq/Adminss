const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { LOG_CHANNEL_NAME } = require('../../config');

async function sendModLog(guild, embed) {
  const ch = guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME || c.name.includes('log'));
  if (ch) await ch.send({ embeds: [embed] }).catch(() => {});
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mod')
    .setDescription('Moderation commands')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)

    .addSubcommand(sub =>
      sub.setName('ban')
        .setDescription('Ban a user')
        .addUserOption(opt => opt.setName('user').setDescription('User to ban').setRequired(true))
        .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false))
        .addIntegerOption(opt => opt.setName('days').setDescription('Delete message days (0-7)').setRequired(false)))

    .addSubcommand(sub =>
      sub.setName('unban')
        .setDescription('Unban a user by ID')
        .addStringOption(opt => opt.setName('userid').setDescription('User ID to unban').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('kick')
        .setDescription('Kick a member')
        .addUserOption(opt => opt.setName('user').setDescription('User to kick').setRequired(true))
        .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false)))

    .addSubcommand(sub =>
      sub.setName('timeout')
        .setDescription('Timeout (mute) a member')
        .addUserOption(opt => opt.setName('user').setDescription('User to timeout').setRequired(true))
        .addIntegerOption(opt => opt.setName('minutes').setDescription('Duration in minutes').setRequired(true))
        .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false)))

    .addSubcommand(sub =>
      sub.setName('untimeout')
        .setDescription('Remove timeout from a member')
        .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('warn')
        .setDescription('Warn a user via DM')
        .addUserOption(opt => opt.setName('user').setDescription('User to warn').setRequired(true))
        .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('purge')
        .setDescription('Bulk delete messages')
        .addIntegerOption(opt => opt.setName('amount').setDescription('Number of messages (1-100)').setRequired(true))
        .addUserOption(opt => opt.setName('user').setDescription('Filter by user').setRequired(false))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;
    const mod = interaction.user;

    await interaction.deferReply({ ephemeral: true });

    if (sub === 'ban') {
      const target = interaction.options.getUser('user');
      const reason = interaction.options.getString('reason') || 'No reason provided';
      const days = interaction.options.getInteger('days') ?? 0;
      await guild.members.ban(target, { reason, deleteMessageSeconds: days * 86400 });
      const embed = new EmbedBuilder().setColor(0xed4245)
        .setTitle('🔨 Member Banned')
        .addFields({ name: 'User', value: target.tag }, { name: 'Reason', value: reason }, { name: 'By', value: mod.tag });
      await sendModLog(guild, embed);
      await interaction.editReply(`✅ Banned **${target.tag}**.`);
      return `Banned user ${target.tag} (ID: ${target.id}). Reason: "${reason}". Message history deleted: ${days} day(s).`;
    }

    if (sub === 'unban') {
      const userId = interaction.options.getString('userid');
      await guild.bans.remove(userId);
      await interaction.editReply(`✅ Unbanned user **${userId}**.`);
      return `Unbanned user ID ${userId}.`;
    }

    if (sub === 'kick') {
      const member = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason') || 'No reason provided';
      await member.kick(reason);
      const embed = new EmbedBuilder().setColor(0xffa500)
        .setTitle('👢 Member Kicked')
        .addFields({ name: 'User', value: member.user.tag }, { name: 'Reason', value: reason }, { name: 'By', value: mod.tag });
      await sendModLog(guild, embed);
      await interaction.editReply(`✅ Kicked **${member.user.tag}**.`);
      return `Kicked user ${member.user.tag} (ID: ${member.id}). Reason: "${reason}".`;
    }

    if (sub === 'timeout') {
      const member = interaction.options.getMember('user');
      const minutes = interaction.options.getInteger('minutes');
      const reason = interaction.options.getString('reason') || 'No reason provided';
      await member.timeout(minutes * 60 * 1000, reason);
      const embed = new EmbedBuilder().setColor(0xfee75c)
        .setTitle('⏱️ Member Timed Out')
        .addFields({ name: 'User', value: member.user.tag }, { name: 'Duration', value: `${minutes} min` }, { name: 'Reason', value: reason });
      await sendModLog(guild, embed);
      await interaction.editReply(`✅ Timed out **${member.user.tag}** for ${minutes} minutes.`);
      return `Timed out user ${member.user.tag} (ID: ${member.id}) for ${minutes} minute(s). Reason: "${reason}".`;
    }

    if (sub === 'untimeout') {
      const member = interaction.options.getMember('user');
      await member.timeout(null);
      await interaction.editReply(`✅ Removed timeout from **${member.user.tag}**.`);
      return `Removed timeout from user ${member.user.tag} (ID: ${member.id}).`;
    }

    if (sub === 'warn') {
      const target = interaction.options.getUser('user');
      const reason = interaction.options.getString('reason');
      let dmDelivered = true;
      try {
        await target.send({
          embeds: [new EmbedBuilder().setColor(0xfee75c)
            .setTitle(`⚠️ Warning from ${guild.name}`)
            .setDescription(`You have been warned.\n**Reason:** ${reason}`)
            .setTimestamp()],
        });
      } catch (_) {
        dmDelivered = false;
      }
      const embed = new EmbedBuilder().setColor(0xfee75c)
        .setTitle('⚠️ Member Warned')
        .addFields({ name: 'User', value: target.tag }, { name: 'Reason', value: reason }, { name: 'By', value: mod.tag });
      await sendModLog(guild, embed);
      await interaction.editReply(`✅ Warned **${target.tag}**.`);
      return `Warned user ${target.tag} (ID: ${target.id}). Reason: "${reason}". DM delivered: ${dmDelivered}.`;
    }

    if (sub === 'purge') {
      const amount = Math.min(interaction.options.getInteger('amount'), 100);
      const filterUser = interaction.options.getUser('user');
      const ch = interaction.channel;
      let messages = await ch.messages.fetch({ limit: 100 });
      if (filterUser) messages = messages.filter(m => m.author.id === filterUser.id);
      const toDelete = [...messages.values()].slice(0, amount);
      await ch.bulkDelete(toDelete, true);
      await interaction.editReply(`✅ Deleted **${toDelete.length}** message(s).`);
      return `Purged ${toDelete.length} message(s) from #${ch.name} (ID: ${ch.id})${filterUser ? ` filtered to user ${filterUser.tag} (ID: ${filterUser.id})` : ''}.`;
    }
  },
};
