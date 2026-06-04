module.exports = {
  TOKEN: 'MTUxMTk3MjM5MTg0NzMyOTgyMg.Gp29II.fKW2ci6h7_ReQOdHYPraMFEJAffx2RulHNVFL8',
  CLIENT_ID: '1511972391847329822',

  // Set this to the channel ID where you want join logs to appear
  // You can change this per-guild via /setlogchannel command
  LOG_CHANNEL_NAME: 'bot-logs',

  // Default automod settings
  AUTOMOD: {
    MAX_MENTIONS: 5,
    MAX_CAPS_PERCENT: 70,
    SPAM_THRESHOLD: 5,       // messages
    SPAM_INTERVAL: 5000,     // milliseconds
    BANNED_WORDS: ['badword1', 'badword2'], // add your own
  },
};
