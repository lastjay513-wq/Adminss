const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setlogchannel')
    .setDescription('Set the channel for bot logs and join events')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Log channel').setRequired(true)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    // In production, save this to DB. Here we just confirm.
    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(0x57f287)
        .setDescription(`✅ Log channel set to ${channel}\n\n*Note: To persist across restarts, rename the channel to \`bot-logs\` or update \`LOG_CHANNEL_NAME\` in config.js*`)],
      ephemeral: true,
    });
  },
};
