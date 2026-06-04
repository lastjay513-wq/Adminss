const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Make the bot say something in a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt =>
      opt.setName('message').setDescription('What to say').setRequired(true))
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Target channel (defaults to current)').setRequired(false)),

  async execute(interaction) {
    const msg = interaction.options.getString('message');
    const target = interaction.options.getChannel('channel') || interaction.channel;

    await target.send(msg);
    await interaction.reply({ content: `✅ Message sent to ${target}`, ephemeral: true });
    return `Sent message to #${target.name} (ID: ${target.id}): "${msg.slice(0, 100)}${msg.length > 100 ? '…' : ''}".`;
  },
};
