const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vdelete')
    .setDescription('Delete a voice channel')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Voice channel to delete')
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

    if (!channel || channel.type !== 2) { // ChannelType.GuildVoice = 2
      return interaction.reply({ 
        embeds: [createErrorEmbed('Please specify a valid voice channel')] 
      });
    }

    try {
      const channelName = channel.name;
      await channel.delete();
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Deleted voice channel: ${channelName}`)] 
      });
    } catch (error) {
      console.error('Error deleting voice channel:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to delete channel: ${error.message}`)] 
      });
    }
  }
};
