const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { createQueueEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Display current song queue'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);
    const currentSong = queue.current(guildId);

    const embed = createQueueEmbed(queueData, currentSong);
    await interaction.reply({ embeds: [embed] });
  }
};
