const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const queue = require('../utils/queue');
const { createNowPlayingEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show currently playing song with progress'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);
    const currentSong = queue.current(guildId);

    if (!currentSong || !queueData.isPlaying) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('No song is currently playing')] 
      });
    }

    const embed = createNowPlayingEmbed(
      currentSong, 
      0, // Position tracking would need to be implemented
      currentSong.duration || 0, 
      queueData
    );

    // Add control buttons
    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('music_pause')
          .setLabel('Pause')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('⏸️'),
        new ButtonBuilder()
          .setCustomId('music_resume')
          .setLabel('Resume')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('▶️'),
        new ButtonBuilder()
          .setCustomId('music_skip')
          .setLabel('Skip')
          .setStyle(ButtonStyle.Secondary)
          .setEmoji('⏭️'),
        new ButtonBuilder()
          .setCustomId('music_stop')
          .setLabel('Stop')
          .setStyle(ButtonStyle.Danger)
          .setEmoji('⏹️')
      );

    await interaction.reply({ embeds: [embed], components: [row] });
  }
};
