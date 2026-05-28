const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canManageChannels } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Give specific user permission to join locked channel')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to invite')
        .setRequired(true)
    )
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Locked voice channel')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canManageChannels(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Manage Channels" permission to use this command')],
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    const channel = interaction.options.getChannel('channel');

    if (!channel || channel.type !== 2) { // ChannelType.GuildVoice = 2
      return interaction.reply({ 
        embeds: [createErrorEmbed('Please specify a valid voice channel')] 
      });
    }

    try {
      // Give user Connect permission
      await channel.permissionOverwrites.edit(user.id, {
        Connect: true
      });

      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Gave ${user.tag} permission to join ${channel.name}`)] 
      });
    } catch (error) {
      console.error('Error inviting user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to invite user: ${error.message}`)] 
      });
    }
  }
};
