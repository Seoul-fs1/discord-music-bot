const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vlock')
    .setDescription('Lock voice channel (prevent new users from joining)')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Voice channel to lock')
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
      // Deny Connect permission for @everyone
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        Connect: false
      });

      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Locked voice channel: ${channel.name}`)] 
      });
    } catch (error) {
      console.error('Error locking voice channel:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to lock channel: ${error.message}`)] 
      });
    }
  }
};
