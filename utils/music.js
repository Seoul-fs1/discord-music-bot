/**
 * Music Utility Functions
 * Handles audio streaming and playback
 */

const { createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus, getVoiceConnection, joinVoiceChannel } = require('@discordjs/voice');
const { EmbedBuilder } = require('discord.js');
const play = require('play-dl');
const ffmpeg = require('ffmpeg-static');
const queue = require('./queue');
const { createErrorEmbed, createSuccessEmbed, createNowPlayingEmbed } = require('./embeds');
const config = require('../config.json');

// Set FFmpeg path for play-dl
play.setToken({
  soundcloud: {
    client_id: process.env.SOUNDCLOUD_CLIENT_ID || ''
  }
});

/**
 * Join voice channel
 */
async function joinChannel(interaction) {
  const member = interaction.member;
  if (!member || !member.voice.channel) {
    return { error: 'You need to be in a voice channel!' };
  }

  const voiceChannel = member.voice.channel;
  const guildId = interaction.guild.id;
  const queueData = queue.get(guildId);

  try {
    // Check if already connected
    let connection = getVoiceConnection(guildId);
    
    if (!connection || connection.state.status === VoiceConnectionStatus.Disconnected) {
      connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: guildId,
        adapterCreator: interaction.guild.voiceAdapterCreator,
      });

      // Wait for connection to be ready
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Connection timeout')), 10000);
        
        connection.once(VoiceConnectionStatus.Ready, () => {
          clearTimeout(timeout);
          resolve();
        });
        
        connection.once(VoiceConnectionStatus.Disconnected, () => {
          clearTimeout(timeout);
          reject(new Error('Connection disconnected'));
        });
      });
    }

    // Create audio player if needed
    if (!queueData.player) {
      const player = createAudioPlayer();
      queueData.player = player;
      
      player.on(AudioPlayerStatus.Idle, async () => {
        await playNext(guildId, interaction);
      });

      player.on('error', (error) => {
        console.error('Audio player error:', error);
      });
    }

    connection.subscribe(queueData.player);
    queueData.connection = connection;
    queueData.voiceChannel = voiceChannel;
    queueData.textChannel = interaction.channel;

    return { success: true, connection };
  } catch (error) {
    console.error('Error joining voice channel:', error);
    return { error: `Failed to join voice channel: ${error.message}` };
  }
}

/**
 * Play a song
 */
async function playSong(guildId, song, interaction) {
  const queueData = queue.get(guildId);
  
  try {
    // Get stream from play-dl
    let stream;
    if (song.url.includes('youtube.com') || song.url.includes('youtu.be')) {
      const streamInfo = await play.stream(song.url);
      stream = streamInfo.stream;
    } else {
      // For other sources, try to get stream
      try {
        const streamInfo = await play.stream(song.url);
        stream = streamInfo.stream;
      } catch (err) {
        // Fallback to direct URL
        stream = song.url;
      }
    }

    // Create audio resource
    const resource = createAudioResource(stream, {
      inputType: play.is_expired() ? 'unknown' : 'webm/opus',
      inlineVolume: true,
    });

    resource.volume.setVolume(queueData.volume / 100);
    queueData.resource = resource;
    queueData.player.play(resource);
    queueData.isPlaying = true;
    queueData.isPaused = false;
    queueData.currentIndex = queueData.songs.indexOf(song);
    queue.updateActivity(guildId);

    // Send now playing embed
    if (interaction && !interaction.replied && !interaction.deferred) {
      const embed = createNowPlayingEmbed(song, 0, song.duration || 0, queueData);
      await interaction.reply({ embeds: [embed] });
    }

    return { success: true };
  } catch (error) {
    console.error('Error playing song:', error);
    return { error: `Failed to play song: ${error.message}` };
  }
}

/**
 * Play next song in queue
 */
async function playNext(guildId, interaction) {
  const queueData = queue.get(guildId);
  const nextSong = queue.next(guildId);

  if (nextSong) {
    await playSong(guildId, nextSong, interaction);
  } else {
    // No more songs, stop playback
    queueData.isPlaying = false;
    queueData.isPaused = false;
    
    if (queueData.textChannel) {
      const embed = createSuccessEmbed('Queue finished!');
      await queueData.textChannel.send({ embeds: [embed] });
    }

    // Auto leave if enabled
    if (config.autoLeave) {
      setTimeout(async () => {
        const checkQueue = queue.get(guildId);
        if (!checkQueue.isPlaying && Date.now() - checkQueue.lastActivity > config.autoLeaveCooldown) {
          await leaveChannel(guildId);
        }
      }, config.autoLeaveCooldown);
    }
  }
}

