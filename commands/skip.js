const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { skip } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip to next song in queue'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const result = await skip(guildId, interaction);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ embeds: [createSuccessEmbed('Skipped to next song')] });
  }
};
