const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canModerateMembers } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Server mute a user in voice channel')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to mute')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canModerateMembers(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Moderate Members" permission to use this command')],
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    const member = await interaction.guild.members.fetch(user.id);

    if (!member.voice.channel) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('User is not in a voice channel')] 
      });
    }

    try {
      await member.voice.setMute(true);
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Server muted ${user.tag}`)] 
      });
    } catch (error) {
      console.error('Error muting user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to mute user: ${error.message}`)] 
      });
    }
  }
};
