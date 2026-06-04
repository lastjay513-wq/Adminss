const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { AUTOMOD, LOG_CHANNEL_NAME } = require('../../config');

// Spam tracker: userId -> [timestamps]
const spamTracker = new Map();

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.guild) return;

    // Skip admins/mods
    if (message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) return;

    const content = message.content;
    let reason = null;

    // 1. Banned words check
    const lower = content.toLowerCase();
    for (const word of AUTOMOD.BANNED_WORDS) {
      if (lower.includes(word.toLowerCase())) {
        reason = `🚫 Banned word detected`;
        break;
      }
    }

    // 2. Mass mention check
    if (!reason && message.mentions.users.size > AUTOMOD.MAX_MENTIONS) {
      reason = `🔔 Mass mention (${message.mentions.users.size} users)`;
    }

    // 3. Caps lock abuse
    if (!reason && content.length > 10) {
      const caps = content.replace(/[^A-Za-z]/g, '');
      const capsPercent = caps.length > 0
        ? (caps.replace(/[^A-Z]/g, '').length / caps.length) * 100
        : 0;
      if (capsPercent > AUTOMOD.MAX_CAPS_PERCENT) {
        reason = `🔠 Excessive caps (${Math.round(capsPercent)}%)`;
      }
    }

    // 4. Spam detection
    if (!reason) {
      const now = Date.now();
      const uid = message.author.id;
      if (!spamTracker.has(uid)) spamTracker.set(uid, []);
      const timestamps = spamTracker.get(uid).filter(t => now - t < AUTOMOD.SPAM_INTERVAL);
      timestamps.push(now);
      spamTracker.set(uid, timestamps);
      if (timestamps.length >= AUTOMOD.SPAM_THRESHOLD) {
        reason = `⚡ Spam detected (${timestamps.length} msgs in ${AUTOMOD.SPAM_INTERVAL / 1000}s)`;
        spamTracker.set(uid, []);
      }
    }

    if (!reason) return;

    // Delete the message
    try { await message.delete(); } catch (_) {}

    // Warn the user
    const warnEmbed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setTitle('⚠️ AutoMod Warning')
      .setDescription(`${message.author}, your message was removed.\n**Reason:** ${reason}`)
      .setTimestamp();

    const warned = await message.channel.send({ embeds: [warnEmbed] });
    setTimeout(() => warned.delete().catch(() => {}), 7000);

    // Log it
    const logChannel =
      message.guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME) ||
      message.guild.channels.cache.find(c => c.name.includes('log'));

    if (logChannel) {
      const logEmbed = new EmbedBuilder()
        .setColor(0xfee75c)
        .setTitle('🛡️ AutoMod Action')
        .addFields(
          { name: '👤 User', value: `${message.author} (${message.author.tag})`, inline: true },
          { name: '📍 Channel', value: `${message.channel}`, inline: true },
          { name: '❗ Reason', value: reason, inline: false },
          { name: '📝 Message', value: content.slice(0, 300) || '*empty*', inline: false },
        )
        .setTimestamp();
      logChannel.send({ embeds: [logEmbed] });
    }
  },
};
