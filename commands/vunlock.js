const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vunlock')
    .setDescription('Unlock voice channel')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Voice channel to unlock')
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
      // Allow Connect permission for @everyone
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        Connect: true
      });

      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Unlocked voice channel: ${channel.name}`)] 
      });
    } catch (error) {
      console.error('Error unlocking voice channel:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to unlock channel: ${error.message}`)] 
      });
    }
  }
};
