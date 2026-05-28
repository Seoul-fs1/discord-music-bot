const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('shuffle')
    .setDescription('Shuffle the current queue'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);

    if (queueData.songs.length <= 1) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('Not enough songs in queue to shuffle')] 
      });
    }

    queue.shuffle(guildId);
    await interaction.reply({ embeds: [createSuccessEmbed('Queue shuffled')] });
  }
};
