const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Remove song from queue at specific position')
    .addIntegerOption(option =>
      option.setName('position')
        .setDescription('Position in queue (1-based)')
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);
    const position = interaction.options.getInteger('position') - 1; // Convert to 0-based

    if (position < 0 || position >= queueData.songs.length) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('Invalid position in queue')] 
      });
    }

    // Don't allow removing currently playing song
    if (position === queueData.currentIndex) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('Cannot remove currently playing song')] 
      });
    }

    const removed = queue.remove(guildId, position);
    await interaction.reply({ 
      embeds: [createSuccessEmbed(`Removed: **${removed.title}**`)] 
    });
  }
};
