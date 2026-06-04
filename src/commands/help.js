const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all bot commands'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🤖 Bot Commands')
      .setDescription('Use `/` to see all commands with descriptions.')
      .addFields(
        {
          name: '📣 Messaging',
          value: [
            '`/say` — Make the bot say something',
            '`/announce` — Send an announcement embed',
            '`/embed` — Build a custom embed message',
          ].join('\n'),
        },
        {
          name: '🏷️ Roles',
          value: [
            '`/role give` — Give a role to a user',
            '`/role remove` — Remove a role from a user',
            '`/role create` — Create a new role',
            '`/role delete` — Delete a role',
            '`/role info` — View role details',
          ].join('\n'),
        },
        {
          name: '📂 Channels & Categories',
          value: [
            '`/channel create` — Create a channel',
            '`/channel delete` — Delete a channel',
            '`/channel rename` — Rename a channel',
            '`/channel slowmode` — Set slowmode',
            '`/channel lock / unlock` — Lock/unlock',
            '`/category create/delete/rename/list` — Manage categories',
          ].join('\n'),
        },
        {
          name: '🔐 Permissions',
          value: [
            '`/perms allow` — Allow a permission',
            '`/perms deny` — Deny a permission',
            '`/perms reset` — Reset a permission',
            '`/perms view` — View channel overrides',
          ].join('\n'),
        },
        {
          name: '🛡️ AutoMod',
          value: [
            '`/automod status` — View settings',
            '`/automod addword / removeword` — Manage banned words',
            '`/automod setmaxmentions` — Set mention limit',
            '`/automod setcapslimit` — Set caps % limit',
            '`/automod setspam` — Set spam threshold',
          ].join('\n'),
        },
        {
          name: '⚖️ Moderation',
          value: [
            '`/mod ban / unban` — Ban/unban users',
            '`/mod kick` — Kick a member',
            '`/mod timeout / untimeout` — Timeout users',
            '`/mod warn` — Warn a user via DM',
            '`/mod purge` — Bulk delete messages',
          ].join('\n'),
        },
        {
          name: '🔗 Utility',
          value: [
            '`/invite` — Generate a server invite link',
            '`/setlogchannel` — Set the log channel',
          ].join('\n'),
        },
      )
      .setFooter({ text: 'Join logs auto-fire when members join/leave • AutoMod runs 24/7' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
    return 'Displayed the help command list.';
  },
};
