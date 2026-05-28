const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vrename')
    .setDescription('Rename voice channel')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Voice channel to rename')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('new-name')
        .setDescription('New channel name')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canManageChannels(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Manage Channels" permission to use this command')],
        ephemeral: true
      });
    }

    const channel = interaction.options.getChannel('channel');
    const newName = interaction.options.getString('new-name');

    if (!channel || channel.type !== 2) { // ChannelType.GuildVoice = 2
      return interaction.reply({ 
        embeds: [createErrorEmbed('Please specify a valid voice channel')] 
      });
    }

    try {
      await channel.setName(newName);
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Renamed voice channel to: ${newName}`)] 
      });
    } catch (error) {
      console.error('Error renaming voice channel:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to rename channel: ${error.message}`)] 
      });
    }
  }
};
