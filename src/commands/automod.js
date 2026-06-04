const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { AUTOMOD } = require('../../config');

// Runtime mutable config (in-memory; add a JSON/DB for persistence)
const automodConfig = { ...AUTOMOD };

module.exports = {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure the AutoMod system')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addSubcommand(sub =>
      sub.setName('status')
        .setDescription('Show current AutoMod settings'))

    .addSubcommand(sub =>
      sub.setName('addword')
        .setDescription('Add a banned word')
        .addStringOption(opt => opt.setName('word').setDescription('Word to ban').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('removeword')
        .setDescription('Remove a banned word')
        .addStringOption(opt => opt.setName('word').setDescription('Word to unban').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('setmaxmentions')
        .setDescription('Set max allowed mentions per message')
        .addIntegerOption(opt => opt.setName('count').setDescription('Max mentions (default 5)').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('setcapslimit')
        .setDescription('Set max % caps before flagging')
        .addIntegerOption(opt => opt.setName('percent').setDescription('Percent (1-100)').setRequired(true)))

    .addSubcommand(sub =>
      sub.setName('setspam')
        .setDescription('Set spam threshold')
        .addIntegerOption(opt => opt.setName('messages').setDescription('Messages allowed before spam').setRequired(true))
        .addIntegerOption(opt => opt.setName('seconds').setDescription('Within how many seconds').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'status') {
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0x5865f2)
          .setTitle('🛡️ AutoMod Config')
          .addFields(
            { name: '🔠 Max Caps %', value: `${automodConfig.MAX_CAPS_PERCENT}%`, inline: true },
            { name: '🔔 Max Mentions', value: String(automodConfig.MAX_MENTIONS), inline: true },
            { name: '⚡ Spam', value: `${automodConfig.SPAM_THRESHOLD} msgs / ${automodConfig.SPAM_INTERVAL / 1000}s`, inline: true },
            { name: '🚫 Banned Words', value: automodConfig.BANNED_WORDS.length > 0 ? automodConfig.BANNED_WORDS.join(', ') : 'None', inline: false },
          )],
        ephemeral: true,
      });
      return 'Viewed AutoMod configuration status.';
    }

    if (sub === 'addword') {
      const word = interaction.options.getString('word').toLowerCase();
      const alreadyExists = automodConfig.BANNED_WORDS.includes(word);
      if (!alreadyExists) automodConfig.BANNED_WORDS.push(word);
      await interaction.reply({ content: `✅ Added **${word}** to banned words.`, ephemeral: true });
      return alreadyExists
        ? `Attempted to add "${word}" to banned words — word already existed.`
        : `Added "${word}" to the AutoMod banned words list.`;
    }

    if (sub === 'removeword') {
      const word = interaction.options.getString('word').toLowerCase();
      automodConfig.BANNED_WORDS = automodConfig.BANNED_WORDS.filter(w => w !== word);
      await interaction.reply({ content: `✅ Removed **${word}** from banned words.`, ephemeral: true });
      return `Removed "${word}" from the AutoMod banned words list.`;
    }

    if (sub === 'setmaxmentions') {
      automodConfig.MAX_MENTIONS = interaction.options.getInteger('count');
      await interaction.reply({ content: `✅ Max mentions set to **${automodConfig.MAX_MENTIONS}**.`, ephemeral: true });
      return `AutoMod max mentions threshold set to ${automodConfig.MAX_MENTIONS}.`;
    }

    if (sub === 'setcapslimit') {
      automodConfig.MAX_CAPS_PERCENT = interaction.options.getInteger('percent');
      await interaction.reply({ content: `✅ Caps limit set to **${automodConfig.MAX_CAPS_PERCENT}%**.`, ephemeral: true });
      return `AutoMod caps limit set to ${automodConfig.MAX_CAPS_PERCENT}%.`;
    }

    if (sub === 'setspam') {
      automodConfig.SPAM_THRESHOLD = interaction.options.getInteger('messages');
      automodConfig.SPAM_INTERVAL = interaction.options.getInteger('seconds') * 1000;
      await interaction.reply({ content: `✅ Spam: **${automodConfig.SPAM_THRESHOLD}** msgs in **${automodConfig.SPAM_INTERVAL / 1000}s**.`, ephemeral: true });
      return `AutoMod spam threshold set to ${automodConfig.SPAM_THRESHOLD} messages per ${automodConfig.SPAM_INTERVAL / 1000}s.`;
    }
  },
};
