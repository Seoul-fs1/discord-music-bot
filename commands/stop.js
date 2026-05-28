const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { stop } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop playback and clear queue'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const result = stop(guildId);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ embeds: [createSuccessEmbed('Playback stopped and queue cleared')] });
  }
};
