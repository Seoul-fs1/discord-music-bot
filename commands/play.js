const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { joinChannel, playSong, searchSong, getSongInfo } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const config = require('../config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song from YouTube (URL or search query)')
    .addStringOption(option =>
      option.setName('song')
        .setDescription('Song name or YouTube URL')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const songInput = interaction.options.getString('song');
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);

    // Check queue size
    if (queueData.songs.length >= config.maxQueueSize) {
      return interaction.editReply({ 
        embeds: [createErrorEmbed(`Queue is full (max ${config.maxQueueSize} songs)`)] 
      });
    }

    let song;

    // Check if it's a URL or search query
    if (songInput.includes('youtube.com') || songInput.includes('youtu.be')) {
      // It's a URL
      const result = await getSongInfo(songInput);
      if (result.error) {
        return interaction.editReply({ embeds: [createErrorEmbed(result.error)] });
      }
      song = result.song;
    } else {
      // It's a search query
      const result = await searchSong(songInput);
      if (result.error) {
        return interaction.editReply({ embeds: [createErrorEmbed(result.error)] });
      }
      song = result.song;
    }

    song.requestedBy = interaction.user.tag;
    queue.add(guildId, song);

    // Join voice channel if not already connected
    const joinResult = await joinChannel(interaction);
    if (joinResult.error) {
      queue.remove(guildId, queueData.songs.length - 1);
      return interaction.editReply({ embeds: [createErrorEmbed(joinResult.error)] });
    }

    // Play song if nothing is playing
    if (!queueData.isPlaying) {
      const playResult = await playSong(guildId, song, interaction);
      if (playResult.error) {
        return interaction.editReply({ embeds: [createErrorEmbed(playResult.error)] });
      }
    } else {
      // Song added to queue
      const embed = createSuccessEmbed(`Added to queue: **${song.title}**`);
      await interaction.editReply({ embeds: [embed] });
    }
  }
};
