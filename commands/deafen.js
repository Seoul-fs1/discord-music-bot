const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canModerateMembers } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('deafen')
    .setDescription('Server deafen a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to deafen')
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
      await member.voice.setDeaf(true);
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Server deafened ${user.tag}`)] 
      });
    } catch (error) {
      console.error('Error deafening user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to deafen user: ${error.message}`)] 
      });
    }
  }
};
