const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { resume } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume paused playback'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const result = resume(guildId);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ embeds: [createSuccessEmbed('Playback resumed')] });
  }
};
