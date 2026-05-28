const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vcreate')
    .setDescription('Create a new voice channel')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Channel name')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canManageChannels(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Manage Channels" permission to use this command')],
        ephemeral: true
      });
    }

    const name = interaction.options.getString('name');

    try {
      const channel = await interaction.guild.channels.create({
        name: name,
        type: ChannelType.GuildVoice,
      });

      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Created voice channel: ${channel.name}`)] 
      });
    } catch (error) {
      console.error('Error creating voice channel:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to create channel: ${error.message}`)] 
      });
    }
  }
};
