const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Manage roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)

    // Give role
    .addSubcommand(sub =>
      sub.setName('give')
        .setDescription('Give a role to a member')
        .addUserOption(opt => opt.setName('user').setDescription('Target user').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Role to give').setRequired(true)))

    // Remove role
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a role from a member')
        .addUserOption(opt => opt.setName('user').setDescription('Target user').setRequired(true))
        .addRoleOption(opt => opt.setName('role').setDescription('Role to remove').setRequired(true)))

    // Create role
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new role')
        .addStringOption(opt => opt.setName('name').setDescription('Role name').setRequired(true))
        .addStringOption(opt => opt.setName('color').setDescription('Hex color (e.g. #ff0000)').setRequired(false))
        .addBooleanOption(opt => opt.setName('hoist').setDescription('Display separately in member list').setRequired(false))
        .addBooleanOption(opt => opt.setName('mentionable').setDescription('Allow @mentioning').setRequired(false)))

    // Delete role
    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete a role')
        .addRoleOption(opt => opt.setName('role').setDescription('Role to delete').setRequired(true)))

    // Info about a role
    .addSubcommand(sub =>
      sub.setName('info')
        .setDescription('Get info about a role')
        .addRoleOption(opt => opt.setName('role').setDescription('Role to inspect').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'give') {
      const member = interaction.options.getMember('user');
      const role = interaction.options.getRole('role');
      if (role.position >= interaction.guild.members.me.roles.highest.position) {
        await interaction.reply({ content: '❌ That role is above my highest role.', ephemeral: true });
        return `Failed to give role "${role.name}" (ID: ${role.id}) to ${member.user.tag} — role is above bot's highest role.`;
      }
      await member.roles.add(role);
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x57f287)
          .setDescription(`✅ Gave **${role.name}** to ${member}`)],
      });
      return `Gave role "${role.name}" (ID: ${role.id}) to ${member.user.tag} (ID: ${member.id}).`;
    }

    if (sub === 'remove') {
      const member = interaction.options.getMember('user');
      const role = interaction.options.getRole('role');
      await member.roles.remove(role);
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245)
          .setDescription(`✅ Removed **${role.name}** from ${member}`)],
      });
      return `Removed role "${role.name}" (ID: ${role.id}) from ${member.user.tag} (ID: ${member.id}).`;
    }

    if (sub === 'create') {
      const name = interaction.options.getString('name');
      const color = interaction.options.getString('color') || null;
      const hoist = interaction.options.getBoolean('hoist') ?? false;
      const mentionable = interaction.options.getBoolean('mentionable') ?? false;

      const role = await interaction.guild.roles.create({
        name,
        color: color ? parseInt(color.replace('#', ''), 16) : undefined,
        hoist,
        mentionable,
      });

      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(role.color || 0x5865f2)
          .setTitle('✅ Role Created')
          .addFields(
            { name: 'Name', value: role.toString(), inline: true },
            { name: 'ID', value: role.id, inline: true },
            { name: 'Color', value: color || 'Default', inline: true },
          )],
      });
      return `Created role "${role.name}" (ID: ${role.id}), color: ${color || 'default'}, hoisted: ${hoist}, mentionable: ${mentionable}.`;
    }

    if (sub === 'delete') {
      const role = interaction.options.getRole('role');
      const name = role.name;
      const id = role.id;
      await role.delete();
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245)
          .setDescription(`🗑️ Deleted role **${name}**`)],
      });
      return `Deleted role "${name}" (ID: ${id}).`;
    }

    if (sub === 'info') {
      const role = interaction.options.getRole('role');
      const perms = role.permissions.toArray().slice(0, 10).join(', ') || 'None';
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(role.color || 0x5865f2)
          .setTitle(`🏷️ Role: ${role.name}`)
          .addFields(
            { name: 'ID', value: role.id, inline: true },
            { name: 'Color', value: `#${role.color.toString(16).padStart(6, '0')}`, inline: true },
            { name: 'Hoisted', value: String(role.hoist), inline: true },
            { name: 'Mentionable', value: String(role.mentionable), inline: true },
            { name: 'Members', value: String(role.members.size), inline: true },
            { name: 'Position', value: String(role.position), inline: true },
            { name: 'Key Permissions', value: perms, inline: false },
          )],
      });
      return `Viewed info for role "${role.name}" (ID: ${role.id}), ${role.members.size} member(s).`;
    }
  },
};
