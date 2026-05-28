const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { setVolume } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Adjust playback volume (0-100)')
    .addIntegerOption(option =>
      option.setName('level')
        .setDescription('Volume level (0-100)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(100)
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const volume = interaction.options.getInteger('level');
    const result = setVolume(guildId, volume);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ 
      embeds: [createSuccessEmbed(`Volume set to **${result.volume}%**`)] 
    });
  }
};
