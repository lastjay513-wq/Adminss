/**
 * Command Usage Logger
 *
 * Sends a rich audit-log embed to:
 *   1. The executing user's DMs
 *   2. The guild's configured log channel (set via /setlogchannel)
 *
 * Log channel IDs are stored in-memory per guild. Call
 * `setLogChannel(guildId, channelId)` from the setlogchannel command to
 * register a channel, and `getLogChannelId(guildId)` to retrieve it.
 */

const { EmbedBuilder } = require('discord.js');

// In-memory map: guildId → channelId
// Survives for the lifetime of the process; wire up a DB for persistence.
const logChannelMap = new Map();

/**
 * Store the log channel ID for a guild.
 * @param {string} guildId
 * @param {string} channelId
 */
function setLogChannel(guildId, channelId) {
  logChannelMap.set(guildId, channelId);
}

/**
 * Retrieve the stored log channel ID for a guild, or null if unset.
 * @param {string} guildId
 * @returns {string|null}
 */
function getLogChannelId(guildId) {
  return logChannelMap.get(guildId) ?? null;
}

/**
 * Attempt to generate a permanent server invite for logging context.
 * Falls back gracefully if the bot lacks permission or no suitable channel
 * exists.
 *
 * @param {import('discord.js').Guild} guild
 * @returns {Promise<string>} Invite URL or a fallback string
 */
async function resolveGuildInvite(guild) {
  try {
    // Prefer an existing invite from the system channel or first text channel
    const targetChannel =
      guild.systemChannel ||
      guild.channels.cache.find(
        c =>
          c.isTextBased() &&
          !c.isThread() &&
          c.permissionsFor(guild.members.me)?.has('CreateInstantInvite'),
      );

    if (!targetChannel) return 'N/A (no suitable channel)';

    const invite = await targetChannel.createInvite({
      maxAge: 0,       // permanent
      maxUses: 0,      // unlimited
      unique: false,   // reuse existing if possible
      reason: 'Command audit log — invite link generation',
    });

    return `https://discord.gg/${invite.code}`;
  } catch {
    return 'N/A (missing permission)';
  }
}

/**
 * Build the standardised audit-log embed.
 *
 * @param {object} opts
 * @param {import('discord.js').User}  opts.user        - The user who ran the command
 * @param {import('discord.js').Guild} opts.guild       - The guild it was run in
 * @param {string}  opts.commandName  - e.g. "mod ban"
 * @param {string}  opts.result       - Human-readable outcome
 * @param {'success'|'error'} opts.status
 * @param {string}  opts.inviteUrl    - Pre-resolved invite URL
 * @returns {EmbedBuilder}
 */
function buildLogEmbed({ user, guild, commandName, result, status, inviteUrl }) {
  const color = status === 'success' ? 0x57f287 : 0xed4245;
  const statusIcon = status === 'success' ? '✅' : '❌';

  // discord.js v14 removed the discriminator display for migrated accounts;
  // fall back gracefully so the log is always readable.
  const discriminator = user.discriminator && user.discriminator !== '0'
    ? `#${user.discriminator}`
    : '';
  const userTag = `${user.username}${discriminator}`;

  return new EmbedBuilder()
    .setColor(color)
    .setTitle(`📋 Command Audit Log`)
    .setThumbnail(user.displayAvatarURL({ dynamic: true }))
    .addFields(
      {
        name: '👤 User',
        value: `@${userTag} (ID: \`${user.id}\`)`,
        inline: false,
      },
      {
        name: '🏠 Server',
        value: `**${guild.name}** (ID: \`${guild.id}\`)\n🔗 Invite: ${inviteUrl}`,
        inline: false,
      },
      {
        name: '⚡ Command',
        value: `\`/${commandName}\``,
        inline: true,
      },
      {
        name: `${statusIcon} Result`,
        value: result,
        inline: false,
      },
    )
    .setFooter({ text: `Audit log • ${guild.name}` })
    .setTimestamp();
}

/**
 * Send the audit-log embed to the user's DMs.
 * Silently swallows errors (e.g. user has DMs closed).
 *
 * @param {import('discord.js').User} user
 * @param {EmbedBuilder} embed
 */
async function sendDMLog(user, embed) {
  try {
    await user.send({ embeds: [embed] });
  } catch {
    // DMs closed or bot blocked — not a fatal error
  }
}

/**
 * Send the audit-log embed to the guild's configured log channel.
 * Falls back to searching for a channel named after LOG_CHANNEL_NAME from
 * config if no channel has been explicitly set via /setlogchannel.
 *
 * @param {import('discord.js').Guild} guild
 * @param {EmbedBuilder} embed
 */
async function sendChannelLog(guild, embed) {
  try {
    let channel = null;

    // 1. Check the in-memory map (set via /setlogchannel)
    const storedId = getLogChannelId(guild.id);
    if (storedId) {
      channel = guild.channels.cache.get(storedId) ?? null;
    }

    // 2. Fall back to config name match
    if (!channel) {
      const { LOG_CHANNEL_NAME } = require('../../config');
      channel = guild.channels.cache.find(
        c => c.name === LOG_CHANNEL_NAME || c.name.includes('bot-log'),
      ) ?? null;
    }

    if (channel) {
      await channel.send({ embeds: [embed] });
    }
  } catch {
    // Channel deleted, missing permissions, etc. — not fatal
  }
}

/**
 * Main entry point. Call this after every command execution.
 *
 * @param {object} opts
 * @param {import('discord.js').ChatInputCommandInteraction} opts.interaction
 * @param {string}  opts.commandName  - Full command name including subcommand, e.g. "mod ban"
 * @param {string}  opts.result       - Human-readable outcome description
 * @param {'success'|'error'} opts.status
 */
async function logCommandUsage({ interaction, commandName, result, status }) {
  const { user, guild } = interaction;

  if (!guild) return; // DM interactions — nothing to log server-side

  const inviteUrl = await resolveGuildInvite(guild);

  const embed = buildLogEmbed({
    user,
    guild,
    commandName,
    result,
    status,
    inviteUrl,
  });

  // Fire both deliveries concurrently; neither blocks the other
  await Promise.allSettled([
    sendDMLog(user, embed),
    sendChannelLog(guild, embed),
  ]);
}

module.exports = {
  logCommandUsage,
  setLogChannel,
  getLogChannelId,
};
