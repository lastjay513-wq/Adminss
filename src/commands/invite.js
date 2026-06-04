const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Create an invite link for this server')
    .setDefaultMemberPermissions(PermissionFlagsBits.CreateInstantInvite)
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Channel to invite to (default: current)').setRequired(false))
    .addIntegerOption(opt =>
      opt.setName('max_uses').setDescription('Max uses (0 = unlimited)').setRequired(false))
    .addIntegerOption(opt =>
      opt.setName('expires_hours').setDescription('Expires after N hours (0 = never)').setRequired(false))
    .addBooleanOption(opt =>
      opt.setName('temporary').setDescription('Kick users when they go offline').setRequired(false)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const maxUses = interaction.options.getInteger('max_uses') ?? 0;
    const expiresHours = interaction.options.getInteger('expires_hours') ?? 0;
    const temporary = interaction.options.getBoolean('temporary') ?? false;

    const invite = await channel.createInvite({
      maxUses,
      maxAge: expiresHours * 3600,
      temporary,
      reason: `Invite created by ${interaction.user.tag}`,
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🔗 Invite Link Created')
      .setDescription(`**https://discord.gg/${invite.code}**`)
      .addFields(
        { name: '📍 Channel', value: channel.toString(), inline: true },
        { name: '🔁 Max Uses', value: maxUses === 0 ? 'Unlimited' : String(maxUses), inline: true },
        { name: '⏳ Expires', value: expiresHours === 0 ? 'Never' : `${expiresHours}h`, inline: true },
        { name: '👤 Temporary', value: String(temporary), inline: true },
        { name: '📋 Created By', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    return `Created invite https://discord.gg/${invite.code} for #${channel.name} — max uses: ${maxUses === 0 ? 'unlimited' : maxUses}, expires: ${expiresHours === 0 ? 'never' : `${expiresHours}h`}, temporary: ${temporary}.`;
  },
};
