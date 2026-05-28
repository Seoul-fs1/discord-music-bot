const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Display all commands with descriptions'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🎵 Discord Music Bot - Commands')
      .setColor(config.embedColor)
      .setDescription('A feature-rich Discord music bot with voice channel management')
      .addFields(
        {
          name: '🎶 Music Playback',
          value: '`/play` - Play a song from YouTube\n' +
                 '`/pause` - Pause current playback\n' +
                 '`/resume` - Resume paused playback\n' +
                 '`/skip` - Skip to next song\n' +
                 '`/stop` - Stop playback and clear queue\n' +
                 '`/loop` - Toggle loop modes\n' +
                 '`/volume` - Adjust playback volume\n' +
                 '`/forward` - Skip forward by seconds\n' +
                 '`/backward` - Rewind by seconds\n' +
                 '`/queue` - Display current queue\n' +
                 '`/nowplaying` - Show currently playing song\n' +
                 '`/remove` - Remove song from queue\n' +
                 '`/shuffle` - Shuffle the queue',
          inline: false
        },
        {
          name: '🎤 Voice Channel Controls',
          value: '`/mute` - Server mute a user\n' +
                 '`/unmute` - Unmute a user\n' +
                 '`/deafen` - Server deafen a user\n' +
                 '`/undeafen` - Undeafen a user\n' +
                 '`/disconnect` - Disconnect a user\n' +
                 '`/move` - Move user to different channel',
          inline: false
        },
        {
          name: '⚙️ Voice Channel Management',
          value: '`/vcreate` - Create a new voice channel\n' +
                 '`/vdelete` - Delete a voice channel\n' +
                 '`/vlock` - Lock voice channel\n' +
                 '`/vunlock` - Unlock voice channel\n' +
                 '`/vlimit` - Set user limit for channel\n' +
                 '`/vrename` - Rename voice channel\n' +
                 '`/invite` - Give user permission to join locked channel',
          inline: false
        },
        {
          name: '🔧 Utilities',
          value: '`/join` - Make bot join your voice channel\n' +
                 '`/leave` - Make bot leave voice channel\n' +
                 '`/lyrics` - Fetch song lyrics\n' +
                 '`/help` - Display this help message',
          inline: false
        }
      )
      .setFooter({ text: 'Bot will auto-disconnect after 5 minutes of inactivity' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
