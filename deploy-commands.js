const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { TOKEN, CLIENT_ID } = require('./config');

const commands = [];
const commandFiles = fs.readdirSync(path.join(__dirname, 'src/commands')).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(`./src/commands/${file}`);
  if (command.data) {
    commands.push(command.data.toJSON());
    console.log(`📦 Registered: ${command.data.name}`);
  }
}

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log(`\n🚀 Deploying ${commands.length} slash commands globally...`);
    const data = await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );
    console.log(`✅ Successfully deployed ${data.length} commands!\n`);
  } catch (error) {
    console.error('❌ Deploy failed:', error);
  }
})();
