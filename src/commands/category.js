const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('category')
    .setDescription('Create and manage channel categories')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)

    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new category')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Category name').setRequired(true))
        .addRoleOption(opt =>
          opt.setName('restrict_to').setDescription('Only allow this role to see the category').setRequired(false))
        .addBooleanOption(opt =>
          opt.setName('private').setDescription('Hide from @everyone').setRequired(false)))

    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete a category (channels inside are NOT deleted)')
        .addChannelOption(opt =>
          opt.setName('category').setDescription('Category to delete').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('rename')
        .setDescription('Rename a category')
        .addChannelOption(opt =>
          opt.setName('category').setDescription('Category to rename').setRequired(true))
        .addStringOption(opt =>
          opt.setName('name').setDescription('New name').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all categories and their channels')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'create') {
      const name = interaction.options.getString('name');
      const restrictRole = interaction.options.getRole('restrict_to');
      const isPrivate = interaction.options.getBoolean('private') ?? false;

      const permissionOverwrites = [];
      if (isPrivate || restrictRole) {
        permissionOverwrites.push({ id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] });
        if (restrictRole)
          permissionOverwrites.push({ id: restrictRole.id, allow: [PermissionFlagsBits.ViewChannel] });
      }

      const category = await guild.channels.create({
        name,
        type: ChannelType.GuildCategory,
        permissionOverwrites,
      });

      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x57f287)
          .setTitle('✅ Category Created')
          .addFields(
            { name: 'Name', value: category.name, inline: true },
            { name: 'ID', value: category.id, inline: true },
            { name: 'Private', value: String(isPrivate || !!restrictRole), inline: true },
          )],
      });
      return `Created category "${category.name}" (ID: ${category.id})${isPrivate || restrictRole ? ', private' : ''}${restrictRole ? `, restricted to role "${restrictRole.name}"` : ''}.`;
    }

    if (sub === 'delete') {
      const cat = interaction.options.getChannel('category');
      if (cat.type !== ChannelType.GuildCategory) {
        await interaction.reply({ content: '❌ That is not a category.', ephemeral: true });
        return `Failed to delete — target channel "${cat.name}" (ID: ${cat.id}) is not a category.`;
      }
      const name = cat.name;
      const id = cat.id;
      await cat.delete();
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`🗑️ Deleted category **${name}**`)],
      });
      return `Deleted category "${name}" (ID: ${id}).`;
    }

    if (sub === 'rename') {
      const cat = interaction.options.getChannel('category');
      const oldName = cat.name;
      const name = interaction.options.getString('name');
      await cat.setName(name);
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(`✏️ Category renamed to **${name}**`)],
      });
      return `Renamed category "${oldName}" → "${name}" (ID: ${cat.id}).`;
    }

    if (sub === 'list') {
      const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory);
      const lines = [];
      for (const [, cat] of categories) {
        const children = guild.channels.cache
          .filter(c => c.parentId === cat.id)
          .map(c => `  ↳ #${c.name}`)
          .join('\n') || '  ↳ (empty)';
        lines.push(`**${cat.name}**\n${children}`);
      }
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x5865f2)
          .setTitle('📂 Categories')
          .setDescription(lines.join('\n\n') || 'No categories found.')],
      });
      return `Listed ${categories.size} categor${categories.size === 1 ? 'y' : 'ies'}.`;
    }
  },
};
