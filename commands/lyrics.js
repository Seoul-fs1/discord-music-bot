const { SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const { createErrorEmbed, createInfoEmbed } = require('../utils/embeds');
const queue = require('../utils/queue');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lyrics')
    .setDescription('Fetch and display song lyrics')
    .addStringOption(option =>
      option.setName('song')
        .setDescription('Song name (leave empty for currently playing song)')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    let songName = interaction.options.getString('song');

    // If no song name provided, try to get from current queue
    if (!songName) {
      const guildId = interaction.guild.id;
      const queueData = queue.get(guildId);
      const currentSong = queue.current(guildId);
      
      if (currentSong) {
        songName = currentSong.title;
      } else {
        return interaction.editReply({ 
          embeds: [createErrorEmbed('No song specified and nothing is currently playing')] 
        });
      }
    }

    try {
      // Using a free lyrics API (lyrics.ovh)
      const searchQuery = encodeURIComponent(songName);
      const response = await axios.get(`https://api.lyrics.ovh/v1/${searchQuery}`, {
        timeout: 10000
      });

      if (response.data && response.data.lyrics) {
        const lyrics = response.data.lyrics;
        // Discord embed description limit is 4096 characters
        const truncatedLyrics = lyrics.length > 4000 
          ? lyrics.substring(0, 4000) + '...' 
          : lyrics;

        const embed = createInfoEmbed(`Lyrics: ${songName}`, truncatedLyrics);
        await interaction.editReply({ embeds: [embed] });
      } else {
        return interaction.editReply({ 
          embeds: [createErrorEmbed('Lyrics not found for this song')] 
        });
      }
    } catch (error) {
      console.error('Error fetching lyrics:', error);
      return interaction.editReply({ 
        embeds: [createErrorEmbed('Failed to fetch lyrics. Please try again later.')] 
      });
    }
  }
};
