const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('channel')
    .setDescription('Create, delete, or manage channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)

    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new channel')
        .addStringOption(opt =>
          opt.setName('name').setDescription('Channel name').setRequired(true))
        .addStringOption(opt =>
          opt.setName('type')
            .setDescription('Channel type')
            .setRequired(true)
            .addChoices(
              { name: 'Text', value: 'text' },
              { name: 'Voice', value: 'voice' },
              { name: 'Announcement', value: 'announcement' },
              { name: 'Forum', value: 'forum' },
            ))
        .addStringOption(opt =>
          opt.setName('topic').setDescription('Channel topic/description').setRequired(false))
        .addChannelOption(opt =>
          opt.setName('category').setDescription('Parent category').setRequired(false))
        .addRoleOption(opt =>
          opt.setName('restrict_to').setDescription('Only allow this role to view').setRequired(false)))

    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel to delete').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('rename')
        .setDescription('Rename a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel to rename').setRequired(true))
        .addStringOption(opt =>
          opt.setName('name').setDescription('New name').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('slowmode')
        .setDescription('Set slowmode on a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Target channel').setRequired(true))
        .addIntegerOption(opt =>
          opt.setName('seconds').setDescription('Slowmode in seconds (0 to disable)').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('lock')
        .setDescription('Lock a channel (prevent @everyone from sending)')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel to lock').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('unlock')
        .setDescription('Unlock a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Channel to unlock').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'create') {
      const name = interaction.options.getString('name').replace(/\s+/g, '-').toLowerCase();
      const typeStr = interaction.options.getString('type');
      const topic = interaction.options.getString('topic');
      const category = interaction.options.getChannel('category');
      const restrictRole = interaction.options.getRole('restrict_to');

      const typeMap = {
        text: ChannelType.GuildText,
        voice: ChannelType.GuildVoice,
        announcement: ChannelType.GuildAnnouncement,
        forum: ChannelType.GuildForum,
      };

      const permissionOverwrites = [];
      if (restrictRole) {
        permissionOverwrites.push(
          { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
          { id: restrictRole.id, allow: [PermissionFlagsBits.ViewChannel] },
        );
      }

      const ch = await guild.channels.create({
        name,
        type: typeMap[typeStr],
        topic: topic || undefined,
        parent: category?.id || null,
        permissionOverwrites,
      });

      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x57f287)
          .setTitle('✅ Channel Created')
          .addFields(
            { name: 'Channel', value: ch.toString(), inline: true },
            { name: 'Type', value: typeStr, inline: true },
            { name: 'Category', value: category?.name || 'None', inline: true },
          )],
      });
      return `Created ${typeStr} channel #${ch.name} (ID: ${ch.id})${category ? ` in category "${category.name}"` : ''}${restrictRole ? `, restricted to role "${restrictRole.name}"` : ''}.`;
    }

    if (sub === 'delete') {
      const ch = interaction.options.getChannel('channel');
      const name = ch.name;
      const id = ch.id;
      await ch.delete();
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`🗑️ Deleted #${name}`)],
      });
      return `Deleted channel #${name} (ID: ${id}).`;
    }

    if (sub === 'rename') {
      const ch = interaction.options.getChannel('channel');
      const oldName = ch.name;
      const name = interaction.options.getString('name');
      await ch.setName(name);
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x5865f2)
          .setDescription(`✏️ Renamed channel to **${name}**`)],
      });
      return `Renamed channel #${oldName} → #${name} (ID: ${ch.id}).`;
    }

    if (sub === 'slowmode') {
      const ch = interaction.options.getChannel('channel');
      const secs = interaction.options.getInteger('seconds');
      await ch.setRateLimitPerUser(secs);
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xfee75c)
          .setDescription(secs === 0
            ? `⏱️ Slowmode disabled in ${ch}`
            : `⏱️ Slowmode set to **${secs}s** in ${ch}`)],
      });
      return secs === 0
        ? `Disabled slowmode in #${ch.name} (ID: ${ch.id}).`
        : `Set slowmode to ${secs}s in #${ch.name} (ID: ${ch.id}).`;
    }

    if (sub === 'lock') {
      const ch = interaction.options.getChannel('channel');
      await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: false });
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245)
          .setDescription(`🔒 ${ch} is now **locked**`)],
      });
      return `Locked channel #${ch.name} (ID: ${ch.id}) — @everyone SendMessages denied.`;
    }

    if (sub === 'unlock') {
      const ch = interaction.options.getChannel('channel');
      await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: null });
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x57f287)
          .setDescription(`🔓 ${ch} is now **unlocked**`)],
      });
      return `Unlocked channel #${ch.name} (ID: ${ch.id}) — @everyone SendMessages reset.`;
    }
  },
};
