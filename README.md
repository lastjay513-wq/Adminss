# 🤖 Discord Admin Bot

A full-featured Discord moderation & admin bot with AutoMod, logging, embeds, and server management.

---

## ✅ Features

| Feature | Commands |
|---|---|
| 📣 Messaging | `/say`, `/announce`, `/embed` |
| 🏷️ Roles | `/role give/remove/create/delete/info` |
| 📂 Channels | `/channel create/delete/rename/slowmode/lock/unlock` |
| 📁 Categories | `/category create/delete/rename/list` |
| 🔐 Permissions | `/perms allow/deny/reset/view` |
| 🛡️ AutoMod | `/automod status/addword/removeword/setmaxmentions/setcapslimit/setspam` |
| ⚖️ Moderation | `/mod ban/unban/kick/timeout/untimeout/warn/purge` |
| 🔗 Utility | `/invite`, `/setlogchannel` |
| 📥 Join Logs | Auto-logs every join & leave with invite tracking |

---

## 🚀 Setup

### 1. Prerequisites
- Node.js v18 or higher
- A Discord bot token (already set in `config.js`)

### 2. Install dependencies
```bash
npm install
```

### 3. (Optional) Customize config
Edit `config.js`:
- `LOG_CHANNEL_NAME` — name of the channel where logs appear (default: `bot-logs`)
- `AUTOMOD.BANNED_WORDS` — add words you want AutoMod to block

### 4. Deploy slash commands to Discord
```bash
node deploy-commands.js
```
> Only needed once (or when you add/change commands). Global commands can take up to 1 hour to appear in all servers.

### 5. Start the bot
```bash
npm start
```

---

## 🔑 Required Bot Permissions

When inviting your bot, ensure it has these permissions:
- **Administrator** (easiest) OR the following individually:
  - Manage Channels
  - Manage Roles
  - Manage Messages
  - Ban Members
  - Kick Members
  - Moderate Members (Timeout)
  - Create Instant Invite
  - View Audit Log
  - Send Messages
  - Embed Links
  - Read Message History
  - Manage Guild

### Required Privileged Gateway Intents (enable in Discord Dev Portal):
- ✅ Server Members Intent
- ✅ Message Content Intent
- ✅ Presence Intent

---

## 📋 Bot Invite Link

```
https://discord.com/oauth2/authorize?client_id=1511972391847329822&permissions=8&scope=bot%20applications.commands
```
(Uses Administrator permission — simplest for a private server)

---

## 📁 File Structure

```
discord-bot/
├── index.js              # Bot entry point
├── deploy-commands.js    # Slash command registration
├── config.js             # Token, settings, AutoMod config
├── package.json
└── src/
    ├── commands/
    │   ├── say.js
    │   ├── announce.js
    │   ├── embed.js
    │   ├── role.js
    │   ├── channel.js
    │   ├── category.js
    │   ├── perms.js
    │   ├── automod.js
    │   ├── mod.js
    │   ├── invite.js
    │   ├── setlogchannel.js
    │   └── help.js
    └── events/
        ├── ready.js
        ├── interactionCreate.js
        ├── messageCreate.js     # AutoMod
        ├── guildMemberAdd.js    # Join logs
        ├── guildMemberRemove.js # Leave logs
        └── guildCreate.js       # Invite tracking init
```

---

## 🪵 Join Logging

Create a channel named **`bot-logs`** in your server. The bot will automatically log:
- 📥 Member joins (with invite code used, inviter, account age)
- 📤 Member leaves (with roles they had)
- 🛡️ AutoMod actions

---

## 🛡️ AutoMod (Always-On)

AutoMod runs automatically without any setup. It watches for:
- **Banned words** — customizable list
- **Mass mentions** — default: 5+ mentions
- **Caps abuse** — default: 70%+ caps
- **Spam** — default: 5 messages in 5 seconds

Violations are deleted and logged. Configure with `/automod` commands.
