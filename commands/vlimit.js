const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vlimit')
    .setDescription('Set user limit for voice channel')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Voice channel')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('number')
        .setDescription('User limit (0 for unlimited)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(99)
    ),

  async execute(interaction) {
    if (!canManageChannels(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Manage Channels" permission to use this command')],
        ephemeral: true
      });
    }

    const channel = interaction.options.getChannel('channel');
    const limit = interaction.options.getInteger('number');

    if (!channel || channel.type !== 2) { // ChannelType.GuildVoice = 2
      return interaction.reply({ 
        embeds: [createErrorEmbed('Please specify a valid voice channel')] 
      });
    }

    try {
      await channel.setUserLimit(limit);
      const limitText = limit === 0 ? 'unlimited' : limit.toString();
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Set user limit for ${channel.name} to ${limitText}`)] 
      });
    } catch (error) {
      console.error('Error setting user limit:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to set user limit: ${error.message}`)] 
      });
    }
  }
};
