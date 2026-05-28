const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { pause } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pause current playback'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const result = pause(guildId);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ embeds: [createSuccessEmbed('Playback paused')] });
  }
};
