const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Build and send a custom embed message')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt =>
      opt.setName('title').setDescription('Embed title').setRequired(false))
    .addStringOption(opt =>
      opt.setName('description').setDescription('Embed description/body').setRequired(false))
    .addStringOption(opt =>
      opt.setName('color').setDescription('Hex color (e.g. #ff0000)').setRequired(false))
    .addStringOption(opt =>
      opt.setName('footer').setDescription('Footer text').setRequired(false))
    .addStringOption(opt =>
      opt.setName('image').setDescription('Image URL').setRequired(false))
    .addStringOption(opt =>
      opt.setName('thumbnail').setDescription('Thumbnail URL').setRequired(false))
    .addStringOption(opt =>
      opt.setName('field1_name').setDescription('Field 1 name').setRequired(false))
    .addStringOption(opt =>
      opt.setName('field1_value').setDescription('Field 1 value').setRequired(false))
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Send to this channel').setRequired(false)),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const colorHex = interaction.options.getString('color') || '#5865F2';
    const footer = interaction.options.getString('footer');
    const image = interaction.options.getString('image');
    const thumbnail = interaction.options.getString('thumbnail');
    const f1name = interaction.options.getString('field1_name');
    const f1value = interaction.options.getString('field1_value');
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    if (!title && !description) {
      await interaction.reply({ content: '❌ You must provide at least a title or description.', ephemeral: true });
      return 'Failed to send embed — no title or description provided.';
    }

    const color = parseInt(colorHex.replace('#', ''), 16) || 0x5865f2;
    const embed = new EmbedBuilder().setColor(color).setTimestamp();

    if (title) embed.setTitle(title);
    if (description) embed.setDescription(description);
    if (footer) embed.setFooter({ text: footer });
    if (image) embed.setImage(image);
    if (thumbnail) embed.setThumbnail(thumbnail);
    if (f1name && f1value) embed.addFields({ name: f1name, value: f1value, inline: false });

    await channel.send({ embeds: [embed] });
    await interaction.reply({ content: `✅ Embed sent to ${channel}`, ephemeral: true });
    return `Sent custom embed to #${channel.name} (ID: ${channel.id})${title ? ` with title "${title}"` : ''}.`;
  },
};
