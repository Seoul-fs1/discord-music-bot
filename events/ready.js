/**
 * Ready Event Handler
 * Fired when the bot is ready and connected to Discord
 */

const { Events, ActivityType } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`📊 Serving ${client.guilds.cache.size} guild(s)`);
    
    // Set bot activity
    client.user.setActivity('🎵 /help for commands', { 
      type: ActivityType.Listening 
    });
  }
};
