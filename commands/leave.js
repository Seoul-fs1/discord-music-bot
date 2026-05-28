const { SlashCommandBuilder } = require('discord.js');
const { leaveChannel } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Make bot leave voice channel'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const result = await leaveChannel(guildId);

    // Even if there's an error, we still want to confirm leaving
    await interaction.reply({ 
      embeds: [createSuccessEmbed('Left voice channel')] 
    });
  }
};
