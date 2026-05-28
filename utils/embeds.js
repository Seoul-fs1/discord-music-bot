/**
 * Embed Utility Functions
 * Creates formatted embed messages for better UI/UX
 */

const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

/**
 * Create a standard embed with bot color
 */
function createEmbed(title, description, color = config.embedColor) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp();
}

/**
 * Create error embed
 */
function createErrorEmbed(message) {
  return createEmbed('❌ Error', message, '#FF0000');
}

/**
 * Create success embed
 */
function createSuccessEmbed(message) {
  return createEmbed('✅ Success', message, '#00FF00');
}

/**
 * Create info embed
 */
function createInfoEmbed(title, message) {
  return createEmbed(title, message, config.embedColor);
}

/**
 * Create now playing embed with progress bar
 */
function createNowPlayingEmbed(song, position, duration, queue) {
  const embed = new EmbedBuilder()
    .setTitle('🎵 Now Playing')
    .setDescription(`**[${song.title}](${song.url})**`)
    .setColor(config.embedColor)
    .setThumbnail(song.thumbnail || null)
    .addFields(
      { name: 'Duration', value: formatTime(position) + ' / ' + formatTime(duration), inline: true },
      { name: 'Volume', value: `${queue.volume}%`, inline: true },
      { name: 'Loop', value: queue.loop === 'off' ? 'Off' : queue.loop === 'song' ? 'Song' : 'Queue', inline: true }
    )
    .setTimestamp();

  // Add progress bar
  if (duration > 0) {
    const progress = Math.floor((position / duration) * 20);
    const bar = '▬'.repeat(progress) + '🔘' + '▬'.repeat(20 - progress);
    embed.addFields({ name: '\u200b', value: bar });
  }

  return embed;
}

/**
 * Create queue embed
 */
function createQueueEmbed(queue, currentSong) {
  const embed = new EmbedBuilder()
    .setTitle('📋 Queue')
    .setColor(config.embedColor)
    .setTimestamp();

  if (queue.songs.length === 0) {
    embed.setDescription('Queue is empty');
    return embed;
  }

  let description = '';
  
  // Show current song
  if (currentSong) {
    description += `**Now Playing:** [${currentSong.title}](${currentSong.url})\n\n`;
  }

  // Show next 10 songs
  const startIndex = currentSong ? queue.currentIndex + 1 : 0;
  const endIndex = Math.min(startIndex + 10, queue.songs.length);
  
  if (startIndex < queue.songs.length) {
    description += '**Up Next:**\n';
    for (let i = startIndex; i < endIndex; i++) {
      const song = queue.songs[i];
      description += `${i + 1}. [${song.title}](${song.url}) - ${song.duration || 'Unknown'}\n`;
    }
    
    if (queue.songs.length > endIndex) {
      description += `\n...and ${queue.songs.length - endIndex} more`;
    }
  }

  embed.setDescription(description);
  embed.setFooter({ text: `Total: ${queue.songs.length} songs | Loop: ${queue.loop}` });

  return embed;
}

/**
 * Format time in seconds to MM:SS
 */
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

module.exports = {
  createEmbed,
  createErrorEmbed,
  createSuccessEmbed,
  createInfoEmbed,
  createNowPlayingEmbed,
  createQueueEmbed,
  formatTime
};
