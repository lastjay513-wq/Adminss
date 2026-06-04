const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');

const PERM_CHOICES = [
  { name: 'View Channel', value: 'ViewChannel' },
  { name: 'Send Messages', value: 'SendMessages' },
  { name: 'Read Message History', value: 'ReadMessageHistory' },
  { name: 'Manage Messages', value: 'ManageMessages' },
  { name: 'Embed Links', value: 'EmbedLinks' },
  { name: 'Attach Files', value: 'AttachFiles' },
  { name: 'Mention Everyone', value: 'MentionEveryone' },
  { name: 'Connect (Voice)', value: 'Connect' },
  { name: 'Speak (Voice)', value: 'Speak' },
  { name: 'Administrator', value: 'Administrator' },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('perms')
    .setDescription('Manage channel/category permissions for roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)

    .addSubcommand(sub =>
      sub.setName('allow')
        .setDescription('Allow a permission for a role in a channel/category')
        .addChannelOption(opt => opt.setName('channel').setDescription('Channel or category').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Target role').setRequired(true))
        .addStringOption(opt =>
          opt.setName('permission').setDescription('Permission to allow').setRequired(true)
            .addChoices(...PERM_CHOICES)))

    .addSubcommand(sub =>
      sub.setName('deny')
        .setDescription('Deny a permission for a role in a channel/category')
        .addChannelOption(opt => opt.setName('channel').setDescription('Channel or category').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Target role').setRequired(true))
        .addStringOption(opt =>
          opt.setName('permission').setDescription('Permission to deny').setRequired(true)
            .addChoices(...PERM_CHOICES)))

    .addSubcommand(sub =>
      sub.setName('reset')
        .setDescription('Reset (neutral) a permission for a role in a channel')
        .addChannelOption(opt => opt.setName('channel').setDescription('Channel or category').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Target role').setRequired(true))
        .addStringOption(opt =>
          opt.setName('permission').setDescription('Permission to reset').setRequired(true)
            .addChoices(...PERM_CHOICES)))

    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('View permission overrides for a channel')
        .addChannelOption(opt => opt.setName('channel').setDescription('Channel or category').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel');
    const role = interaction.options.getRole('role');
    const perm = interaction.options.getString('permission');

    if (sub === 'allow') {
      await channel.permissionOverwrites.edit(role, { [perm]: true });
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x57f287)
          .setDescription(`✅ **Allowed** \`${perm}\` for **${role.name}** in ${channel}`)],
      });
      return `Allowed permission "${perm}" for role "${role.name}" (ID: ${role.id}) in #${channel.name} (ID: ${channel.id}).`;
    }

    if (sub === 'deny') {
      await channel.permissionOverwrites.edit(role, { [perm]: false });
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245)
          .setDescription(`🚫 **Denied** \`${perm}\` for **${role.name}** in ${channel}`)],
      });
      return `Denied permission "${perm}" for role "${role.name}" (ID: ${role.id}) in #${channel.name} (ID: ${channel.id}).`;
    }

    if (sub === 'reset') {
      await channel.permissionOverwrites.edit(role, { [perm]: null });
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xfee75c)
          .setDescription(`↩️ **Reset** \`${perm}\` for **${role.name}** in ${channel}`)],
      });
      return `Reset permission "${perm}" for role "${role.name}" (ID: ${role.id}) in #${channel.name} (ID: ${channel.id}).`;
    }

    if (sub === 'view') {
      const overwrites = channel.permissionOverwrites.cache;
      if (!overwrites.size) {
        await interaction.reply({
          embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(`No overrides set for ${channel}`)],
        });
        return `Viewed permissions for #${channel.name} (ID: ${channel.id}) — no overrides set.`;
      }
      const lines = [];
      for (const [id, overwrite] of overwrites) {
        const target =
          interaction.guild.roles.cache.get(id) ||
          interaction.guild.members.cache.get(id) ||
          id;
        const name = target.name || target.user?.tag || id;
        const allowed = overwrite.allow.toArray().join(', ') || 'None';
        const denied = overwrite.deny.toArray().join(', ') || 'None';
        lines.push(`**${name}**\n✅ Allow: ${allowed}\n🚫 Deny: ${denied}`);
      }
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x5865f2)
          .setTitle(`🔐 Permissions for #${channel.name}`)
          .setDescription(lines.join('\n\n').slice(0, 4000))],
      });
      return `Viewed ${overwrites.size} permission override(s) for #${channel.name} (ID: ${channel.id}).`;
    }
  },
};
