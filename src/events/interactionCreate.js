const { EmbedBuilder } = require('discord.js');
const { logCommandUsage } = require('../utils/logger');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    // Build the full command name including any subcommand for richer logs
    const subcommand = interaction.options.getSubcommand(false);
    const fullCommandName = subcommand
      ? `${interaction.commandName} ${subcommand}`
      : interaction.commandName;

    try {
      const result = await command.execute(interaction, client);

      // Commands may return a descriptive result string; fall back to a
      // generic success message when they return nothing (undefined/void).
      const outcome =
        typeof result === 'string' && result.trim().length > 0
          ? result
          : 'Command completed successfully.';

      await logCommandUsage({
        interaction,
        commandName: fullCommandName,
        result: outcome,
        status: 'success',
      });
    } catch (error) {
      console.error(`❌ Error in /${fullCommandName}:`, error);

      const errorEmbed = new EmbedBuilder()
        .setColor(0xff0000)
        .setTitle('⚠️ Command Error')
        .setDescription('Something went wrong while running this command.')
        .setTimestamp();

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
      } else {
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
      }

      await logCommandUsage({
        interaction,
        commandName: fullCommandName,
        result: `Error: ${error.message ?? 'Unknown error'}`,
        status: 'error',
      });
    }
  },
};
