const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Send an announcement embed to a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt =>
      opt.setName('title').setDescription('Announcement title').setRequired(true))
    .addStringOption(opt =>
      opt.setName('message').setDescription('Announcement body').setRequired(true))
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Channel to announce in').setRequired(false))
    .addStringOption(opt =>
      opt.setName('color').setDescription('Embed color (hex, e.g. #ff0000)').setRequired(false))
    .addStringOption(opt =>
      opt.setName('ping').setDescription('Ping @here, @everyone, or a role ID').setRequired(false)),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const message = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const colorInput = interaction.options.getString('color') || '#5865F2';
    const ping = interaction.options.getString('ping') || null;

    const color = parseInt(colorInput.replace('#', ''), 16) || 0x5865f2;

    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(`📢 ${title}`)
      .setDescription(message)
      .setFooter({
        text: `Announced by ${interaction.user.tag}`,
        iconURL: interaction.user.displayAvatarURL(),
      })
      .setTimestamp();

    let content = undefined;
    if (ping === '@here') content = '@here';
    else if (ping === '@everyone') content = '@everyone';
    else if (ping) content = `<@&${ping}>`;

    await channel.send({ content, embeds: [embed] });
    await interaction.reply({ content: `✅ Announcement sent to ${channel}`, ephemeral: true });
    return `Announcement "${title}" sent to #${channel.name} (ID: ${channel.id})${ping ? ` with ping: ${ping}` : ''}.`;
  },
};