/**
 * Pause playback
 */
function pause(guildId) {
  const queueData = queue.get(guildId);
  if (queueData.player && queueData.isPlaying && !queueData.isPaused) {
    queueData.player.pause();
    queueData.isPaused = true;
    queue.updateActivity(guildId);
    return { success: true };
  }
  return { error: 'Nothing is currently playing' };
}

/**
 * Resume playback
 */
function resume(guildId) {
  const queueData = queue.get(guildId);
  if (queueData.player && queueData.isPaused) {
    queueData.player.unpause();
    queueData.isPaused = false;
    queue.updateActivity(guildId);
    return { success: true };
  }
  return { error: 'Nothing is currently paused' };
}

/**
 * Stop playback
 */
function stop(guildId) {
  const queueData = queue.get(guildId);
  if (queueData.player) {
    queueData.player.stop();
    queueData.isPlaying = false;
    queueData.isPaused = false;
    queue.clear(guildId);
    queue.updateActivity(guildId);
    return { success: true };
  }
  return { error: 'Nothing is currently playing' };
}

/**
 * Skip to next song
 */
async function skip(guildId, interaction) {
  const queueData = queue.get(guildId);
  if (queueData.player && queueData.isPlaying) {
    queueData.player.stop();
    await playNext(guildId, interaction);
    return { success: true };
  }
  return { error: 'Nothing is currently playing' };
}

/**
 * Set volume
 */
function setVolume(guildId, volume) {
  const queueData = queue.get(guildId);
  if (queueData.resource && queueData.resource.volume) {
    queueData.volume = Math.max(0, Math.min(100, volume));
    queueData.resource.volume.setVolume(queueData.volume / 100);
    queue.updateActivity(guildId);
    return { success: true, volume: queueData.volume };
  }
  return { error: 'No audio resource available' };
}

/**
 * Seek forward/backward
 */
function seek(guildId, seconds) {
  const queueData = queue.get(guildId);
  // Note: Seeking requires re-creating the resource with start time
  // This is a simplified version - full implementation would require tracking position
  return { error: 'Seek functionality requires position tracking (not fully implemented)' };
}

/**
 * Leave voice channel
 */
async function leaveChannel(guildId) {
  const queueData = queue.get(guildId);
  
  try {
    if (queueData.player) {
      queueData.player.stop();
    }
    
    if (queueData.connection) {
      queueData.connection.destroy();
    }
    
    queue.delete(guildId);
    return { success: true };
  } catch (error) {
    console.error('Error leaving channel:', error);
    queue.delete(guildId); // Clean up anyway
    return { error: `Failed to leave channel: ${error.message}` };
  }
}

/**
 * Search for songs on YouTube
 */
async function searchSong(query) {
  try {
    const results = await play.search(query, { limit: 1 });
    if (results.length === 0) {
      return { error: 'No results found' };
    }

    const video = results[0];
    return {
      success: true,
      song: {
        title: video.title,
        url: video.url,
        duration: video.durationInSec,
        thumbnail: video.thumbnails?.[0]?.url || null,
        requestedBy: null
      }
    };
  } catch (error) {
    console.error('Error searching song:', error);
    return { error: `Failed to search: ${error.message}` };
  }
}

/**
 * Get song info from URL
 */
async function getSongInfo(url) {
  try {
    const info = await play.video_info(url);
    const video = info.video_details;
    return {
      success: true,
      song: {
        title: video.title,
        url: video.url,
        duration: video.durationInSec,
        thumbnail: video.thumbnails?.[0]?.url || null,
        requestedBy: null
      }
    };
  } catch (error) {
    console.error('Error getting song info:', error);
    return { error: `Failed to get song info: ${error.message}` };
  }
}

module.exports = {
  joinChannel,
  playSong,
  playNext,
  pause,
  resume,
  stop,
  skip,
  setVolume,
  seek,
  leaveChannel,
  searchSong,
  getSongInfo
};
