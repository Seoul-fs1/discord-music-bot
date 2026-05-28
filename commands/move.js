const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canMoveMembers } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('move')
    .setDescription('Move user to different voice channel')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to move')
        .setRequired(true)
    )
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Target voice channel')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canMoveMembers(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Move Members" permission to use this command')],
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    const channel = interaction.options.getChannel('channel');
    const member = await interaction.guild.members.fetch(user.id);

    if (!channel || channel.type !== 2) { // ChannelType.GuildVoice = 2
      return interaction.reply({ 
        embeds: [createErrorEmbed('Please specify a valid voice channel')] 
      });
    }

    if (!member.voice.channel) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('User is not in a voice channel')] 
      });
    }

    try {
      await member.voice.setChannel(channel);
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Moved ${user.tag} to ${channel.name}`)] 
      });
    } catch (error) {
      console.error('Error moving user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to move user: ${error.message}`)] 
      });
    }
  }
};
