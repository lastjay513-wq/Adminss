const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { setLogChannel } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setlogchannel')
    .setDescription('Set the channel for bot logs and join events')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Log channel').setRequired(true)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');

    // Persist the channel ID in the logger's in-memory store so all
    // subsequent command audit logs are delivered here automatically.
    setLogChannel(interaction.guild.id, channel.id);

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(0x57f287)
        .setTitle('✅ Log Channel Configured')
        .setDescription(
          `All command audit logs will now be sent to ${channel}.\n\n` +
          `*Note: This setting resets on bot restart. For persistence, ` +
          `rename the channel to \`bot-logs\` or wire up a database.*`,
        )],
      ephemeral: true,
    });
    return `Log channel set to #${channel.name} (ID: ${channel.id}).`;
  },
};
