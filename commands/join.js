const { SlashCommandBuilder } = require('discord.js');
const { joinChannel } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('join')
    .setDescription('Make bot join your current voice channel'),

  async execute(interaction) {
    const result = await joinChannel(interaction);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ 
      embeds: [createSuccessEmbed('Joined voice channel!')] 
    });
  }
};
